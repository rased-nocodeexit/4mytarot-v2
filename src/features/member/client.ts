'use client'

/**
 * Client contract of the member area (dashboard, profile, saved readings) and the
 * personal AI content. All endpoints are same-origin, cookie session, no-store.
 *
 *   GET    /api/readings                         → { readings: SavedReadingDto[] }
 *   POST   /api/readings          SaveReadingInput → { id }
 *   DELETE /api/readings/:id                     → { ok: true }
 *   GET    /api/me/payments                      → PaymentsDto
 *   PATCH  /api/me/profile        ProfileUpdate   → { ok: true, user: AccountUser }
 *   POST   /api/me/password       { currentPassword, newPassword } → { ok: true }
 *   DELETE /api/me                { password }    → { ok: true }   (session cleared)
 *   POST   /api/auth/resend-verification { email, locale } → { ok: true }
 *   POST   /api/billing/portal    { locale }      → { url }        (payments workstream)
 *
 *   POST   /api/personal/:type    { locale, ...extra } → { content: PersonalRow | null, isNew }
 *          :type = daily-tarot-astro-fusion | morning-impulse | weekly-energy | weekly-impulse |
 *                  monthly-message | monthly-outlook | annual-reading | personal-summary
 *          Returns the stored content of the current period or generates it once.
 *   GET    /api/personal/daily-horoscope?locale=&sign=            → { horoscope, isNew }
 *   GET    /api/personal/weekly-horoscope?locale=&sign=           → { horoscope, isNew }
 *   GET    /api/personal/life-area-horoscope?area=&locale=&sign=  → { horoscope, isNew }
 *   GET    /api/personal/archive?type=weekly-impulse|monthly-message&locale=&page=
 *                                                → { items: PersonalRow[], hasMore }
 *   GET    /api/personal/new                     → NewContentState (current week/month unseen)
 *   POST   /api/personal/seen     { types: ('weeklyImpulse'|'monthlyMessage')[] } → { ok: true }
 *
 * Errors: { error: string, code?: string } with
 *   401 unauthorized · 403 SUBSCRIPTION_REQUIRED | YEARLY_REQUIRED · 429 RATE_LIMITED | AI_RATE_LIMIT
 *   503 AI_UNAVAILABLE (no AI key configured) · 502 AI_ERROR · 400 invalid_input
 */
import { useCallback, useEffect, useState } from 'react'
import type { SaveReadingInput } from '@/features/session/client'
import type { Locale } from '@/routes/locales'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message)
  }
}

export async function api<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    cache: 'no-store',
    credentials: 'same-origin',
    ...init,
    headers: init.body ? { 'Content-Type': 'application/json', ...init.headers } : init.headers,
  })
  const data = (await res.json().catch(() => ({}))) as T & { error?: string; code?: string; message?: string }
  if (!res.ok) throw new ApiError(data.message ?? data.error ?? `HTTP ${res.status}`, res.status, data.code ?? data.error)
  return data
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
})

// ---- Saved readings ------------------------------------------------------------

export interface SavedReadingDto {
  id: string
  topic: string
  subtopic: string | null
  question: string | null
  layout: string
  cards: { cardId: number; reversed: boolean; position: string }[]
  sunSign: string | null
  moonSign: string | null
  createdAt: string
  /** Personal AI interpretation saved with the reading (null for older readings). */
  interpretation: import('@/features/reading/interpretationRules').PersonalInterpretationDto | null
  /** Journal (same fields in the app): private note, later reflection, mood. */
  note: string | null
  reflection: string | null
  mood: import('@/db/schemas/readings').ReadingMood | null
  noteUpdatedAt: string | null
}

let readingsCache: Promise<SavedReadingDto[]> | null = null
const listeners = new Set<(r: SavedReadingDto[]) => void>()

function loadReadings(force = false) {
  if (force || !readingsCache) {
    readingsCache = api<{ readings: SavedReadingDto[] }>('/api/readings').then((r) => r.readings)
    readingsCache.catch(() => (readingsCache = null))
  }
  return readingsCache
}

