/**
 * The sky of one year for the yearly horoscopes: computed, not written.
 *
 * Reuses the calendar's astronomy (src/features/calendar/astro.ts: geocentric apparent
 * longitudes on the true ecliptic of date, tropical signs, Zurich days, retrograde stations)
 * and adds three things the yearly pages need:
 *   - sign ingresses of the personal and social planets (Mercury … Saturn) inside the year,
 *     including the back-and-forth of a retrograde loop,
 *   - the solar and lunar eclipses of the year with the sign and degree of the eclipse point,
 *   - for one sun sign, the "solar house" each placement falls in (whole signs counted from the
 *     sun sign: the sign itself is house 1), and the key periods of the year that follow from it.
 *
 * Pure module (no React, no clock reads). It pulls in astronomy-engine, so import it from
 * server code only; pages read it through ./server.ts (cached for good).
 */
import { EclipticGeoMoon, NextGlobalSolarEclipse, NextLunarEclipse, SearchGlobalSolarEclipse, SearchLunarEclipse } from 'astronomy-engine'
import {
  SIGNS,
  bodyLongitude,
  degreeInSign,
  retrogradesOfYear,
  signOf,
  zurichMidnight,
  type PlanetKey,
  type RetroPeriod,
  type SignKey,
} from '@/features/calendar/astro'

const DAY = 86_400_000

/** Planets whose sign changes and retrogrades shape a year. */
export const YEAR_PLANETS = ['mercury', 'venus', 'mars', 'jupiter', 'saturn'] as const
export type YearPlanet = (typeof YEAR_PLANETS)[number]

/** Slow planets that keep one sign (or two) for years: shown as background. */
export const OUTER_PLANETS = ['uranus', 'neptune', 'pluto'] as const
export type OuterPlanet = (typeof OUTER_PLANETS)[number]

export interface PlanetIngress {
  planet: PlanetKey
  sign: SignKey
  /** ISO instant (UTC). */
  time: string
}

/**
 * Moments a planet enters a new sign in [from, to). Mercury, the fastest of them, moves less
 * than 2.3° a day, so daily samples never skip a sign; each crossing is refined by bisection on
 * the sign index to one second. A retrograde planet that slips back into the previous sign
 * yields an ingress into that sign.
 */
export function planetIngresses(planet: PlanetKey, from: Date, to: Date): PlanetIngress[] {
  const out: PlanetIngress[] = []
  const signAt = (t: number) => signOf(bodyLongitude(planet, new Date(t)))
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
      out.push({ planet, sign: s1, time: new Date(Math.round(hi)).toISOString() })
    }
    t0 = t1
    s0 = s1
  }
  return out
}

/** One continuous stay of a planet in a sign; null ends lie outside the year. */
export interface SignStay {
  planet: PlanetKey
  sign: SignKey
  start: string | null
  end: string | null
}

/** The signs a planet occupies during the (Zurich) year, in order, cut at the year's edges. */
export function signStaysOfYear(planet: PlanetKey, year: number): SignStay[] {
  const from = zurichMidnight(year, 1, 1)
  const to = zurichMidnight(year + 1, 1, 1)
  const ingresses = planetIngresses(planet, from, to)
  const stays: SignStay[] = []
  let sign = signOf(bodyLongitude(planet, from))
  let start: string | null = null
  for (const ing of ingresses) {
    stays.push({ planet, sign, start, end: ing.time })
    sign = ing.sign
    start = ing.time
  }
  stays.push({ planet, sign, start, end: null })
  return stays
}

export type EclipseType = 'penumbral' | 'partial' | 'annular' | 'total'

export interface Eclipse {
  body: 'sun' | 'moon'
  type: EclipseType
  /** Instant of greatest eclipse (ISO, UTC). */
  time: string
  /** Sign and degree of the eclipse point: the Moon's position (which for a solar eclipse is the Sun's). */
  sign: SignKey
  degree: number
  minute: number
}

/** Solar and lunar eclipses with their peak inside the (Zurich) year, in time order. */
export function eclipsesOfYear(year: number): Eclipse[] {
  const from = zurichMidnight(year, 1, 1)
  const to = zurichMidnight(year + 1, 1, 1)
  const out: Eclipse[] = []
  const point = (date: Date) => {
    const lon = EclipticGeoMoon(date).lon
    return { sign: signOf(lon), ...degreeInSign(lon) }
  }
  for (let e = SearchLunarEclipse(from); e.peak.date < to; e = NextLunarEclipse(e.peak)) {
    out.push({ body: 'moon', type: e.kind as EclipseType, time: e.peak.date.toISOString(), ...point(e.peak.date) })
  }
  for (let e = SearchGlobalSolarEclipse(from); e.peak.date < to; e = NextGlobalSolarEclipse(e.peak)) {
    out.push({ body: 'sun', type: e.kind as EclipseType, time: e.peak.date.toISOString(), ...point(e.peak.date) })
  }
  return out.sort((a, b) => a.time.localeCompare(b.time))
}

