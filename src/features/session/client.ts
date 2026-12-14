'use client'

/**
 * Client contract for everything account-related that public pages touch. Pages are
 * static and cached for everyone, so signed-in state is read after hydration.
 *
 * Endpoints (implemented in src/app/api/**):
 *   GET  /api/me                      → AccountState (no-store)
 *   POST /api/me/age-verified         → marks the age gate as passed
 *   POST /api/readings                → save a reading           (body: SaveReadingInput)
 *   POST /api/reading-sessions        → usage stats              (body: ReadingSessionInput)
 *   POST /api/checkout                → { url } Stripe Checkout  (body: CheckoutInput)
 *   POST /api/readings/unlock         → access + paid texts of one drawn reading (body: ReadingUnlockInput)
 */
import { useCallback, useEffect, useState } from 'react'
import type { Locale } from '@/routes/locales'

export type Product = 'trial' | 'monthly' | 'yearly' | 'single'

export interface AccountUser {
  id: string
  email: string
  displayName: string | null
  roles: ('user' | 'admin' | 'partner')[]
  preferredLanguage: Locale
  ageVerified: boolean
  emailVerified: boolean
  hasPassword: boolean
  birth: { date: string | null; time: string | null; place: string | null }
  signs: { sun: string | null; moon: string | null; rising: string | null }
}

export interface Entitlements {
  /** Active trial, monthly or yearly subscription. */
  subscription: boolean
  subscriptionType: 'trial' | 'monthly' | 'yearly' | null
  /** Unused single premium readings. */
  singleReadings: number
  /** Unused purchases of the "premium" tier (unlock the astro analysis in a reading). */
  premiumReadings: number
  /** subscription || singleReadings > 0 */
  premium: boolean
}

export interface AccountState {
  status: 'loading' | 'anonymous' | 'authenticated'
  user: AccountUser | null
  entitlements: Entitlements
}

const NONE: Entitlements = { subscription: false, subscriptionType: null, singleReadings: 0, premiumReadings: 0, premium: false }

let cache: Promise<AccountState> | null = null

function fetchAccount(): Promise<AccountState> {
  cache ??= fetch('/api/me', { cache: 'no-store', credentials: 'same-origin' })
    .then(async (r) => (r.ok ? ((await r.json()) as AccountState) : { status: 'anonymous' as const, user: null, entitlements: NONE }))
    .catch(() => ({ status: 'anonymous' as const, user: null, entitlements: NONE }))
  return cache
}

const SESSION_EVENT = '4m:session-changed'

/**
 * Call after a login that does not reload the page: the header and every `useAccount()`
 * stay mounted across client navigations and would keep showing the signed-out state.
 */
export function notifySessionChanged() {
  cache = null
  window.dispatchEvent(new Event(SESSION_EVENT))
}

/** Runs `listener` whenever the signed-in state changed without a page load. */
export function onSessionChanged(listener: () => void) {
  window.addEventListener(SESSION_EVENT, listener)
  return () => window.removeEventListener(SESSION_EVENT, listener)
}

/** Signed-in user and entitlements; `refresh()` after login, checkout or consumption. */
export function useAccount() {
  const [state, setState] = useState<AccountState>({ status: 'loading', user: null, entitlements: NONE })
  useEffect(() => {
    let alive = true
    const load = () => fetchAccount().then((s) => alive && setState(s))
    load()
    const off = onSessionChanged(load)
    return () => {
      alive = false
      off()
    }
  }, [])
  const refresh = useCallback(async () => {
    cache = null
    setState(await fetchAccount())
  }, [])
  return { ...state, refresh }
}

async function post<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`)
  return data
}

/** One drawn reading, as POST /api/readings/unlock checks it (src/features/reading/unlock.ts). */
export interface ReadingUnlockInput {
  /** Random, kept for the life of one result: the same key never uses a second credit. */
  key: string
  locale: Locale
  layout: string
  cards: { id: number; reversed: boolean; position: string }[]
  sun: string | null
  perspective: string
  seed: number
}

export interface ReadingUnlock {
  access: { premiumLayout: boolean; extendedFeatures: boolean; astroAnalysis: boolean; subscriptionOnly: boolean }
  unlocked: boolean
  messages: Record<string, unknown> | null
  premium: import('@core/utils/dynamicPremiumContent').DynamicPremiumContent | null
}

export interface SaveReadingInput {
  topic: string
  subtopic: string | null
  question: string | null
  layout: string
  cards: { cardId: number; reversed: boolean; position: string }[]
  sunSign: string | null
  moonSign: string | null
  /** The personal interpretation shown with this reading, if any (InterpretationResponse.id). */
  interpretationId?: string | null
}

export interface ReadingSessionInput {
  topic: string
  subtopic: string | null
  layout: string
  cardCount: number
  isPremium: boolean
}

export interface CheckoutInput {
  product: Product
  locale: Locale
  coupon?: string | null
  /** Where Stripe returns on cancel (current page). */
  cancelPath?: string
  /** ChatGPT Ads attribution (marketing consent, click id, browser id), see features/ads/openai. */
  ads?: { consent: boolean; oppref?: string; obref?: string }
}

export const accountApi = {
  markAgeVerified: () => post<{ ok: true }>('/api/me/age-verified'),
  saveReading: (input: SaveReadingInput) => post<{ id: string }>('/api/readings', input),
  trackReadingSession: (input: ReadingSessionInput) => post<{ ok: true }>('/api/reading-sessions', input).catch(() => ({ ok: true as const })),
  startCheckout: (input: CheckoutInput) => post<{ url: string }>('/api/checkout', input),
  unlockReading: (input: ReadingUnlockInput) => post<ReadingUnlock>('/api/readings/unlock', input),
}

/** Affiliate code from ?code= links (v1 stored it under the same key). */
export const AFFILIATE_KEY = 'affiliate_code'
export function readAffiliateCode(): string | null {
  try {
    return localStorage.getItem(AFFILIATE_KEY)
  } catch {
    return null
  }
}
