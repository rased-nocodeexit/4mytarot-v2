/**
 * Computed (not written) data of the moon-calendar year page and the "next full moon" page:
 * every full and new moon of a Zurich calendar year, the Earth–Moon distance at each full
 * moon (supermoons), the eclipses of the year with their visibility from Switzerland, and the
 * next full moons from a given day.
 *
 * Same sources and conventions as ./astro.ts: astronomy-engine, tropical zodiac, Europe/Zurich
 * day boundaries. Pure module: no React, no clock reads (callers pass dates).
 */
import {
  Body,
  Equator,
  GeoMoon,
  Horizon,
  KM_PER_AU,
  NextGlobalSolarEclipse,
  NextLunarEclipse,
  Observer,
  SearchGlobalSolarEclipse,
  SearchLocalSolarEclipse,
  SearchLunarEclipse,
} from 'astronomy-engine'
import { moonQuarters, zurichDayKey, zurichMidnight, zurichParts, type QuarterEvent, type SignKey } from './astro'

const MINUTE = 60_000
const HOUR = 3_600_000
const DAY = 86_400_000

/**
 * Reference place for "visible in Switzerland": Zurich (47.377° N, 8.542° E, 408 m). Geneva and
 * St. Gallen are about 2° of longitude apart, which shifts rise and set times by minutes, not by
 * whether a whole eclipse is above the horizon.
 */
export const ZURICH = { latitude: 47.3769, longitude: 8.5417, height: 408 } as const
const observer = new Observer(ZURICH.latitude, ZURICH.longitude, ZURICH.height)

/**
 * Supermoon, as used here: a full moon closer than 360,000 km (centre of the Earth to centre of
 * the Moon) at the exact moment of full moon. There is no official definition; this threshold is
 * a common one, and the pages state it next to the list.
 */
export const SUPERMOON_KM = 360_000

/** Earth–Moon distance (centre to centre) in kilometres. */
export const moonDistanceKm = (date: Date) => GeoMoon(date).Length() * KM_PER_AU

export interface FullMoon {
  time: string
  sign: SignKey
  /** Earth–Moon distance at the exact full moon, whole kilometres. */
  distanceKm: number
  supermoon: boolean
  /** The second full moon in the same (Zurich) calendar month ("blue moon"). */
  blueMoon: boolean
}

export interface NewMoon {
  time: string
  sign: SignKey
}

export type LunarEclipseKind = 'penumbral' | 'partial' | 'total'
export type SolarEclipseKind = 'partial' | 'annular' | 'total'
/** From Zurich: the whole event above the horizon, part of it, or none of it. */
export type Visibility = 'visible' | 'partly' | 'none'

export interface LunarEclipse {
  kind: LunarEclipseKind
  /** Greatest eclipse. */
  peak: string
  /** Start and end of the penumbral phase (the whole event). */
  start: string
  end: string
  /** Fraction of the Moon's disc in the umbra at the peak, 0–100 (0 for penumbral eclipses). */
  umbralPercent: number
  visibility: Visibility
}

export interface SolarEclipse {
  /** Kind somewhere on Earth (greatest eclipse). */
  kind: SolarEclipseKind
  peak: string
  /** As seen from Zurich, when the Moon's shadow reaches it and the Sun is up; else null. */
  local: { peak: string; obscurationPercent: number; visibility: Exclude<Visibility, 'none'> } | null
}

export interface MoonYear {
  year: number
  fullMoons: FullMoon[]
  newMoons: NewMoon[]
  lunarEclipses: LunarEclipse[]
  solarEclipses: SolarEclipse[]
}

/** Full moons in [from, to) with distance, supermoon and blue-moon flags. */
export function fullMoonsBetween(from: Date, to: Date): FullMoon[] {
  // Start one lunation earlier, so a blue moon at the window's start sees its predecessor.
  const quarters = moonQuarters(new Date(from.getTime() - 31 * DAY), to).filter((q) => q.phase === 'fullMoon')
  const monthOf = (q: QuarterEvent) => zurichDayKey(new Date(q.time)).slice(0, 7)
  return quarters
    .map((q, i) => {
      const distanceKm = Math.round(moonDistanceKm(new Date(q.time)))
      return {
        time: q.time,
        sign: q.sign,
        distanceKm,
        supermoon: distanceKm < SUPERMOON_KM,
        blueMoon: i > 0 && monthOf(quarters[i - 1]) === monthOf(q),
      }
    })
    .filter((f) => new Date(f.time) >= from)
}

const moonAltitude = (date: Date) => {
  const eq = Equator(Body.Moon, date, observer, true, true)
  return Horizon(date, observer, eq.ra, eq.dec, 'normal').altitude
}

