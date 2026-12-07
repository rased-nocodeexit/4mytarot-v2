'use client'

/**
 * Data hooks of the dashboard cards, on top of the member client contract (../client).
 * v1 hooks fired one edge-function call per hook instance, so the personal summary
 * (which aggregates six of them) doubled every request. Here every resource is cached per
 * page view and shared: each card and the summary read the same promise.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { AstroChartAnalysis } from '@core/types/personalContent'
import type { Language } from '@core/i18n/types'
import { astroProfileApi } from '@/features/astro/profile/api'
import { useAccount } from '@/features/session/client'
import type { Locale } from '@/routes/locales'
import { ApiError, personalApi, useSavedReadings, type PersonalRow, type PersonalSlug } from '../client'
import { cardStatistics } from './logic'
import type { DailyHoroscopeData, WeeklyImpulseData } from './rows'

// ---- Shared resource cache -------------------------------------------------------------

interface Snapshot<T> {
  data: T | undefined
  error: ApiError | null
  isLoading: boolean
}

const store = new Map<string, Snapshot<unknown>>()
const inflight = new Map<string, Promise<unknown>>()
const subscribers = new Map<string, Set<() => void>>()

function emit(key: string) {
  subscribers.get(key)?.forEach((fn) => fn())
}

function setSnap(key: string, snap: Snapshot<unknown>) {
  store.set(key, snap)
  emit(key)
}

function toApiError(e: unknown): ApiError {
  return e instanceof ApiError ? e : new ApiError(e instanceof Error ? e.message : String(e), 0)
}

function run<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const prev = store.get(key) as Snapshot<T> | undefined
  // Keep the existing content visible during a refetch (v1 behaviour).
  setSnap(key, { data: prev?.data, error: null, isLoading: true })
  const p = fetcher()
    .then((data) => {
      setSnap(key, { data, error: null, isLoading: false })
      return data
    })
    .catch((e: unknown) => {
      setSnap(key, { data: prev?.data, error: toApiError(e), isLoading: false })
      throw e
    })
    .finally(() => inflight.delete(key))
  inflight.set(key, p)
  return p
}

/** Writes a value into the cache (e.g. after an explicit generation). */
function put<T>(key: string, data: T) {
  setSnap(key, { data, error: null, isLoading: false })
}

