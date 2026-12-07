/**
 * Europe/Zurich day helpers for the e-mail statistics and log filters (pure, tested).
 * Day keys are "YYYY-MM-DD" in Zurich local time.
 */
export const ADMIN_TZ = 'Europe/Zurich'

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: ADMIN_TZ,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function zonedParts(t: number) {
  const out: Record<string, number> = {}
  for (const p of partsFormatter.formatToParts(new Date(t))) {
    if (p.type !== 'literal') out[p.type] = Number(p.value)
  }
  return out as { year: number; month: number; day: number; hour: number; minute: number; second: number }
}

/** Offset of Zurich local time from UTC at instant t (ms; +1 h / +2 h). */
function offsetMs(t: number): number {
  const p = zonedParts(t)
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  return asUtc - Math.floor(t / 1000) * 1000
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Zurich calendar day of an instant. */
export function zurichDayKey(date: Date): string {
  const p = zonedParts(date.getTime())
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`
}

export const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

/** UTC instant of 00:00 Zurich time on the given day ("YYYY-MM-DD"); null when invalid. */
export function zurichMidnight(dayKey: string): Date | null {
  if (!DAY_KEY_RE.test(dayKey)) return null
  const [y, m, d] = dayKey.split('-').map(Number)
  const guess = Date.UTC(y, m - 1, d)
  const check = new Date(guess)
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null
  let t = guess - offsetMs(guess)
  const second = offsetMs(t)
  if (guess - second !== t) t = guess - second
  return new Date(t)
}

/** The day after `dayKey` (calendar arithmetic, no time zone involved). */
export function nextDayKey(dayKey: string): string {
  const [y, m, d] = dayKey.split('-').map(Number)
  const next = new Date(Date.UTC(y, m - 1, d + 1))
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`
}

/** The last `days` Zurich day keys ending today, oldest first. */
export function lastDayKeys(now: Date, days: number): string[] {
  const today = zurichDayKey(now)
  const [y, m, d] = today.split('-').map(Number)
  const out: string[] = []
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.UTC(y, m - 1, d - i))
    out.push(`${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())}`)
  }
  return out
}

/** Start of the current Zurich month as a UTC instant. */
export function zurichMonthStart(now: Date): Date {
  const key = zurichDayKey(now)
  return zurichMidnight(`${key.slice(0, 7)}-01`) as Date
}
