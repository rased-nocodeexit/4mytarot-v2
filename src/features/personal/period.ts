/**
 * Period keys of personalContent (see personalContentSchema): day 2026-11-29, ISO week
 * 2026-W48, month 2026-11, year 2026; life-area horoscopes append ":<area>". Calendar days
 * follow Europe/Zurich (the site's day boundary, @core/lib/astroDay convention).
 * Pure functions: the caller passes `now`.
 */
const pad = (n: number) => String(n).padStart(2, '0')

/** The Zurich calendar day of `now` as a UTC-midnight Date (safe for date arithmetic). */
export function zurichDay(now: Date): Date {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Zurich',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return new Date(Date.UTC(get('year'), get('month') - 1, get('day')))
}

export const isoDate = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`

export const dayKey = (now: Date) => isoDate(zurichDay(now))

/** Monday of the Zurich week (v1 getWeekStart: weeks start on Monday). */
export function weekStart(now: Date): Date {
  const d = zurichDay(now)
  const dow = (d.getUTCDay() + 6) % 7 // Monday = 0
  return new Date(d.getTime() - dow * 86400000)
}
export const weekStartKey = (now: Date) => isoDate(weekStart(now))

/** ISO 8601 week key: the week belongs to the year of its Thursday. */
export function isoWeekKey(now: Date): string {
  const monday = weekStart(now)
  const thursday = new Date(monday.getTime() + 3 * 86400000)
  const year = thursday.getUTCFullYear()
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const week1Monday = new Date(jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * 86400000)
  const week = Math.round((monday.getTime() - week1Monday.getTime()) / (7 * 86400000)) + 1
  return `${year}-W${pad(week)}`
}

/** Monday (YYYY-MM-DD) of an ISO week key. */
export function mondayOfIsoWeek(key: string): string | null {
  const m = /^(\d{4})-W(\d{2})$/.exec(key)
  if (!m) return null
  const jan4 = new Date(Date.UTC(Number(m[1]), 0, 4))
  const week1Monday = new Date(jan4.getTime() - ((jan4.getUTCDay() + 6) % 7) * 86400000)
  return isoDate(new Date(week1Monday.getTime() + (Number(m[2]) - 1) * 7 * 86400000))
}

export function monthKey(now: Date): string {
  const d = zurichDay(now)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`
}
export const monthStartKey = (now: Date) => `${monthKey(now)}-01`

export const yearKey = (now: Date) => String(zurichDay(now).getUTCFullYear())

/** Periods a key can denote, used for validation of client-supplied keys. */
export const PERIOD_KEY_RE = /^\d{4}(-\d{2}(-\d{2})?|-W\d{2})?(:[a-z]+)?$/
