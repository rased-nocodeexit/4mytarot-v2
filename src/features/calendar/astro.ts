/**
 * Computed (not written) astronomy for the moon calendar and the retrograde calendar.
 *
 * Positions come from astronomy-engine (VSOP87 / ELP-based, accurate to well under an arc
 * minute for these purposes). Everything is tropical and geocentric, measured on the true
 * ecliptic of date — the frame astrological calendars use. Calendar days follow the page's zone
 * (./zone.ts): Europe/Zurich, the site's day boundary (src/features/personal/period.ts), or
 * Europe/Istanbul on the Turkish pages. The zurich* helpers are the shorthand for the former.
 *
 * Pure module: no React, no clock reads (callers pass dates). It pulls in astronomy-engine
 * (~120 KB), so import it from server code only, never from a client component.
 */
import { Body, Ecliptic, EclipticGeoMoon, GeoVector, Illumination, MoonPhase, NextMoonQuarter, SearchMoonQuarter } from 'astronomy-engine'
import { ZODIAC_ORDER, type ZodiacKey } from '@core/lib/astroDay'
import { TIME_ZONE, type CalendarZone } from './zone'

export { TIME_ZONE }

const HOUR = 3_600_000
const DAY = 86_400_000

const norm360 = (deg: number) => ((deg % 360) + 360) % 360
/** Signed difference folded into (-180, 180]. */
const wrap180 = (deg: number) => {
  const d = norm360(deg)
  return d > 180 ? d - 360 : d
}
const pad = (n: number) => String(n).padStart(2, '0')

// ---------------------------------------------------------------------------
// Local calendar
// ---------------------------------------------------------------------------

const formats = new Map<CalendarZone, Intl.DateTimeFormat>()
const zoneFormat = (zone: CalendarZone) => {
  let format = formats.get(zone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
    formats.set(zone, format)
  }
  return format
}

export interface ZoneParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

export function zoneParts(date: Date, zone: CalendarZone): ZoneParts {
  const parts = zoneFormat(zone).formatToParts(date)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute') }
}