export interface YearSky {
  year: number
  stays: Record<YearPlanet, SignStay[]>
  /** Retrograde periods touching the year (also those begun the year before). */
  retrogrades: Record<YearPlanet, RetroPeriod[]>
  /** Signs of Uranus, Neptune and Pluto during the year (one or two each). */
  outer: Record<OuterPlanet, SignKey[]>
  eclipses: Eclipse[]
}

export function yearSky(year: number): YearSky {
  const retro = retrogradesOfYear(year)
  const stays = {} as Record<YearPlanet, SignStay[]>
  const retrogrades = {} as Record<YearPlanet, RetroPeriod[]>
  for (const planet of YEAR_PLANETS) {
    stays[planet] = signStaysOfYear(planet, year)
    retrogrades[planet] = retro[planet]
  }
  const outer = {} as Record<OuterPlanet, SignKey[]>
  for (const planet of OUTER_PLANETS) outer[planet] = [...new Set(signStaysOfYear(planet, year).map((s) => s.sign))]
  return { year, stays, retrogrades, outer, eclipses: eclipsesOfYear(year) }
}

// ---------------------------------------------------------------------------
// Relation to one sun sign
// ---------------------------------------------------------------------------

/** Whole-sign "solar house" of `placement` counted from `sun`: the sun sign itself is 1, the opposite sign 7. */
export const solarHouse = (placement: SignKey, sun: SignKey): number => ((SIGNS.indexOf(placement) - SIGNS.indexOf(sun) + 12) % 12) + 1

export type SignAspect = 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition'

/** Major aspect between the two signs (by whole signs), or null for the minor distances. */
export function signAspect(house: number): SignAspect | null {
  switch (house) {
    case 1:
      return 'conjunction'
    case 3:
    case 11:
      return 'sextile'
    case 4:
    case 10:
      return 'square'
    case 5:
    case 9:
      return 'trine'
    case 7:
      return 'opposition'
    default:
      return null
  }
}

export type KeyPeriod =
  | { kind: 'stay'; planet: 'jupiter' | 'saturn'; sign: SignKey; house: number; start: string | null; end: string | null }
  | { kind: 'retrograde'; planet: YearPlanet; start: string; end: string; startSign: SignKey; endSign: SignKey; startHouse: number; endHouse: number }
  | { kind: 'visit'; planet: 'venus' | 'mars'; sign: SignKey; house: number; start: string | null; end: string | null }
  | { kind: 'eclipse'; eclipse: Eclipse; house: number }

/** Sort key: start of the period, or the first day of the year for periods begun earlier. */
const startOf = (p: KeyPeriod, yearStart: string): string => {
  if (p.kind === 'eclipse') return p.eclipse.time
  return p.start ?? yearStart
}

/** Houses in which an eclipse counts as "in or near" the sign: the sign itself, its opposite and the two squares. */
export const ECLIPSE_HOUSES: readonly number[] = [1, 4, 7, 10]

/**
 * The key periods of the year for one sun sign, in time order:
 *   - every sign Jupiter and Saturn occupy during the year, with the solar house,
 *   - every retrograde of Mercury, Venus, Mars, Jupiter and Saturn touching the year, with the
 *     houses where it starts and ends,
 *   - Venus and Mars passing through the sign itself,
 *   - eclipses that fall in the sign, its opposite sign or the two signs square to it.
 */
export function keyPeriodsForSign(sky: YearSky, sun: SignKey): KeyPeriod[] {
  const periods: KeyPeriod[] = []
  for (const planet of ['jupiter', 'saturn'] as const) {
    for (const s of sky.stays[planet]) periods.push({ kind: 'stay', planet, sign: s.sign, house: solarHouse(s.sign, sun), start: s.start, end: s.end })
  }
  for (const planet of YEAR_PLANETS) {
    for (const r of sky.retrogrades[planet]) {
      periods.push({
        kind: 'retrograde',
        planet,
        start: r.start.time,
        end: r.end.time,
        startSign: r.start.sign,
        endSign: r.end.sign,
        startHouse: solarHouse(r.start.sign, sun),
        endHouse: solarHouse(r.end.sign, sun),
      })
    }
  }
  for (const planet of ['venus', 'mars'] as const) {
    for (const s of sky.stays[planet]) {
      if (s.sign === sun) periods.push({ kind: 'visit', planet, sign: s.sign, house: 1, start: s.start, end: s.end })
    }
  }
  for (const eclipse of sky.eclipses) {
    const house = solarHouse(eclipse.sign, sun)
    if (ECLIPSE_HOUSES.includes(house)) periods.push({ kind: 'eclipse', eclipse, house })
  }
  const yearStart = zurichMidnight(sky.year, 1, 1).toISOString()
  return periods.sort((a, b) => startOf(a, yearStart).localeCompare(startOf(b, yearStart)))
}
