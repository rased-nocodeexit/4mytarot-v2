/**
 * Monthly horoscopes (new in v2, keyword research 2026-12, idea 6): one hub and one page per
 * sign at year-free URLs,
 *   /de/horoskope/monat/          hub: the current issue for all 12 signs
 *   /de/horoskope/monat/widder/   one sign
 * The URL stays the same every month; the page shows the issue of the current Zurich month
 * (src/core/data/monthlyHoroscope). A language has the pages only when it is listed here and
 * has at least one written issue; today that is German.
 */
import type { Locale } from './locales'

/** Public folder under the horoscope hub, per language with monthly pages. */
export const MONTHLY_HOROSCOPE_SEGMENT: Partial<Record<Locale, string>> = {
  de: 'monat',
}

export const monthlyHoroscopeSegment = (locale: Locale): string | null => MONTHLY_HOROSCOPE_SEGMENT[locale] ?? null

export const hasMonthlyHoroscope = (locale: Locale): boolean => monthlyHoroscopeSegment(locale) !== null

/**
 * App folder segment under "horoscopes": the internal path is /<lang>/horoscopes/month/<sign>/,
 * a static folder that wins over `horoscopes/[area]/[sign]`. Public URLs use the localised
 * segment above.
 */
export const MONTHLY_INTERNAL_SEGMENT = 'month'