function useResource<T>(key: string | null, fetcher: () => Promise<T>) {
  const [, force] = useState(0)
  useEffect(() => {
    if (!key) return
    const rerender = () => force((n) => n + 1)
    let set = subscribers.get(key)
    if (!set) subscribers.set(key, (set = new Set()))
    set.add(rerender)
    if (!store.has(key) && !inflight.has(key)) void run(key, fetcher).catch(() => {})
    return () => {
      set.delete(rerender)
    }
    // The fetcher is derived from the key; re-running on its identity would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  const snap = (key ? store.get(key) : undefined) as Snapshot<T> | undefined
  const reload = useCallback(() => (key ? run(key, fetcher).catch(() => undefined) : Promise.resolve(undefined)), [key, fetcher])
  return {
    data: snap?.data,
    error: snap?.error ?? null,
    // Not started yet counts as loading so cards render their skeleton, not an empty state.
    isLoading: key ? (snap?.isLoading ?? true) : false,
    reload,
  }
}

// ---- Personal content ---------------------------------------------------------------------

export interface PersonalState<T> {
  content: PersonalRow<T> | null
  isNew: boolean
  isLoading: boolean
  error: ApiError | null
  /** Fetch again (fetch-or-generate, or a peek for on-demand types). */
  refetch: () => Promise<unknown>
  /** Explicit generation (on-demand types and regenerate buttons). */
  generate: (extra?: Record<string, unknown>) => Promise<boolean>
  isGenerating: boolean
}

type Loaded<T> = { content: PersonalRow<T> | null; isNew: boolean }

/**
 * Fetch-or-generate on mount (v1 hooks invoked the generator on mount). With
 * `onDemand` the mount request only reads the stored content ({ generate: false }) and
 * generation happens on the button (v1 annual reading, fusion, personal summary).
 */
export function usePersonal<T>(slug: PersonalSlug, locale: Locale, opts: { enabled: boolean; onDemand?: boolean }): PersonalState<T> {
  const key = opts.enabled ? `p:${slug}:${locale}` : null
  const onDemand = !!opts.onDemand
  const fetcher = useCallback(
    () => personalApi.load<T>(slug, locale, onDemand ? { generate: false } : undefined) as Promise<Loaded<T>>,
    [slug, locale, onDemand],
  )
  const res = useResource<Loaded<T>>(key, fetcher)
  const [isGenerating, setGenerating] = useState(false)
  const generate = useCallback(
    async (extra?: Record<string, unknown>) => {
      if (!key) return false
      setGenerating(true)
      try {
        const r = (await run(key, () => personalApi.load<T>(slug, locale, extra))) as Loaded<T>
        return !!r.content
      } catch {
        return false
      } finally {
        setGenerating(false)
      }
    },
    [key, slug, locale],
  )
  return {
    content: res.data?.content ?? null,
    isNew: res.data?.isNew ?? false,
    isLoading: res.isLoading && !res.data,
    error: res.error,
    refetch: res.reload,
    generate,
    isGenerating,
  }
}

/** Dashboard daily horoscope: GET /api/personal/daily-horoscope (same endpoint as the horoscope pages). */
export function useDailyHoroscope(locale: Locale, enabled: boolean) {
  const key = enabled ? `h:daily:${locale}` : null
  const fetcher = useCallback(
    () =>
      personalApi
        .horoscope<DailyHoroscopeData>('daily-horoscope', { locale })
        .then((r) => ({ content: r.horoscope, isNew: r.isNew })),
    [locale],
  )
  const res = useResource(key, fetcher)
  return {
    horoscope: res.data?.content ?? null,
    isNew: res.data?.isNew ?? false,
    isLoading: res.isLoading && !res.data,
    error: res.error,
    refetch: res.reload,
  }
}

// ---- Astro chart analysis --------------------------------------------------------------

export function useAstroChart(locale: Locale) {
  const { status, user, entitlements } = useAccount()
  const sun = user?.signs.sun ?? ''
  const moon = user?.signs.moon ?? ''
  const rising = user?.signs.rising ?? ''
  const enabled = status === 'authenticated' && !!sun && !!moon
  const key = enabled ? `astro:${sun}:${moon}:${rising}:${locale}` : null
  const fetcher = useCallback(() => astroProfileApi.cachedAnalysis(sun, moon, rising, locale), [sun, moon, rising, locale])
  const res = useResource<AstroChartAnalysis | null>(key, fetcher)
  const [isGenerating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const generateAnalysis = useCallback(async () => {
    if (!key) return null
    setGenerating(true)
    setGenerateError(null)
    try {
      const analysis = await astroProfileApi.generate({ sunSign: sun, moonSign: moon, risingSign: rising, language: locale })
      put(key, analysis)
      return analysis
    } catch (e) {
      const code = (e as { code?: string }).code
      setGenerateError(code ?? (e instanceof Error ? e.message : 'error'))
      return null
    } finally {
      setGenerating(false)
    }
  }, [key, sun, moon, rising, locale])
  return {
    analysis: res.data ?? null,
    isLoading: status === 'loading' || (res.isLoading && res.data === undefined),
    isGenerating,
    generateError,
    generateAnalysis,
    hasRequiredSigns: !!sun && !!moon,
    currentSigns: { sunSign: sun, moonSign: moon, risingSign: rising },
    hasSubscription: entitlements.premium,
  }
}

// ---- Archives ---------------------------------------------------------------------------

/** Paged archive (weekly impulses: 10 per page, monthly messages: 6 per page — server side). */
export function useArchive<T>(slug: 'weekly-impulse' | 'monthly-message', locale: Locale, enabled: boolean) {
  const [items, setItems] = useState<PersonalRow<T>[]>([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const load = useCallback(
    async (p: number, reset: boolean) => {
      if (!enabled) return
      setLoading(true)
      setError(null)
      try {
        const r = await personalApi.archive<T>(slug, locale, p)
        setItems((prev) => (reset ? r.items : [...prev, ...r.items]))
        setHasMore(r.hasMore)
        setPage(p)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'error')
      } finally {
        setLoading(false)
      }
    },
    [enabled, slug, locale],
  )
  useEffect(() => {
    // Loading the first page on mount is the purpose of this hook.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(0, true)
  }, [load])
  return {
    items,
    isLoading,
    error,
    hasMore,
    loadMore: () => void load(page + 1, false),
    refresh: () => void load(0, true),
  }
}

/** First archive page of weekly impulses, shared by the card statistics and the summary. */
function useImpulsesForStats(locale: Locale, enabled: boolean) {
  const key = enabled ? `archive:weekly-impulse:${locale}:0` : null
  const fetcher = useCallback(() => personalApi.archive<WeeklyImpulseData>('weekly-impulse', locale, 0).then((r) => r.items), [locale])
  return useResource(key, fetcher)
}

/** v1 useCardStatistics: saved readings + weekly impulses. */
export function useCardStatistics(locale: Locale, limit = 5) {
  const { entitlements, status } = useAccount()
  const { readings, isLoading: readingsLoading } = useSavedReadings()
  const impulses = useImpulsesForStats(locale, status === 'authenticated' && entitlements.premium)
  const stats = useMemo(() => cardStatistics(readings, impulses.data ?? [], limit), [readings, impulses.data, limit])
  return { ...stats, isLoading: readingsLoading || impulses.isLoading }
}

// ---- Localised card names -----------------------------------------------------------------

/**
 * Card names in the reader's language. The card tables are ~300 KB per language, so
 * they are fetched lazily once a card needs a name (v1 loaded them the same way).
 */
export function useCardNames(locale: Locale) {
  const [lookup, setLookup] = useState<((id: number) => string) | null>(null)
  useEffect(() => {
    let alive = true
    void import('@core/data/tarotTranslations').then(async (m) => {
      await m.loadTarotTranslations(locale as Language)
      if (alive) setLookup(() => (id: number) => m.getCardTranslation(id, locale as Language)?.name || '')
    })
    return () => {
      alive = false
    }
  }, [locale])
  return useCallback((id: number) => lookup?.(id) || `#${id}`, [lookup])
}
