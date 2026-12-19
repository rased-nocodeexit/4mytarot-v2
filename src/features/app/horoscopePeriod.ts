/**
 * Period rules of GET /api/app/v1/horoscope/<lang>/<sign>?period=…: which days a horoscope
 * covers, given today's Zurich day (the website's horoscope day flips at midnight Europe/Zurich
 * for everybody, src/features/astro/shared.ts zurichNoon). Same rules as the pages:
 *
 *   day       today                              (/horoscopes/today/<sign>)
 *   tomorrow  today + 1                          (/horoscopes/tomorrow/<sign>)
 *   week      Monday … Sunday of today's week    (/horoscopes/week/<sign>)
 *   month     the shown monthly issue's month    (/horoscopes/monthly/<sign>; the current Zurich
 *             month, or the nearest written issue: @core/data/monthlyHoroscope monthlyIssueKey)
 *   year      1 Jan … 31 Dec of the shown year   (/horoscopes/<year>/<sign>)
 *
 *   area      ?area=love|career|finance|health: the life-area page (/horoscopes/<area>/<sign>),
 *             today's text with this week's Moon and card. The website has no other period
 *             for an area, so `area` goes with period=day (the default) only.
 *
 * Pure module (day keys in, day keys out), covered by horoscopePeriod.test.ts.
 */
import { addDays, mondayKeyOf } from '@/features/astro/fresh/sky'
import { LIFE_AREAS, type LifeArea } from '@/routes/astro'

export const APP_HOROSCOPE_PERIODS = ['day', 'tomorrow', 'week', 'month', 'year'] as const
export type AppHoroscopePeriod = (typeof APP_HOROSCOPE_PERIODS)[number]

export const isAppHoroscopePeriod = (value: string): value is AppHoroscopePeriod => (APP_HOROSCOPE_PERIODS as readonly string[]).includes(value)

export interface AppHoroscopeQuery {
  period: AppHoroscopePeriod
  /** period=year only: the year asked for (null = the default year). */
  year: number | null
  /** A life area (period=day only); null = the general horoscope. */
  area: LifeArea | null
}

/**
 * The query of the horoscope endpoint, or the field that is wrong: `period` (unknown, or not
 * `day` together with an area), `year` (without period=year, or not four digits), `area` (unknown).
 */
export function parseHoroscopeQuery(params: URLSearchParams): AppHoroscopeQuery | { error: 'period' | 'year' | 'area' } {
  const period = params.get('period') ?? 'day'
  if (!isAppHoroscopePeriod(period)) return { error: 'period' }
  const rawYear = params.get('year')
  if (rawYear !== null && (period !== 'year' || !/^\d{4}$/.test(rawYear))) return { error: 'year' }
  const rawArea = params.get('area')
  if (rawArea !== null && !(LIFE_AREAS as readonly string[]).includes(rawArea)) return { error: 'area' }
  if (rawArea !== null && period !== 'day') return { error: 'period' }
  return { period, year: rawYear === null ? null : Number(rawYear), area: rawArea as LifeArea | null }
}

export interface DayRange {
  /** First and last Zurich day of the period, YYYY-MM-DD, both inclusive. */
  from: string
  to: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/** First and last day of a calendar month. */
export function monthRange(year: number, month: number): DayRange {
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return { from: `${year}-${pad(month)}-01`, to: `${year}-${pad(month)}-${pad(last)}` }
}

export const yearRange = (year: number): DayRange => ({ from: `${year}-01-01`, to: `${year}-12-31` })

/** The days of a day, tomorrow or week horoscope seen from `today` (YYYY-MM-DD, Zurich). */
export function dayPeriodRange(period: 'day' | 'tomorrow' | 'week', today: string): DayRange {
  if (period === 'day') return { from: today, to: today }
  if (period === 'tomorrow') {
    const tomorrow = addDays(today, 1)
    return { from: tomorrow, to: tomorrow }
  }
  const monday = mondayKeyOf(today)
  return { from: monday, to: addDays(monday, 6) }
}

/**
 * The yearly horoscope to show without an explicit year: the current year when it is written;
 * else the nearest coming year (the next year's texts go online in late autumn, as on the
 * website's hub); else the newest one. Null when the language has none.
 */
export function pickHoroscopeYear(available: readonly number[], current: number): number | null {
  if (!available.length) return null
  if (available.includes(current)) return current
  const later = available.filter((y) => y > current).sort((a, b) => a - b)
  return later.length ? later[0] : Math.max(...available)
}