/** "YYYY-MM-DD" of the zone's day that contains `date`. */
export function zoneDayKey(date: Date, zone: CalendarZone): string {
  const p = zoneParts(date, zone)
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`
}

/**
 * The instant of 00:00 local time on a calendar day. Zurich is UTC+1 or UTC+2 and switches at
 * 01:00 UTC, Istanbul is UTC+3 all year (since 2016), so local midnight is never skipped or
 * doubled: one of the three candidates fits.
 */
export function zoneMidnight(year: number, month: number, day: number, zone: CalendarZone): Date {
  const base = Date.UTC(year, month - 1, day)
  for (const offset of [1, 2, 3]) {
    const candidate = new Date(base - offset * HOUR)
    const p = zoneParts(candidate, zone)
    if (p.hour === 0 && p.minute === 0 && p.day === new Date(base).getUTCDate()) return candidate
  }
  throw new Error(`No ${zone} midnight for ${year}-${month}-${day}`)
}

export const zurichParts = (date: Date) => zoneParts(date, TIME_ZONE)
export const zurichDayKey = (date: Date) => zoneDayKey(date, TIME_ZONE)
export const zurichMidnight = (year: number, month: number, day: number) => zoneMidnight(year, month, day, TIME_ZONE)

export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate()

/** Month after / before, as { year, month }. */
export const shiftMonth = (year: number, month: number, by: number) => {
  const index = year * 12 + (month - 1) + by
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

// ---------------------------------------------------------------------------
// Positions
// ---------------------------------------------------------------------------

export const SIGNS = ZODIAC_ORDER
export type SignKey = ZodiacKey

export const signOf = (longitude: number): SignKey => SIGNS[Math.floor(norm360(longitude) / 30) % 12]

/** Position inside the sign: 23.5° → { degree: 23, minute: 30 }. */
export function degreeInSign(longitude: number): { degree: number; minute: number } {
  const inSign = norm360(longitude) % 30
  let degree = Math.floor(inSign)
  let minute = Math.floor((inSign - degree) * 60)
  if (minute >= 60) {
    degree += 1
    minute = 0
  }
  return { degree, minute }
}

/** Geocentric apparent ecliptic longitude of the Moon (true ecliptic of date). */
export const moonLongitude = (date: Date) => EclipticGeoMoon(date).lon

export const PLANETS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'] as const
export type PlanetKey = (typeof PLANETS)[number]

const BODY: Record<PlanetKey | 'sun', Body> = {
  sun: Body.Sun,
  mercury: Body.Mercury,
  venus: Body.Venus,
  mars: Body.Mars,
  jupiter: Body.Jupiter,
  saturn: Body.Saturn,
  uranus: Body.Uranus,
  neptune: Body.Neptune,
  pluto: Body.Pluto,
}

/** Geocentric apparent ecliptic longitude (light time + aberration, true ecliptic of date). */
export const bodyLongitude = (body: PlanetKey | 'sun', date: Date) => Ecliptic(GeoVector(BODY[body], date, true)).elon

/**
 * Bisection for the instant where `isAfter` flips from false to true inside [t0, t1].
 * Resolution 1 second — far below the minute the pages show.
 */
function bisect(t0: number, t1: number, isAfter: (t: number) => boolean): number {
  let lo = t0
  let hi = t1
  while (hi - lo > 1000) {
    const mid = (lo + hi) / 2
    if (isAfter(mid)) hi = mid
    else lo = mid
  }
  return Math.round((lo + hi) / 2)
}

// ---------------------------------------------------------------------------
// Moon phases
// ---------------------------------------------------------------------------

export const QUARTERS = ['newMoon', 'firstQuarter', 'fullMoon', 'lastQuarter'] as const
export type QuarterKey = (typeof QUARTERS)[number]

export const PHASES = ['newMoon', 'waxingCrescent', 'firstQuarter', 'waxingGibbous', 'fullMoon', 'waningGibbous', 'lastQuarter', 'waningCrescent'] as const
export type PhaseKey = (typeof PHASES)[number]

export interface QuarterEvent {
  phase: QuarterKey
  /** ISO instant (UTC). */
  time: string
  /** The Moon's sign at that instant. */
  sign: SignKey
}

/** Exact new moon, first quarter, full moon and last quarter instants in [from, to). */
export function moonQuarters(from: Date, to: Date): QuarterEvent[] {
  const events: QuarterEvent[] = []
  let mq = SearchMoonQuarter(from)
  while (mq.time.date < to) {
    events.push({ phase: QUARTERS[mq.quarter], time: mq.time.date.toISOString(), sign: signOf(moonLongitude(mq.time.date)) })
    mq = NextMoonQuarter(mq)
  }
  return events
}

/**
 * The phase between two main phases, from the Moon–Sun elongation (0 = new, 90 = first
 * quarter, 180 = full, 270 = last quarter). Main phases themselves are moments, so a day
 * gets one only when the exact instant falls on it (see moonMonth).
 */
export function intermediatePhase(elongation: number): PhaseKey {
  const e = norm360(elongation)
  if (e < 90) return 'waxingCrescent'
  if (e < 180) return 'waxingGibbous'
  if (e < 270) return 'waningGibbous'
  return 'waningCrescent'
}

export const moonElongation = (date: Date) => MoonPhase(date)

/** Illuminated fraction of the Moon's disc, 0–100. */
export const moonIllumination = (date: Date) => Illumination(Body.Moon, date).phase_fraction * 100

// ---------------------------------------------------------------------------
// Moon sign ingresses and void-of-course periods
// ---------------------------------------------------------------------------

export interface Ingress {
  sign: SignKey
  time: string
}

/**
 * Moments the Moon enters a new sign in [from, to). The Moon always moves forward (12–15° a
 * day), so stepping 6 hours never skips a sign and each step crosses at most one boundary.
 */
export function moonIngresses(from: Date, to: Date): Ingress[] {
  const out: Ingress[] = []
  const step = 6 * HOUR
  let t = from.getTime()
  let lon = moonLongitude(from)
  while (t < to.getTime()) {
    const next = Math.min(t + step, to.getTime())
    const nextLon = moonLongitude(new Date(next))
    const signIndex = Math.floor(norm360(lon) / 30)
    if (Math.floor(norm360(nextLon) / 30) !== signIndex) {
      const boundary = ((signIndex + 1) % 12) * 30
      const at = bisect(t, next, (x) => wrap180(moonLongitude(new Date(x)) - boundary) >= 0)
      out.push({ sign: SIGNS[(signIndex + 1) % 12], time: new Date(at).toISOString() })
    }
    t = next
    lon = nextLon
  }
  return out
}

/** Ptolemaic aspects as Moon-minus-body elongations. */
const ASPECT_ANGLES = [0, 60, 90, 120, 180, 240, 270, 300] as const
const ASPECT_BODIES = ['sun', ...PLANETS] as const

export interface VoidPeriod {
  /** Last exact Ptolemaic aspect of the Moon (to Sun … Pluto) before it changes sign. */
  start: string
  /** The ingress that ends it. */
  end: string
  /** Sign the Moon enters at the end. */
  sign: SignKey
}

/**
 * Void-of-course Moon ("Mondpause") before an ingress, modern convention: from the Moon's
 * last exact conjunction, sextile, square, trine or opposition to the Sun or a planet
 * (Mercury … Pluto) until it enters the next sign.
 *
 * The Moon's motion relative to every one of these bodies is always forward (≥ 10° a day
 * even against a retrograde Mercury), so each Moon-minus-body elongation rises steadily; an
 * aspect is the moment it passes one of the angles. Elongations are sampled hourly (< 0.7°
 * per step) over the 3.5 days before the ingress — longer than the Moon ever stays in a
 * sign — and the latest crossing is refined by bisection.
 */
export function voidBeforeIngress(ingress: Ingress): VoidPeriod | null {
  const end = new Date(ingress.time).getTime()
  const start = end - 3.5 * DAY
  const samples = Math.round((end - start) / HOUR)
  const moonAt: number[] = []
  for (let i = 0; i <= samples; i++) moonAt.push(moonLongitude(new Date(start + i * HOUR)))
  let latest = -Infinity
  for (const body of ASPECT_BODIES) {
    let prev: number[] | null = null
    for (let i = samples; i >= 0; i--) {
      // Walk backwards from the ingress: the first crossing found per body is its latest.
      const t = start + i * HOUR
      const elong = norm360(moonAt[i] - bodyLongitude(body, new Date(t)))
      const diffs = ASPECT_ANGLES.map((a) => wrap180(elong - a))
      if (prev) {
        const tNext = t + HOUR
        let found = -Infinity
        diffs.forEach((d, k) => {
          const after = prev![k]
          // A real crossing goes from just below to just above the angle (rising elongation);
          // the ±180° fold is excluded by the size check.
          if (d < 0 && after >= 0 && after - d < 5) {
            const a = ASPECT_ANGLES[k]
            const at = bisect(t, Math.min(tNext, end), (x) => wrap180(norm360(moonLongitude(new Date(x)) - bodyLongitude(body, new Date(x))) - a) >= 0)
            found = Math.max(found, at)
          }
        })
        if (found > -Infinity) {
          latest = Math.max(latest, found)
          break
        }
      }
      prev = diffs
    }
  }
  if (latest === -Infinity || latest >= end) return null
  return { start: new Date(latest).toISOString(), end: ingress.time, sign: ingress.sign }
}

// ---------------------------------------------------------------------------
// One month of the moon calendar
// ---------------------------------------------------------------------------

export interface MoonDay {
  /** "YYYY-MM-DD" in the calendar's zone, as are the day and the hours below. */
  date: string
  phase: PhaseKey
  /** Exact main phase on this day, if any. */
  quarter: QuarterEvent | null
  /** Illuminated fraction at 12:00 local time, whole percent. */
  illumination: number
  /** Moon–Sun elongation at 12:00 local time (draws the phase disc). */
  elongation: number
  /** Sign at 00:00 local time. */
  sign: SignKey
  /** Sign change during this day, if any. */
  ingress: Ingress | null
  /** Void-of-course period that starts or runs through this day, ending with the ingress. */
  voidStart: string | null
  /** End of that void period (the next ingress; may fall on a later day). */
  voidEnd: string | null
}

export interface MoonMonth {
  year: number
  month: number
  days: MoonDay[]
  quarters: QuarterEvent[]
  voids: VoidPeriod[]
}

export function moonMonth(year: number, month: number, zone: CalendarZone = TIME_ZONE): MoonMonth {
  const from = zoneMidnight(year, month, 1, zone)
  const next = shiftMonth(year, month, 1)
  const to = zoneMidnight(next.year, next.month, 1, zone)
  const quarters = moonQuarters(from, to)
  const ingresses = moonIngresses(from, to)
  // A void period that ends early next month can start this month, so look one ingress ahead.
  const nextIngress = moonIngresses(to, new Date(to.getTime() + 3 * DAY))[0]
  const voids = [...ingresses, ...(nextIngress ? [nextIngress] : [])]
    .map(voidBeforeIngress)
    .filter((v): v is VoidPeriod => v !== null && new Date(v.start) < to && new Date(v.end) >= from)

  const days: MoonDay[] = []
  for (let d = 1; d <= daysInMonth(year, month); d++) {
    const start = zoneMidnight(year, month, d, zone)
    const tomorrow = shiftDay(year, month, d)
    const end = zoneMidnight(tomorrow.year, tomorrow.month, tomorrow.day, zone)
    const noon = new Date(start.getTime() + 12 * HOUR)
    const inDay = (iso: string) => {
      const t = new Date(iso)
      return t >= start && t < end
    }
    const quarter = quarters.find((q) => inDay(q.time)) ?? null
    const voidPeriod = voids.find((v) => inDay(v.start)) ?? null
    const elongation = moonElongation(noon)
    days.push({
      date: `${year}-${pad(month)}-${pad(d)}`,
      phase: quarter ? quarter.phase : intermediatePhase(elongation),
      quarter,
      illumination: Math.round(moonIllumination(noon)),
      elongation: Math.round(elongation * 10) / 10,
      sign: signOf(moonLongitude(start)),
      ingress: ingresses.find((i) => inDay(i.time)) ?? null,
      voidStart: voidPeriod ? voidPeriod.start : null,
      voidEnd: voidPeriod ? voidPeriod.end : null,
    })
  }
  return { year, month, days, quarters, voids }
}

function shiftDay(year: number, month: number, day: number) {
  const d = new Date(Date.UTC(year, month - 1, day + 1))
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

/** The Moon right now: phase of the local day, sign, illumination, next new and full moon. */
export function moonNow(now: Date, zone: CalendarZone = TIME_ZONE) {
  const p = zoneParts(now, zone)
  const day = moonMonth(p.year, p.month, zone).days[p.day - 1]
  const upcoming = moonQuarters(now, new Date(now.getTime() + 32 * DAY))
  return {
    day,
    sign: signOf(moonLongitude(now)),
    illumination: Math.round(moonIllumination(now)),
    elongation: moonElongation(now),
    nextFull: upcoming.find((q) => q.phase === 'fullMoon')!,
    nextNew: upcoming.find((q) => q.phase === 'newMoon')!,
  }
}

// ---------------------------------------------------------------------------
// Retrograde stations
// ---------------------------------------------------------------------------

export interface Station {
  kind: 'retrograde' | 'direct'
  time: string
  longitude: number
  sign: SignKey
  degree: number
  minute: number
}

export interface RetroPeriod {
  planet: PlanetKey
  start: Station
  end: Station
}

/**
 * Stations of a planet in [from, to): the moments its geocentric longitude stops and turns
 * (retrograde) or stops and resumes (direct). Daily longitude samples find the day the daily
 * motion changes sign; bisection on the sign of the motion around ±6 h narrows it to seconds.
 */
export function stations(planet: PlanetKey, from: Date, to: Date): Station[] {
  const out: Station[] = []
  const lon = (t: number) => bodyLongitude(planet, new Date(t))
  const speed = (t: number) => wrap180(lon(t + 6 * HOUR) - lon(t - 6 * HOUR))
  let t0 = from.getTime()
  let l0 = lon(t0)
  let prevMotion: number | null = null
  for (let t = t0 + DAY; t <= to.getTime(); t += DAY) {
    const l1 = lon(t)
    const motion = wrap180(l1 - l0)
    if (prevMotion !== null && Math.sign(motion) !== Math.sign(prevMotion) && motion !== 0) {
      const kind = motion < 0 ? 'retrograde' : 'direct'
      // The turn lies between the start of the previous interval and the end of this one.
      const at = bisect(t0 - DAY, t, (x) => (kind === 'retrograde' ? speed(x) < 0 : speed(x) > 0))
      const longitude = lon(at)
      out.push({ kind, time: new Date(at).toISOString(), longitude, sign: signOf(longitude), ...degreeInSign(longitude) })
    }
    prevMotion = motion
    t0 = t
    l0 = l1
  }
  return out
}

/**
 * Retrograde periods of each planet that touch the given (Zurich) year, including periods that
 * began the year before or end the year after. The search window reaches 300 days beyond the
 * year: the longest retrograde (Pluto, ~5.5 months) and the gap to its stations fit inside.
 */
export function retrogradesOfYear(year: number): Record<PlanetKey, RetroPeriod[]> {
  const yearStart = zurichMidnight(year, 1, 1)
  const yearEnd = zurichMidnight(year + 1, 1, 1)
  const from = new Date(yearStart.getTime() - 300 * DAY)
  const to = new Date(yearEnd.getTime() + 300 * DAY)
  const result = {} as Record<PlanetKey, RetroPeriod[]>
  for (const planet of PLANETS) {
    const list = stations(planet, from, to)
    const periods: RetroPeriod[] = []
    for (let i = 0; i < list.length - 1; i++) {
      if (list[i].kind === 'retrograde' && list[i + 1].kind === 'direct') periods.push({ planet, start: list[i], end: list[i + 1] })
    }
    result[planet] = periods.filter((p) => new Date(p.start.time) < yearEnd && new Date(p.end.time) >= yearStart)
  }
  return result
}

/** Planets retrograde at `now` (from the periods of its year). */
export function retrogradeAt(now: Date, periods: Record<PlanetKey, RetroPeriod[]>): RetroPeriod[] {
  return PLANETS.flatMap((planet) => periods[planet].filter((p) => new Date(p.start.time) <= now && now < new Date(p.end.time)))
}
