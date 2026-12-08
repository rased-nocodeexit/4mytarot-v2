/**
 * Yearly horoscopes (new in v2, keyword research 2026-12): a hub per year and one page per sign,
 *   /de/horoskope/2027/          hub
 *   /de/horoskope/2027/widder/   one sign
 * The year is a route parameter, so 2028 only needs its texts and an entry here. A year exists
 * in a language only once its texts are written and reviewed; today that is German 2027.
 */
import type { Locale } from './locales'

export const YEARLY_HOROSCOPE_YEARS: Partial<Record<Locale, readonly number[]>> = {
  de: [2027],
}

export const isYearlyHoroscopeYear = (locale: Locale, year: number): boolean =>
  Number.isInteger(year) && (YEARLY_HOROSCOPE_YEARS[locale] ?? []).includes(year)

export const yearlyHoroscopeYears = (locale: Locale): readonly number[] => YEARLY_HOROSCOPE_YEARS[locale] ?? []

/** The newest year with pages in `locale`, or null. */
export function latestYearlyHoroscopeYear(locale: Locale): number | null {
  const years = yearlyHoroscopeYears(locale)
  return years.length ? Math.max(...years) : null
}

/**
 * App folder segment between "horoscopes" and the year: the internal path is
 * /<lang>/horoscopes/year/2027/<sign>/, so the folder `horoscopes/year/[year]` does not collide
 * with `horoscopes/[area]/[sign]` (a static segment wins over a dynamic one). Public URLs have
 * no such segment.
 */
export const YEARLY_INTERNAL_SEGMENT = 'year'
