import { Geist, Instrument_Serif } from 'next/font/google'

/**
 * Atelier type pairing, self-hosted at build time by next/font (no request to Google).
 * Only the latin files are preloaded; latin-ext (Turkish ş/ğ/İ etc.) loads on demand
 * through its unicode-range @font-face.
 */
export const display = Instrument_Serif({
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

export const body = Geist({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-body',
  display: 'swap',
})

export const fontVariables = `${display.variable} ${body.variable}`
