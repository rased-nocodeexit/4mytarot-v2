/**
 * Pure rules of the standalone ascendant calculator. The astronomy is the existing code in
 * @core/utils (ascendantCalculator, moonCalculator); this module only adds what the
 * standalone tool needs on top: input validation and turning the local birth time into
 * Universal Time for the birth place's time zone (the core formulas expect UT).
 * No React, no browser-only APIs (Intl is available in Node too), covered by logic.test.ts.
 */
import { calculateAscendant } from '@core/utils/ascendantCalculator'
import { calculateMoonSign, type ZodiacSignKey } from '@core/utils/moonCalculator'
import { sunSignAt } from '@/features/astro/zodiac/sunSign'

export const ASCENDANT_SIGNS = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const satisfies readonly ZodiacSignKey[]

export type AscendantSign = (typeof ASCENDANT_SIGNS)[number]

/** Year, month, day of a YYYY-MM-DD date (calendar-checked), or null. */
export function parseDate(value: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!m) return null
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])]
  if (year < 1800 || year > 2200) return null
  const d = new Date(Date.UTC(year, month - 1, day))
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null
  return { year, month, day }
}

/** Hours and minutes of an HH:MM (or HH:MM:SS) time, or null. */
export function parseTime(value: string): { hour: number; minute: number } | null {
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value.trim())
  if (!m) return null
  const [hour, minute] = [Number(m[1]), Number(m[2])]
  if (hour > 23 || minute > 59) return null
  return { hour, minute }
}

/** True when `timeZone` is an IANA zone this runtime knows. */
export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return true
  } catch {
    return false
  }
}

/** Offset of `timeZone` from UTC at the instant `utcMs`, in minutes (Berlin in winter: +60). */
export function timeZoneOffsetMinutes(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs))
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60_000)
}

const pad = (n: number) => String(n).padStart(2, '0')

export interface UtcMoment {
  /** YYYY-MM-DD in UT. */
  date: string
  /** HH:MM in UT. */
  time: string
  /** Offset of the local time from UT in minutes (historical DST included, via Intl). */
  offsetMinutes: number
}

/**
 * The local wall-clock time of a birth place → Universal Time. Uses the runtime's time-zone
 * database, so summer time and historical rules for that date apply. A time inside a
 * spring-forward gap resolves to the offset before the change (as most charts do).
 */
export function localToUtc(date: string, time: string, timeZone: string): UtcMoment | null {
  const d = parseDate(date)
  const t = parseTime(time)
  if (!d || !t || !isValidTimeZone(timeZone)) return null
  const wall = Date.UTC(d.year, d.month - 1, d.day, t.hour, t.minute)
  const first = timeZoneOffsetMinutes(wall, timeZone)
  let offset = first
  const second = timeZoneOffsetMinutes(wall - first * 60_000, timeZone)
  if (second !== first) {
    // Near a transition: keep the offset that maps back to the same wall-clock time; in a
    // gap neither does, so take the smaller one (the offset in force before the change).
    const third = timeZoneOffsetMinutes(wall - second * 60_000, timeZone)
    offset = third === second ? second : Math.min(first, second)
  }
  const utc = new Date(wall - offset * 60_000)
  return {
    date: `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}`,
    time: `${pad(utc.getUTCHours())}:${pad(utc.getUTCMinutes())}`,
    offsetMinutes: offset,
  }
}

/** "UTC+01:00", "UTC−05:30", "UTC±00:00". */
export function formatOffset(minutes: number): string {
  if (minutes === 0) return 'UTC±00:00'
  const sign = minutes > 0 ? '+' : '−'
  const abs = Math.abs(minutes)
  return `UTC${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
}

/**
 * The core calculators parse dates with `new Date(string)` and read local components; a
 * bare "YYYY-MM-DD" parses as UTC midnight and can land on the previous day west of
 * Greenwich. A local-noon timestamp always keeps the intended calendar day.
 */
const coreDate = (isoDate: string) => `${isoDate}T12:00:00`

export interface ChartInput {
  date: string
  time: string
  timeZone: string
  latitude: number
  longitude: number
}

export interface ChartResult {
  ascendant: { sign: AscendantSign; degree: number }
  sun: AscendantSign
  moon: { sign: AscendantSign; nearBoundary: boolean } | null
  utc: UtcMoment
  /**
   * The chosen time zone is far from the place's solar time (more than 3 h): most likely the
   * wrong zone was chosen, so the form asks the visitor to check it.
   */
  zoneMismatch: boolean
}

const isSign = (value: unknown): value is AscendantSign => typeof value === 'string' && (ASCENDANT_SIGNS as readonly string[]).includes(value)

/** Ascendant, Sun and Moon sign for a birth moment and place, or null for invalid input. */
export function computeChart(input: ChartInput): ChartResult | null {
  const utc = localToUtc(input.date, input.time, input.timeZone)
  if (!utc) return null
  const asc = calculateAscendant(coreDate(utc.date), utc.time, input.latitude, input.longitude)
  if (!asc || !isSign(asc.sign)) return null
  const sun = sunSignAt(Date.parse(`${utc.date}T${utc.time}:00Z`))
  const moon = calculateMoonSign(coreDate(utc.date), utc.time)
  const solarOffset = (input.longitude / 15) * 60
  return {
    ascendant: { sign: asc.sign, degree: asc.degree },
    sun,
    moon: moon && isSign(moon.sign) ? { sign: moon.sign, nearBoundary: moon.isNearBoundary } : null,
    utc,
    zoneMismatch: Math.abs(utc.offsetMinutes - solarOffset) > 180,
  }
}

/** Every IANA zone of the runtime (modern browsers, Node 18+), else a short fallback list. */
export function timeZoneList(current?: string): string[] {
  let zones: string[] = []
  try {
    zones = Intl.supportedValuesOf('timeZone')
  } catch {
    zones = []
  }
  if (!zones.length) zones = [...FALLBACK_ZONES]
  if (current && !zones.includes(current)) zones = [current, ...zones]
  return zones
}

const FALLBACK_ZONES = [
  'UTC',
  'Europe/Berlin',
  'Europe/Vienna',
  'Europe/Zurich',
  'Europe/London',
  'Europe/Paris',
  'Europe/Madrid',
  'Europe/Rome',
  'Europe/Istanbul',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Mexico_City',
  'America/Bogota',
  'America/Argentina/Buenos_Aires',
  'Asia/Tokyo',
  'Australia/Sydney',
] as const
