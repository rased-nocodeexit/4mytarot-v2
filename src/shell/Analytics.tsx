'use client'

import { useEffect } from 'react'
import { CONSENT_EVENT, readConsent, type Consent } from './CookieConsent'

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? 'G-FMWJC513L1'
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-MPJ2DFT3'

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    gtag?: Gtag
  }
}

/**
 * Google Analytics 4 + Tag Manager, as v1 ran them (index.html + GoogleTagManager.tsx): both
 * always load. GA4 is configured HERE, not in GTM: the container GTM-MPJ2DFT3 holds no GA4 tag
 * (checked Dec 2026), so removing this gtag config stops all GA4 data. The second request
 * "gtag/js?id=G-…&cx=c" that gtag.js makes is its own destination config, not a duplicate:
 * one page view is sent per page. Both with Consent Mode v2 defaults "denied" pushed before any tag, so Google gets
 * cookieless pings until the visitor decides and the tags inside GTM follow consent mode.
 * Every stored or new choice is sent as a consent "update" plus a `consent_update`
 * data-layer event (GTM triggers use it). Loading waits until the page has loaded and the
 * browser is idle, so the tags never compete with the page (LCP/INP). Same IDs as v1.
 */
function ensureGtag(): Gtag {
  window.dataLayer = window.dataLayer || []
  if (!window.gtag) {
    window.gtag = function gtag() {
      // Google only treats real `arguments` objects as commands.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments)
    }
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted',
      wait_for_update: 500,
    })
    window.gtag('set', 'ads_data_redaction', true)
    window.gtag('set', 'url_passthrough', true)
  }
  return window.gtag
}

/** Sends a consent choice to Google (update) and to GTM (consent_update event). */
function applyConsent(consent: Consent | null) {
  if (!consent) return
  const gtag = ensureGtag()
  const analytics = consent.analytics ? 'granted' : 'denied'
  const marketing = consent.marketing ? 'granted' : 'denied'
  gtag('consent', 'update', { analytics_storage: analytics, ad_storage: marketing, ad_user_data: marketing, ad_personalization: marketing })
  window.dataLayer.push({ event: 'consent_update', analytics_consent: analytics, marketing_consent: marketing })
}

let loaded = false

/** Loads gtag.js (GA4) and gtm.js once; consent mode decides what they may store. */
function loadTags() {
  if (loaded) return
  loaded = true
  const gtag = ensureGtag()
  gtag('js', new Date())
  gtag('config', GA4_ID)
  const ga = document.createElement('script')
  ga.async = true
  ga.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`
  document.head.appendChild(ga)
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const gtm = document.createElement('script')
  gtm.async = true
  gtm.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`
  document.head.appendChild(gtm)
}

export function Analytics() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ANALYTICS === 'off') return
    // Defaults first, then the stored choice (if any), then the tags once the page is idle.
    ensureGtag()
    applyConsent(readConsent())
    const whenIdle = () => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(loadTags, { timeout: 4000 })
      else setTimeout(loadTags, 2000)
    }
    if (document.readyState === 'complete') whenIdle()
    else window.addEventListener('load', whenIdle, { once: true })
    const onChange = (e: Event) => applyConsent((e as CustomEvent<Consent>).detail)
    window.addEventListener(CONSENT_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_EVENT, onChange)
  }, [])
  if (process.env.NEXT_PUBLIC_ANALYTICS === 'off') return null
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} title="GTM" />
    </noscript>
  )
}

/** GTM data-layer events (v1 gtmTracking names). Safe to call before consent: queued only. */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event, ...params })
}
