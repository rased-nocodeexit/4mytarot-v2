/**
 * Turns the computed sky into the visible rows of the yearly pages: the key-period table of a
 * sign and the year overview of the hub. Pure (no React), so the wording is unit-tested.
 */
import type { SignKey } from '@/features/calendar/astro'
import { TIME_ZONE, type CalendarZone } from '@/features/calendar/zone'
import type { YearlyCopy } from './copy'
import { keyPeriodsForSign, signAspect, type KeyPeriod, type YearSky } from './transits'

export interface PeriodRow {
  /** Sort/ISO start (or the year start) for <time dateTime>. */
  start: string | null
  when: string
  what: string
  forYou: string
  /** Planet in the sign itself, an eclipse in or opposite the sign: shown highlighted. */
  strong: boolean
}

export function dateFormatter(intl: string, year: number, zone: CalendarZone = TIME_ZONE) {
  const short = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'long', timeZone: zone })
  const long = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'long', year: 'numeric', timeZone: zone })
  const yearOf = (iso: string) => Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: zone }).format(new Date(iso)))
  /** "26. Juli", or "13. Dezember 2026" outside the page's year. */
  return (iso: string) => (yearOf(iso) === year ? short : long).format(new Date(iso))
}

function span(copy: YearlyCopy, fmt: (iso: string) => string, start: string | null, end: string | null): string {
  if (!start && !end) return copy.wholeYear
  if (!start) return copy.until(fmt(end!))
  if (!end) return copy.from(fmt(start))
  return `${fmt(start)} – ${fmt(end)}`
}

function forYou(copy: YearlyCopy, house: number): string {
  const aspect = signAspect(house)
  const base = `${copy.houseLabel(house)}: ${copy.houses[house]}`
  // House 1 already says "your own sign"; the opposition is worth naming.
  return aspect && aspect !== 'conjunction' ? `${base} (${copy.aspects[aspect]})` : base
}

export function periodRow(p: KeyPeriod, copy: YearlyCopy, fmt: (iso: string) => string): PeriodRow {
  switch (p.kind) {
    case 'stay':
      return {
        start: p.start,
        when: span(copy, fmt, p.start, p.end),
        what: `${copy.planets[p.planet]} ${copy.inSign[p.sign]}`,
        forYou: forYou(copy, p.house),
        strong: p.house === 1 || p.house === 7,
      }
    case 'retrograde':
      return {
        start: p.start,
        when: span(copy, fmt, p.start, p.end),
        what: `${copy.retrograde(copy.planets[p.planet])} (${copy.inSign[p.startSign]}${p.endSign !== p.startSign ? ` → ${copy.inSign[p.endSign]}` : ''})`,
        forYou:
          p.startHouse === p.endHouse
            ? forYou(copy, p.startHouse)
            : `${copy.houseShift(p.startHouse, p.endHouse)}: ${copy.houses[p.startHouse]} → ${copy.houses[p.endHouse]}`,
        strong: p.startHouse === 1 || p.endHouse === 1,
      }
    case 'visit':
      return { start: p.start, when: span(copy, fmt, p.start, p.end), what: copy.visit(copy.planets[p.planet]), forYou: forYou(copy, 1), strong: true }
    case 'eclipse': {
      const e = p.eclipse
      return {
        start: e.time,
        when: fmt(e.time),
        what: `${copy.eclipse(e.body, e.type)} ${copy.inSign[e.sign]} (${e.degree}°)`,
        forYou: forYou(copy, p.house),
        strong: p.house === 1 || p.house === 7,
      }
    }
  }
}

/** The page's date format, with the language's touch-up ("1er avril", "1° aprile"). */
const localDates = (copy: YearlyCopy, intl: string, year: number, zone: CalendarZone) => {
  const fmt = dateFormatter(intl, year, zone)
  return (iso: string) => copy.day(fmt(iso))
}

export function signRows(sky: YearSky, sign: SignKey, copy: YearlyCopy, intl: string, zone: CalendarZone = TIME_ZONE): PeriodRow[] {
  const fmt = localDates(copy, intl, sky.year, zone)
  return keyPeriodsForSign(sky, sign).map((p) => periodRow(p, copy, fmt))
}

/** The hub's overview of the year: one line of facts per planet group. */
export function skyFacts(sky: YearSky, copy: YearlyCopy, intl: string, zone: CalendarZone = TIME_ZONE): { label: string; text: string }[] {
  const fmt = localDates(copy, intl, sky.year, zone)
  const stays = (planet: 'jupiter' | 'saturn') =>
    sky.stays[planet].map((s) => `${copy.inSign[s.sign]} ${span(copy, fmt, s.start, s.end)}`).join(', ')
  const retros = (planet: 'mercury' | 'mars' | 'jupiter' | 'saturn') =>
    sky.retrogrades[planet].map((r) => `${fmt(r.start.time)} – ${fmt(r.end.time)} (${copy.inSign[r.start.sign]}${r.end.sign !== r.start.sign ? ` → ${copy.inSign[r.end.sign]}` : ''})`)
  const withRetro = (planet: 'jupiter' | 'saturn') => {
    const r = retros(planet)
    return r.length ? `${stays(planet)}; ${copy.retroWord} ${r.join(', ')}` : stays(planet)
  }
  return [
    { label: copy.skyFacts.jupiter, text: withRetro('jupiter') },
    { label: copy.skyFacts.saturn, text: withRetro('saturn') },
    { label: copy.skyFacts.mercury, text: retros('mercury').join(' · ') },
    ...(sky.retrogrades.mars.length ? [{ label: copy.skyFacts.mars, text: retros('mars').join(' · ') }] : []),
    ...(sky.retrogrades.venus.length ? [] : [{ label: copy.skyFacts.venus, text: copy.noVenusRetro(sky.year) }]),
    {
      label: copy.skyFacts.eclipses,
      text: sky.eclipses.map((e) => `${fmt(e.time)}: ${copy.eclipse(e.body, e.type)} ${copy.inSign[e.sign]}`).join(' · '),
    },
    {
      label: copy.skyFacts.outer,
      text: (['uranus', 'neptune', 'pluto'] as const).map((p) => `${copy.planets[p]} ${sky.outer[p].map((s) => copy.inSign[s]).join(' / ')}`).join(', '),
    },
  ]
}
