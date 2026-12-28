import { Geist, Instrument_Serif } from 'next/font/google'

/**
 * Atelier type pairing, self-hosted at build time by next/font (no request to Google).
 * `subsets` names the files to preload, on every page: only latin. The latin-ext files
 * (Turkish ş/ğ/İ etc.) are still in the CSS and load on demand through their unicode-range.
 */
export const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

export const body = Geist({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

export const fontVariables = `${display.variable} ${body.variable}`
