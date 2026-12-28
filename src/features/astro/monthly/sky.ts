/**
 * The sky of one month for the monthly horoscope: computed, not written. Reuses the calendar's
 * astronomy (src/features/calendar/astro.ts: geocentric apparent longitudes, tropical signs,
 * Zurich days, retrograde stations) and collects what a month page needs:
 *   - the four main Moon phases with the Moon's sign,
 *   - sign ingresses of the Sun and the planets inside the month,
 *   - stations (a planet turning retrograde or direct) inside the month,
 *   - the retrograde periods that overlap the month,
 *   - the Moon's stays in each sign (for "the Moon in your sign" days).
 * The written issues (src/core/data/monthlyHoroscope) may only quote days of these events
 * (src/features/astro/monthly/content.test.ts).
 *
 * Pure module (no React, no clock reads). It pulls in astronomy-engine, so import it from server
 * code only; pages read it through ./server.ts (cached for good).
 */
import {
  PLANETS,
  bodyLongitude,
  moonIngresses,
  moonQuarters,
  retrogradesOfYear,
  shiftMonth,
  signOf,
  stations,
  zoneDayKey,
  zurichDayKey,
  zurichMidnight,
  type PlanetKey,
  type QuarterKey,
  type SignKey,
} from '@/features/calendar/astro'
import { TIME_ZONE, type CalendarZone } from '@/features/calendar/zone'

const DAY = 86_400_000

export type SkyBody = 'sun' | PlanetKey

export type MonthEvent =
  | { kind: 'quarter'; time: string; day: string; phase: QuarterKey; sign: SignKey }
  | { kind: 'ingress'; time: string; day: string; body: SkyBody; sign: SignKey }
  | { kind: 'station'; time: string; day: string; body: PlanetKey; direction: 'retrograde' | 'direct'; sign: SignKey; degree: number }

export interface MonthRetrograde {
  planet: PlanetKey
  /** ISO instants of the stations; either may lie outside the month. */
  start: string
  end: string
  /** Sign at the middle of the month (or of the part of the period inside it). */
  sign: SignKey
}

export interface MoonStay {
  sign: SignKey
  /** ISO instants, cut at the month's edges. */
  start: string
  end: string
}

export interface MonthSky {
  year: number
  month: number
  /** Quarters, ingresses and stations inside the month, in time order. */
  events: MonthEvent[]
  retrogrades: MonthRetrograde[]
  moonStays: MoonStay[]
  /** Sign of each planet on the 15th, for the "background" line. */
  midMonth: Record<SkyBody, SignKey>
}

/** Sign ingresses of the Sun or a planet in [from, to), refined to the second (as in yearly/transits). */
function ingresses(body: SkyBody, from: Date, to: Date): { sign: SignKey; time: string }[] {
  const out: { sign: SignKey; time: string }[] = []
  const signAt = (t: number) => signOf(bodyLongitude(body, new Date(t)))
  let t0 = from.getTime()
  let s0 = signAt(t0)
  while (t0 < to.getTime()) {
    const t1 = Math.min(t0 + DAY, to.getTime())
    const s1 = signAt(t1)
    if (s1 !== s0) {
      let lo = t0
      let hi = t1
      while (hi - lo > 1000) {
        const mid = (lo + hi) / 2
        if (signAt(mid) === s0) lo = mid
        else hi = mid
      }
      out.push({ sign: s1, time: new Date(Math.round(hi)).toISOString() })
    }
    t0 = t1
    s0 = s1
  }
  return out
}

export function monthSky(year: number, month: number): MonthSky {
  const from = zurichMidnight(year, month, 1)
  const next = shiftMonth(year, month, 1)
  const to = zurichMidnight(next.year, next.month, 1)
  const inMonth = (iso: string) => new Date(iso) >= from && new Date(iso) < to
  const events: MonthEvent[] = []

  for (const q of moonQuarters(from, to)) events.push({ kind: 'quarter', time: q.time, day: zurichDayKey(new Date(q.time)), phase: q.phase, sign: q.sign })

  for (const body of ['sun', ...PLANETS] as const) {
    for (const i of ingresses(body, from, to)) events.push({ kind: 'ingress', time: i.time, day: zurichDayKey(new Date(i.time)), body, sign: i.sign })
  }

  // The station search needs a few days of motion before the first day it can report.
  const wideFrom = new Date(from.getTime() - 5 * DAY)
  const wideTo = new Date(to.getTime() + 5 * DAY)
  for (const planet of PLANETS) {
    for (const s of stations(planet, wideFrom, wideTo)) {
      if (!inMonth(s.time)) continue
      events.push({ kind: 'station', time: s.time, day: zurichDayKey(new Date(s.time)), body: planet, direction: s.kind, sign: s.sign, degree: s.degree })
    }
  }
  events.sort((a, b) => a.time.localeCompare(b.time))

  const periods = retrogradesOfYear(year)
  const retrogrades: MonthRetrograde[] = PLANETS.flatMap((planet) =>
    periods[planet]
      .filter((p) => new Date(p.start.time) < to && new Date(p.end.time) > from)
      .map((p) => {
        const a = Math.max(from.getTime(), new Date(p.start.time).getTime())
        const b = Math.min(to.getTime(), new Date(p.end.time).getTime())
        return { planet, start: p.start.time, end: p.end.time, sign: signOf(bodyLongitude(planet, new Date((a + b) / 2))) }
      }),
  )

  // The Moon changes sign every 2–3 days; start three days early to know its sign on the 1st.
  const moon = moonIngresses(new Date(from.getTime() - 3 * DAY), to)
  const moonStays: MoonStay[] = []
  moon.forEach((ing, i) => {
    const end = moon[i + 1]?.time ?? to.toISOString()
    if (new Date(end) <= from) return
    const start = new Date(ing.time) < from ? from.toISOString() : ing.time
    moonStays.push({ sign: ing.sign, start, end })
  })

  const mid = zurichMidnight(year, month, 15)
  const midMonth = Object.fromEntries((['sun', ...PLANETS] as const).map((b) => [b, signOf(bodyLongitude(b, mid))])) as Record<SkyBody, SignKey>

  return { year, month, events, retrogrades, moonStays, midMonth }
}

/** Days (YYYY-MM-DD, Zurich unless another zone is given) of the month's events (quarters, ingresses, stations). */
export function eventDays(sky: MonthSky, zone: CalendarZone = TIME_ZONE): Set<string> {
  return new Set(sky.events.map((e) => zoneDayKey(new Date(e.time), zone)))
}

/** Days the Moon spends (at least partly) in `sign`. */
export function moonDaysIn(sky: MonthSky, sign: SignKey, zone: CalendarZone = TIME_ZONE): Set<string> {
  const days = new Set<string>()
  for (const stay of sky.moonStays) {
    if (stay.sign !== sign) continue
    for (let t = new Date(stay.start).getTime(); t < new Date(stay.end).getTime(); t += DAY / 4) days.add(zoneDayKey(new Date(t), zone))
    days.add(zoneDayKey(new Date(new Date(stay.end).getTime() - 1), zone))
  }
  return days
}

