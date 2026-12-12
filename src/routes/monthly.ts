/**
 * Monthly horoscopes (new in v2, keyword research 2026-12, idea 6): one hub and one page per
 * sign at year-free URLs, in every language:
 *   /de/horoskope/monat/          hub: the current issue for all 12 signs
 *   /de/horoskope/monat/widder/   one sign
 *   /en/horoscopes/monthly/aries/, /fr/horoscopes/mois/belier/, /it/oroscopi/mese/ariete/,
 *   /es/horoscopos/mensual/aries/, /tr/burclar/aylik/koc/
 * The URL stays the same every month; the page shows the issue of the current Zurich month
 * (src/core/data/monthlyHoroscope). A language has the pages only when it is listed here and
 * has at least one written issue.
 *
 * The folder is the word each market searches with: "monthly horoscope", "horoscope du mois",
 * "oroscopo del mese", "horóscopo mensual", "aylık burç yorumları" (German "Monatshoroskop",
 * like "woche" for the weekly one). None of them collides with a life-area or year folder under
 * the same hub (checked in registry.test.ts).
 */
import type { Locale } from './locales'

/** Public folder under the horoscope hub, per language with monthly pages. */
export const MONTHLY_HOROSCOPE_SEGMENT: Partial<Record<Locale, string>> = {
  de: 'monat',
  en: 'monthly',
  fr: 'mois',
  it: 'mese',
  es: 'mensual',
  tr: 'aylik',
}

export const monthlyHoroscopeSegment = (locale: Locale): string | null => MONTHLY_HOROSCOPE_SEGMENT[locale] ?? null

export const hasMonthlyHoroscope = (locale: Locale): boolean => monthlyHoroscopeSegment(locale) !== null

/**
 * App folder segment under "horoscopes": the internal path is /<lang>/horoscopes/monthly/<sign>/,
 * a static folder that wins over `horoscopes/[area]/[sign]`. Public URLs use the localised
 * segment above; English folder name = English public URL, like every other route.
 */
export const MONTHLY_INTERNAL_SEGMENT = 'monthly'
