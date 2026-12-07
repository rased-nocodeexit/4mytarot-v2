'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** The landing page's referrer belongs to the first view only, not to client-side navigations. */
let firstView = true
/** Set once the visitor did something a person does (see below); lasts for the page's life. */
let engaged = false

/** Time a page must stay visible before an untouched view counts. */
const DWELL_MS = 15_000
const ENGAGEMENT_EVENTS = ['pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'] as const

/**
 * Reports each page view to /api/visit/ for the admin visitor statistics: no cookie, no
 * storage, nothing sent to third parties. Runs after hydration, so it never delays the page;
 * a prerendered (speculation rules) page reports only once it is actually shown.
 *
 * Only people are counted. Automated browsers (navigator.webdriver) never; and a view is
 * sent only after a sign of a person: a scroll, tap, click or key press, or the page staying
 * visible for 15 seconds. Crawler networks that open one page with a phone user agent and
 * leave after a few seconds (most of the "visitors" seen in December 2026) do neither.
 */
export function VisitTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (navigator.webdriver) return
    let sent = false
    let timer: number | undefined
    let visibleSince = document.visibilityState === 'visible' ? Date.now() : 0
    let visibleMs = 0

    const send = () => {
      if (sent) return
      sent = true
      cleanup()
      const referrer = firstView ? document.referrer : ''
      firstView = false
      fetch('/api/visit/', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        // The address bar's path: the public, localised URL (the app folders are English).
        body: JSON.stringify({ path: window.location.pathname, referrer }),
      }).catch(() => {})
    }
    const onEngage = () => {
      engaged = true
      send()
    }
    const schedule = () => {
      window.clearTimeout(timer)
      if (document.visibilityState === 'visible') timer = window.setTimeout(send, Math.max(0, DWELL_MS - visibleMs))
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        visibleSince = Date.now()
      } else if (visibleSince) {
        visibleMs += Date.now() - visibleSince
        visibleSince = 0
      }
      schedule()
    }
    function cleanup() {
      window.clearTimeout(timer)
      for (const name of ENGAGEMENT_EVENTS) window.removeEventListener(name, onEngage, true)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('prerenderingchange', start)
    }
    function start() {
      // Someone who already interacted on this page load (client-side navigation) counts at once.
      if (engaged) return send()
      for (const name of ENGAGEMENT_EVENTS) window.addEventListener(name, onEngage, { capture: true, passive: true, once: true })
      document.addEventListener('visibilitychange', onVisibility)
      visibleSince = document.visibilityState === 'visible' ? Date.now() : 0
      schedule()
    }

    // Speculation-rules prerendering (Chromium); not in TypeScript's DOM types yet.
    if ((document as Document & { prerendering?: boolean }).prerendering) {
      document.addEventListener('prerenderingchange', start, { once: true })
    } else {
      start()
    }
    return cleanup
  }, [pathname])

  return null
}
