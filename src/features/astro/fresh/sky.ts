/**
 * The sky of one Zurich day or one Monday–Sunday week for the generated daily and weekly
 * horoscopes: computed, never written or guessed. The AI only gets to word these facts.
 *
 * Reuses the monthly horoscope's sky (./monthly/sky.ts → src/features/calendar/astro.ts:
 * astronomy-engine, geocentric, tropical, Zurich days) and cuts it to the period:
 *   - the Moon's signs with the ingress times inside the period,
 *   - the Moon's phase (a main phase with its time when one falls inside the period),
 *   - sign ingresses of the Sun and the planets, and stations (retrograde / direct),
 *   - the planets that are retrograde during the period,
 * and, per sun sign, the whole-sign solar house of each placement (the sun sign itself is
 * house 1, as on the yearly and monthly pages).
 *
 * Pure module (no React, no clock reads). It pulls in astronomy-engine: server code only.
 */
import {
  bodyLongitude,
  intermediatePhase,
  moonElongation,
  moonIllumination,
  SIGNS,
  signOf,
  zurichDayKey,
  zurichMidnight,
  type PhaseKey,
  type PlanetKey,
  type QuarterKey,
  type SignKey,
} from '@/features/calendar/astro'
import { monthSky, type MonthSky, type SkyBody } from '@/features/astro/monthly/sky'

export type HoroscopeKind = 'daily' | 'weekly'

const DAY = 86_400_000

/** "2026-12-15" + n days (calendar arithmetic on noon UTC, so DST never shifts the day). */
export function addDays(key: string, n: number): string {
  return new Date(new Date(`${key}T12:00:00Z`).getTime() + n * DAY).toISOString().slice(0, 10)
}

/** Monday (YYYY-MM-DD) of the week containing `key`. */
export function mondayKeyOf(key: string): string {
  const d = new Date(`${key}T12:00:00Z`)
  return addDays(key, -((d.getUTCDay() + 6) % 7))
}

/** Weekday of a day key, 0 = Sunday … 6 = Saturday. */
export const weekdayOf = (key: string) => new Date(`${key}T12:00:00Z`).getUTCDay()

const parseKey = (key: string) => key.split('-').map(Number) as [number, number, number]
const midnightOf = (key: string) => zurichMidnight(...parseKey(key))

/** Whole-sign solar house of a placement for a sun sign (own sign = 1). */
export const solarHouse = (placement: SignKey, sun: SignKey): number => ((SIGNS.indexOf(placement) - SIGNS.indexOf(sun) + 12) % 12) + 1

export interface MoonStayFact {
  sign: SignKey
  /** ISO instants, cut at the period's edges; `enters`/`leaves` say whether the ingress is inside. */
  start: string
  end: string
  enters: boolean
  leaves: boolean
}

export type SkyEventFact =
  | { kind: 'quarter'; time: string; day: string; phase: QuarterKey; sign: SignKey }
  | { kind: 'ingress'; time: string; day: string; body: SkyBody; sign: SignKey }
  | { kind: 'station'; time: string; day: string; body: PlanetKey; direction: 'retrograde' | 'direct'; sign: SignKey; degree: number }

export interface PeriodSky {
  kind: HoroscopeKind
  /** Day key (daily) or Monday key (weekly). */
  period: string
  /** The Zurich days the period covers. */
  days: string[]
  moon: MoonStayFact[]
  /** Phase at noon of the period's first day, and the lit share of the disc then (0–100). */
  phase: PhaseKey
  illumination: number
  /** Quarters, ingresses and stations inside the period, in time order. */
  events: SkyEventFact[]
  /** Planets retrograde at some point of the period (sign at the middle of their overlap). */
  retrogrades: { planet: PlanetKey; sign: SignKey }[]
  /** The Sun's sign at the period's start. */
  sun: SignKey
}

export interface SignSky {
  sign: SignKey
  moon: (MoonStayFact & { house: number })[]
  events: (SkyEventFact & { house: number })[]
  retrogrades: { planet: PlanetKey; sign: SignKey; house: number }[]
  /** House of the Sun's current sign. */
  sunHouse: number
  /** Weekly only: days with a quarter, an ingress, a station or the Moon in the reader's own sign. */
  keyDays: string[]
}

