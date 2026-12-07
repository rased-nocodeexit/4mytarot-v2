'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** The landing page's referrer belongs to the first view only, not to client-side navigations. */
let firstView = true

/**
 * Reports each page view to /api/visit/ for the admin visitor statistics: no cookie, no
 * storage, nothing sent to third parties. Runs after hydration, so it never delays the page;
 * a prerendered (speculation rules) page reports only once it is actually shown. Automated
 * browsers (navigator.webdriver) are not counted.
 */
export function VisitTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (navigator.webdriver) return
    const send = () => {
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
    // Speculation-rules prerendering (Chromium); not in TypeScript's DOM types yet.
    if ((document as Document & { prerendering?: boolean }).prerendering) {
      document.addEventListener('prerenderingchange', send, { once: true })
      return () => document.removeEventListener('prerenderingchange', send)
    }
    send()
  }, [pathname])

  return null
}
