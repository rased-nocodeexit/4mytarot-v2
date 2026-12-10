'use client'

import { useEffect } from 'react'
import { CONSENT_EVENT, readConsent, type Consent } from '@/shell/CookieConsent'
import { captureLandingOppref, disablePixel, enablePixel } from './pixel.client'

/**
 * Mounts the OpenAI Measurement Pixel on every page of all six languages (public layout,
 * via OpenAIPixelMount, which reads the switch and the pixel id from Admin → ChatGPT Ads).
 * Follows the cookie banner: marketing consent loads it, withdrawal switches it off.
 * Renders nothing.
 */
export function OpenAIPixel({ pixelId }: { pixelId: string }) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ANALYTICS === 'off') return
    captureLandingOppref()
    if (readConsent()?.marketing) enablePixel(pixelId)
    const onChange = (e: Event) => {
      if ((e as CustomEvent<Consent>).detail?.marketing) enablePixel(pixelId)
      else disablePixel()
    }
    window.addEventListener(CONSENT_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_EVENT, onChange)
  }, [pixelId])
  return null
}
