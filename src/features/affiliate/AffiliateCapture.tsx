'use client'

import { useEffect } from 'react'
import { AFFILIATE_KEY } from '@/features/session/client'

/**
 * Affiliate convenience link https://4mytarot.com/?code=CODE (v1 src/main.tsx): stores the
 * code under localStorage "affiliate_code" (trimmed, upper case) so it survives the
 * language redirect and a login round-trip; the prices page reads it back and pre-applies
 * the discount. The proxy keeps the query string on its redirects. Renders nothing.
 * Mount once in the root layout.
 */
export function AffiliateCapture() {
  useEffect(() => {
    try {
      const code = new URLSearchParams(window.location.search).get('code')
      if (code && code.trim()) localStorage.setItem(AFFILIATE_KEY, code.trim().toUpperCase().slice(0, 40))
    } catch {
      /* private mode / no storage — non-fatal */
    }
  }, [])
  return null
}
