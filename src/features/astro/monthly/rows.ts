/**
 * The computed month sky in words (pure, so the wording is tested): one row per event of the
 * month, and the planets that colour the whole month in the background.
 */
import { zoneMidnight } from '@/features/calendar/astro'
import { TIME_ZONE, type CalendarZone } from '@/features/calendar/zone'
import type { MonthlyCopy } from './copy'
import type { MonthSky, SkyBody } from './sky'

export interface SkyRow {
  /** "7. Januar, 21:25" */
  when: string
  /** ISO instant, for <time>. */
  time: string
  what: string
  /** New and full moon and stations are the month's turning points. */
  strong: boolean
}

/** Day formatter in the page's zone (Zurich; Istanbul on the Turkish pages); adds the year only for days outside `year`. */
export function dayFormatter(intl: string, year: number, zone: CalendarZone = TIME_ZONE) {
  const day = new Intl.DateTimeFormat(intl, { timeZone: zone, day: 'numeric', month: 'long' })
  const dayYear = new Intl.DateTimeFormat(intl, { timeZone: zone, day: 'numeric', month: 'long', year: 'numeric' })
  const yearOf = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric' })
  return (iso: string) => {
    const d = new Date(iso)
    return Number(yearOf.format(d)) === year ? day.format(d) : dayYear.format(d)
  }
}

export function skyRows(sky: MonthSky, copy: MonthlyCopy, intl: string, zone: CalendarZone = TIME_ZONE): SkyRow[] {
  const day = dayFormatter(intl, sky.year, zone)
  const clock = new Intl.DateTimeFormat(intl, { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  return sky.events.map((e) => {
    const when = `${day(e.time)}, ${clock.format(new Date(e.time))}`
    if (e.kind === 'quarter') return { when, time: e.time, what: copy.quarter[e.phase](e.sign), strong: e.phase === 'newMoon' || e.phase === 'fullMoon' }
    if (e.kind === 'ingress') return { when, time: e.time, what: copy.ingress(e.body, e.sign), strong: false }
    return { when, time: e.time, what: copy.station(e.body, e.direction, e.sign, e.degree), strong: true }
  })
}

const BACKGROUND: readonly SkyBody[] = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']

/**
 * What holds for the whole month: every retrograde period that overlaps it (with its dates), and
 * the slow planets from Jupiter outwards that keep their sign all month.
 */
export function backgroundRows(sky: MonthSky, copy: MonthlyCopy, intl: string, zone: CalendarZone = TIME_ZONE): { what: string; when: string | null }[] {
  const day = dayFormatter(intl, sky.year, zone)
  const monthStart = zoneMidnight(sky.year, sky.month, 1, zone).getTime()
  const changes = new Set(sky.events.filter((e) => e.kind === 'ingress').map((e) => e.body))
  const out: { what: string; when: string | null }[] = []
  for (const body of BACKGROUND) {
    const retro = sky.retrogrades.find((r) => r.planet === body)
    if (retro) {
      out.push({ what: copy.retrograde(body, retro.sign), when: copy.period(day(retro.start), new Date(retro.start).getTime() < monthStart, day(retro.end)) })
    } else if (!changes.has(body) && ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].includes(body)) {
      out.push({ what: copy.standsIn(body, sky.midMonth[body]), when: null })
    }
  }
  return out
}