/** Lunar eclipses whose peak falls in [from, to). */
export function lunarEclipsesBetween(from: Date, to: Date): LunarEclipse[] {
  const out: LunarEclipse[] = []
  for (let e = SearchLunarEclipse(from); e.peak.date < to; e = NextLunarEclipse(e.peak)) {
    const peak = e.peak.date
    const start = new Date(peak.getTime() - e.sd_penum * MINUTE)
    const end = new Date(peak.getTime() + e.sd_penum * MINUTE)
    // Sample the Moon's altitude every 10 minutes over the whole event.
    const samples: boolean[] = []
    for (let t = start.getTime(); t <= end.getTime(); t += 10 * MINUTE) samples.push(moonAltitude(new Date(t)) > 0)
    samples.push(moonAltitude(end) > 0)
    const visibility: Visibility = samples.every(Boolean) ? 'visible' : samples.some(Boolean) ? 'partly' : 'none'
    out.push({
      kind: e.kind as LunarEclipseKind,
      peak: peak.toISOString(),
      start: start.toISOString(),
      end: end.toISOString(),
      umbralPercent: Math.round(e.obscuration * 100),
      visibility,
    })
  }
  return out
}

/** Solar eclipses whose greatest eclipse falls in [from, to), with what Zurich sees of them. */
export function solarEclipsesBetween(from: Date, to: Date): SolarEclipse[] {
  const out: SolarEclipse[] = []
  for (let e = SearchGlobalSolarEclipse(from); e.peak.date < to; e = NextGlobalSolarEclipse(e.peak)) {
    const peak = e.peak.date
    // The local search finds the next eclipse whose shadow touches Zurich (Sun up or not); it
    // belongs to this eclipse only when it happens within hours of the global peak.
    const local = SearchLocalSolarEclipse(new Date(peak.getTime() - DAY), observer)
    let seen: SolarEclipse['local'] = null
    if (Math.abs(local.peak.time.date.getTime() - peak.getTime()) < 12 * HOUR) {
      const up = [local.partial_begin, local.peak, local.partial_end].map((ev) => ev.altitude > 0)
      if (up.some(Boolean)) {
        seen = {
          peak: local.peak.time.date.toISOString(),
          obscurationPercent: Math.round(local.obscuration * 100),
          visibility: up.every(Boolean) ? 'visible' : 'partly',
        }
      }
    }
    out.push({ kind: e.kind as SolarEclipseKind, peak: peak.toISOString(), local: seen })
  }
  return out
}

/** Everything the year page shows, for one Zurich calendar year. */
export function moonYear(year: number): MoonYear {
  const from = zurichMidnight(year, 1, 1)
  const to = zurichMidnight(year + 1, 1, 1)
  return {
    year,
    fullMoons: fullMoonsBetween(from, to),
    newMoons: moonQuarters(from, to)
      .filter((q) => q.phase === 'newMoon')
      .map((q) => ({ time: q.time, sign: q.sign })),
    lunarEclipses: lunarEclipsesBetween(from, to),
    solarEclipses: solarEclipsesBetween(from, to),
  }
}

export interface FullMoonOutlook {
  /** The Zurich day the outlook starts on ("YYYY-MM-DD"). */
  today: string
  /** `count` full moons from 00:00 Zurich time of that day; the first may already be past if it is today. */
  fullMoons: (FullMoon & { lunarEclipse: LunarEclipseKind | null })[]
}

/**
 * The next `count` full moons from the start of a Zurich day. Starting at midnight (not at
 * "now") keeps a full moon that happened earlier today in the list, so the page can say "today
 * is full moon", and makes the result depend on the day only (one cache entry per day).
 */
export function fullMoonOutlook(dayKey: string, count = 12): FullMoonOutlook {
  const [y, m, d] = dayKey.split('-').map(Number)
  const from = zurichMidnight(y, m, d)
  // 30 days per lunation is a little over the mean 29.53, so `count` always fit.
  const to = new Date(from.getTime() + (count + 1) * 30 * DAY)
  const eclipses = lunarEclipsesBetween(from, to)
  const fullMoons = fullMoonsBetween(from, to)
    .slice(0, count)
    .map((f) => ({
      ...f,
      lunarEclipse: eclipses.find((e) => Math.abs(new Date(e.peak).getTime() - new Date(f.time).getTime()) < DAY)?.kind ?? null,
    }))
  return { today: dayKey, fullMoons }
}

/** Whole Zurich calendar days from day key `a` to day key `b` (0 = same day). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / DAY)
}

/** Zurich UTC offset in hours at an instant (1 = MEZ/CET, 2 = MESZ/CEST). */
export function zurichOffsetHours(date: Date): number {
  const p = zurichParts(date)
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute)
  return Math.round((asUtc - Math.floor(date.getTime() / MINUTE) * MINUTE) / HOUR)
}
