'use client'

/**
 * OpenAI Measurement Pixel in the browser. Loaded only after the visitor granted *marketing*
 * consent in the cookie banner; withdrawing it calls oaiq("consent", false), which stops all
 * pings and deletes the pixel's cookies (__oppref, __obref).
 */
import { OBREF_COOKIE, OPENAI_PIXEL_SCRIPT, OPPREF_COOKIE, SUBSCRIPTION_CREATED, cleanRef } from './shared'

type Oaiq = ((...args: unknown[]) => void) & { q?: unknown[] }
declare global {
  interface Window {
    oaiq?: Oaiq
  }
}

let initialised = false
/** ?oppref= of the landing URL, kept in memory only (no storage before consent). */
let landingOppref: string | null = null

/** Remembers the landing page's click id, so a visitor who consents a page later keeps it. */
export function captureLandingOppref() {
  if (typeof window === 'undefined' || landingOppref) return
  landingOppref = cleanRef(new URLSearchParams(window.location.search).get('oppref'))
}

/** The official loader (stub with queue oaiq.q, async script before the first <script>). */
function loadScript() {
  if (window.oaiq) return
  const q: Oaiq = function () {
    // The SDK replays queued `arguments` objects, exactly as the official loader stores them.
    // eslint-disable-next-line prefer-rest-params
    q.q!.push(arguments)
  }
  q.q = []
  window.oaiq = q
  const js = document.createElement('script')
  js.async = true
  js.src = OPENAI_PIXEL_SCRIPT
  const first = document.getElementsByTagName('script')[0]
  if (first?.parentNode) first.parentNode.insertBefore(js, first)
  else document.head.appendChild(js)
}

/** Loads and initialises the pixel (idempotent). Call only with marketing consent. */
export function enablePixel(pixelId: string) {
  if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_ANALYTICS === 'off') return
  loadScript()
  window.oaiq!('consent', true)
  if (!initialised) {
    initialised = true
    window.oaiq!('init', { pixelId })
  }
}

/** Consent withdrawn: no more pings, pixel cookies removed. Nothing happens if never loaded. */
/** Consent withdrawn: the pixel stops measuring and its first-party cookies are deleted. */
export function disablePixel() {
  if (typeof window === 'undefined') return
  if (window.oaiq) window.oaiq('consent', false)
  const host = window.location.hostname.replace(/^www\./, '')
  for (const name of ['__oppref', '__obref']) {
    for (const domain of ['', `; domain=${host}`, `; domain=.${host}`]) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain}`
    }
  }
}

function readCookie(name: string): string | null {
  const hit = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))
  if (!hit) return null
  try {
    return cleanRef(decodeURIComponent(hit.slice(name.length + 1)))
  } catch {
    return null
  }
}

export interface AdsAttribution {
  consent: boolean
  oppref?: string
  obref?: string
}

/** What checkout passes to the server: the consent, the click id and the browser id. */
export function adsAttribution(marketingConsent: boolean): AdsAttribution {
  if (!marketingConsent || typeof document === 'undefined') return { consent: false }
  const oppref = readCookie(OPPREF_COOKIE) ?? landingOppref
  const obref = readCookie(OBREF_COOKIE)
  return { consent: true, ...(oppref ? { oppref } : {}), ...(obref ? { obref } : {}) }
}

/**
 * Browser half of the paid-subscription conversion. The server sends the same event with
 * the same id from the Stripe webhook; OpenAI keeps whichever arrives first.
 */
export function measureSubscriptionCreated(input: { eventId: string; planId: string; amount: number; currency: string }) {
  if (typeof window === 'undefined' || !initialised || !window.oaiq) return
  if (!Number.isInteger(input.amount) || input.amount <= 0) return
  window.oaiq(
    'measure',
    SUBSCRIPTION_CREATED,
    { type: 'plan_enrollment', plan_id: input.planId, amount: input.amount, currency: input.currency.toUpperCase() },
    { event_id: input.eventId },
  )
}
