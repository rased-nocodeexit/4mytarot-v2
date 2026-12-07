/**
 * New-moon window of v1 send-new-moon-emails (synodic month from a known new moon, same
 * constants as the frontend moonPhases.ts). Pure, tested in moon.test.ts.
 */
const KNOWN_NEW_MOON = new Date('2000-01-06T18:14:00Z').getTime()
export const SYNODIC_MONTH_DAYS = 29.530588853
const DAY_MS = 24 * 60 * 60 * 1000
const SYNODIC_MONTH_MS = SYNODIC_MONTH_DAYS * DAY_MS

/** From 29.03 days into the previous cycle (~12 h before the instant) until 0.5 days after it. */
export const WINDOW_START_DAYS = 29.03
export const WINDOW_END_DAYS = 0.5

export function daysIntoLunarCycle(date: Date): number {
  const cycles = (date.getTime() - KNOWN_NEW_MOON) / SYNODIC_MONTH_MS
  return (cycles - Math.floor(cycles)) * SYNODIC_MONTH_DAYS
}

export function isNewMoonDay(date: Date): boolean {
  const d = daysIntoLunarCycle(date)
  return d < WINDOW_END_DAYS || d > WINDOW_START_DAYS
}

/** The new-moon instant this run belongs to (most recent in the trailing half, upcoming in the leading half). */
export function currentNewMoonInstant(date: Date): Date {
  const d = daysIntoLunarCycle(date)
  const offsetDays = d > WINDOW_START_DAYS ? SYNODIC_MONTH_DAYS - d : -d
  return new Date(date.getTime() + offsetDays * DAY_MS)
}

export function nextNewMoon(date: Date): Date {
  return new Date(date.getTime() + (SYNODIC_MONTH_DAYS - daysIntoLunarCycle(date)) * DAY_MS)
}

/** Start of the dedupe window = start of the send window of this new moon. */
export function newMoonWindowStart(date: Date): Date {
  return new Date(currentNewMoonInstant(date).getTime() - (SYNODIC_MONTH_DAYS - WINDOW_START_DAYS) * DAY_MS)
}