function monthsCovering(from: Date, to: Date): MonthSky[] {
  const out: MonthSky[] = []
  const first = zurichDayKey(from)
  const last = zurichDayKey(new Date(to.getTime() - 1))
  let [y, m] = parseKey(first)
  const [ly, lm] = parseKey(last)
  while (y < ly || (y === ly && m <= lm)) {
    out.push(monthSky(y, m))
    m += 1
    if (m > 12) {
      m = 1
      y += 1
    }
  }
  return out
}

/** The sky of a Zurich day ('daily', period = day key) or week ('weekly', period = its Monday). */
export function periodSky(kind: HoroscopeKind, period: string): PeriodSky {
  if (kind === 'weekly' && mondayKeyOf(period) !== period) throw new Error(`Not a Monday: ${period}`)
  const length = kind === 'daily' ? 1 : 7
  const days = Array.from({ length }, (_, i) => addDays(period, i))
  const from = midnightOf(days[0])
  const to = midnightOf(addDays(days[length - 1], 1))
  const months = monthsCovering(from, to)
  const inside = (iso: string) => {
    const t = new Date(iso).getTime()
    return t >= from.getTime() && t < to.getTime()
  }

  const events = months.flatMap((m) => m.events.filter((e) => inside(e.time)) as SkyEventFact[]).sort((a, b) => a.time.localeCompare(b.time))

  // Month stays are cut at month edges: glue a stay that continues into the next month.
  const stays: { sign: SignKey; start: string; end: string }[] = []
  for (const s of months.flatMap((m) => m.moonStays)) {
    const last = stays[stays.length - 1]
    if (last && last.sign === s.sign && last.end === s.start) last.end = s.end
    else stays.push({ ...s })
  }
  const moon: MoonStayFact[] = stays
    .filter((s) => new Date(s.end) > from && new Date(s.start) < to)
    .map((s) => {
      const enters = new Date(s.start) > from
      const leaves = new Date(s.end) < to
      return {
        sign: s.sign,
        start: enters ? s.start : from.toISOString(),
        end: leaves ? s.end : to.toISOString(),
        enters,
        leaves,
      }
    })

  const seen = new Set<string>()
  const retrogrades: PeriodSky['retrogrades'] = []
  for (const r of months.flatMap((m) => m.retrogrades)) {
    if (new Date(r.start) >= to || new Date(r.end) <= from || seen.has(r.planet)) continue
    seen.add(r.planet)
    retrogrades.push({ planet: r.planet, sign: r.sign })
  }

  const noon = new Date(from.getTime() + 12 * 3_600_000)

  return {
    kind,
    period,
    days,
    moon,
    phase: intermediatePhase(moonElongation(noon)),
    illumination: Math.round(moonIllumination(noon)),
    events,
    retrogrades,
    sun: signOf(bodyLongitude('sun', from)),
  }
}

/** The period's sky read for one sun sign. */
export function signSky(sky: PeriodSky, sign: SignKey): SignSky {
  const house = (s: SignKey) => solarHouse(s, sign)
  const moon = sky.moon.map((m) => ({ ...m, house: house(m.sign) }))
  const events = sky.events.map((e) => ({ ...e, house: house(e.sign) }))
  const keyDays = new Set<string>()
  if (sky.kind === 'weekly') {
    for (const e of sky.events) keyDays.add(e.day)
    for (const m of sky.moon) {
      if (m.sign !== sign) continue
      for (let t = new Date(m.start).getTime(); t < new Date(m.end).getTime(); t += DAY / 4) keyDays.add(zurichDayKey(new Date(t)))
    }
  }
  return {
    sign,
    moon,
    events,
    retrogrades: sky.retrogrades.map((r) => ({ ...r, house: house(r.sign) })),
    sunHouse: house(sky.sun),
    keyDays: [...keyDays].filter((d) => sky.days.includes(d)).sort(),
  }
}

/** Facts stored with a generated text: what the AI was told, for audits and the page's sky box. */
export interface HoroscopeFacts {
  sky: PeriodSky
  forSign: SignSky
}

export function horoscopeFacts(kind: HoroscopeKind, period: string, sign: SignKey): HoroscopeFacts {
  const sky = periodSky(kind, period)
  return { sky, forSign: signSky(sky, sign) }
}