/** The signed-in user's saved readings, newest first (shared across components). */
export function useSavedReadings() {
  const [readings, setReadings] = useState<SavedReadingDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    const onChange = (r: SavedReadingDto[]) => alive && setReadings(r)
    listeners.add(onChange)
    loadReadings()
      .then((r) => alive && setReadings(r))
      .catch((e: unknown) => alive && setError(e instanceof Error ? e.message : 'error'))
      .finally(() => alive && setIsLoading(false))
    return () => {
      alive = false
      listeners.delete(onChange)
    }
  }, [])
  const refresh = useCallback(async () => {
    const r = await loadReadings(true)
    listeners.forEach((l) => l(r))
  }, [])
  const deleteReading = useCallback(
    async (id: string) => {
      await api<{ ok: true }>(`/api/readings/${encodeURIComponent(id)}`, json('DELETE'))
      await refresh()
    },
    [refresh],
  )
  return { readings, isLoading, error, refresh, deleteReading }
}

export const readingsApi = {
  save: (input: SaveReadingInput) => api<{ id: string }>('/api/readings', json('POST', input)),
}

// ---- Personal AI content -------------------------------------------------------

export type PersonalSlug =
  | 'daily-tarot-astro-fusion'
  | 'morning-impulse'
  | 'weekly-energy'
  | 'weekly-impulse'
  | 'monthly-message'
  | 'monthly-outlook'
  | 'annual-reading'
  | 'personal-summary'

/** The v1 table row: type-specific snake_case fields plus these. */
export type PersonalRow<T = Record<string, unknown>> = T & {
  id: string
  language: Locale
  created_at: string
  seen_at: string | null
}

export const personalApi = {
  load: <T>(slug: PersonalSlug, locale: Locale, extra?: Record<string, unknown>) =>
    api<{ content: PersonalRow<T> | null; isNew: boolean }>(`/api/personal/${slug}`, json('POST', { locale, ...extra })),
  horoscope: <T>(kind: 'daily-horoscope' | 'weekly-horoscope' | 'life-area-horoscope', params: Record<string, string>) =>
    api<{ horoscope: PersonalRow<T> | null; isNew: boolean }>(`/api/personal/${kind}?${new URLSearchParams(params)}`),
  archive: <T>(slug: 'weekly-impulse' | 'monthly-message', locale: Locale, page = 0) =>
    api<{ items: PersonalRow<T>[]; hasMore: boolean }>(`/api/personal/archive?${new URLSearchParams({ type: slug, locale, page: String(page) })}`),
  newContent: () => api<NewContentState>('/api/personal/new'),
  markSeen: (types: ('weeklyImpulse' | 'monthlyMessage')[]) => api<{ ok: true }>('/api/personal/seen', json('POST', { types })),
}

/**
 * Fetch-or-generate on mount (v1 hooks invoked the edge function on mount). Keeps the
 * existing content visible during a refetch.
 */
export function usePersonalContent<T>(slug: PersonalSlug, locale: Locale, opts: { enabled?: boolean; extra?: Record<string, unknown> } = {}) {
  const enabled = opts.enabled ?? true
  const extraKey = opts.extra ? JSON.stringify(opts.extra) : ''
  const [state, setState] = useState<{ content: PersonalRow<T> | null; isNew: boolean; isLoading: boolean; error: ApiError | null }>({
    content: null,
    isNew: false,
    isLoading: enabled,
    error: null,
  })
  const load = useCallback(async () => {
    if (!enabled) return
    setState((s) => ({ ...s, isLoading: true, error: null }))
    try {
      const r = await personalApi.load<T>(slug, locale, extraKey ? (JSON.parse(extraKey) as Record<string, unknown>) : undefined)
      setState({ content: r.content, isNew: r.isNew, isLoading: false, error: null })
    } catch (e) {
      setState((s) => ({ ...s, isLoading: false, error: e instanceof ApiError ? e : new ApiError(String(e), 0) }))
    }
  }, [enabled, slug, locale, extraKey])
  useEffect(() => {
    // Loading on mount is the purpose of this hook; state updates happen after the request.
    void load()
  }, [load])
  return { ...state, refetch: load }
}

// ---- "New content" badge (v1 useNewContentIndicator, now server-side seenAt) ----------

export interface NewContentState {
  hasNewWeeklyImpulse: boolean
  hasNewMonthlyMessage: boolean
  hasAnyNew: boolean
}

export function useNewContentIndicator() {
  const [state, setState] = useState<NewContentState & { isLoading: boolean }>({
    hasNewWeeklyImpulse: false,
    hasNewMonthlyMessage: false,
    hasAnyNew: false,
    isLoading: true,
  })
  const refresh = useCallback(async () => {
    try {
      const s = await personalApi.newContent()
      setState({ ...s, isLoading: false })
    } catch {
      setState((p) => ({ ...p, isLoading: false }))
    }
  }, [])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh()
  }, [refresh])
  const mark = useCallback(async (types: ('weeklyImpulse' | 'monthlyMessage')[]) => {
    setState((p) => {
      const weekly = types.includes('weeklyImpulse') ? false : p.hasNewWeeklyImpulse
      const monthly = types.includes('monthlyMessage') ? false : p.hasNewMonthlyMessage
      return { ...p, hasNewWeeklyImpulse: weekly, hasNewMonthlyMessage: monthly, hasAnyNew: weekly || monthly }
    })
    await personalApi.markSeen(types).catch(() => {})
  }, [])
  return {
    ...state,
    refresh,
    markWeeklyAsSeen: useCallback(() => void mark(['weeklyImpulse']), [mark]),
    markMonthlyAsSeen: useCallback(() => void mark(['monthlyMessage']), [mark]),
    markAllAsSeen: useCallback(() => void mark(['weeklyImpulse', 'monthlyMessage']), [mark]),
  }
}

// ---- Account ---------------------------------------------------------------------

export interface PaymentDto {
  id: string
  amount: number
  currency: string
  status: string
  created_at: string
  used_at: string | null
  /** v1 getProductNameKey result (translation key), from the Stripe product when known. */
  productKey: string
}

export interface PaymentsDto {
  payments: PaymentDto[]
  /** Unused single/premium credits (v1 unusedPurchases). */
  unusedPurchases: { id: string; type: 'single' | 'premium'; createdAt: string }[]
  subscription: {
    tier: 'trial' | 'monthly' | 'yearly' | null
    status: string
    /** active/trialing and not past its period end */
    active: boolean
    currentPeriodEnd: string | null
    cancelAtPeriodEnd: boolean
    source: 'stripe' | 'manual_grant' | 'app_store' | 'play_store'
  } | null
}

export interface ProfileUpdate {
  displayName?: string | null
  preferredLanguage?: Locale
  birth?: { date?: string | null; time?: string | null; place?: string | null }
  signs?: { sun?: string | null; moon?: string | null; rising?: string | null }
  emailOptIns?: Partial<{ weeklyImpulse: boolean; monthlyMessage: boolean; lunarEvents: boolean; annualReading: boolean; dailyHoroscope: boolean }>
  weeklyImpulseTheme?: 'general' | 'love' | 'career' | 'spirituality' | null
}

export const memberApi = {
  payments: () => api<PaymentsDto>('/api/me/payments'),
  updateProfile: (input: ProfileUpdate) => api<{ ok: true }>('/api/me/profile', json('PATCH', input)),
  changePassword: (currentPassword: string, newPassword: string) =>
    api<{ ok: true }>('/api/me/password', json('POST', { currentPassword, newPassword })),
  deleteAccount: (password?: string) => api<{ ok: true }>('/api/me', json('DELETE', { password })),
  resendVerification: (email: string, locale: Locale) =>
    api<{ ok: true }>('/api/auth/resend-verification', json('POST', { email, locale })),
}
