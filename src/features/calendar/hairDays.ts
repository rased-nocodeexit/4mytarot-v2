/**
 * Hair-cutting days by the Moon, as European folk tradition has them: Leo and Virgo days are
 * the favoured ones, Cancer and Pisces days are avoided, a waxing Moon stands for faster growth
 * and a waning Moon for a cut that keeps its shape. The dates are computed from the same Moon
 * days as the calendar table; the rule itself is tradition, which the page says.
 */
import { zoneParts, type MoonDay, type SignKey } from './astro'
import { TIME_ZONE, type CalendarZone } from './zone'

export const HAIR_GOOD_SIGNS: readonly SignKey[] = ['leo', 'virgo']
export const HAIR_AVOID_SIGNS: readonly SignKey[] = ['cancer', 'pisces']

export interface HairDay {
  /** "YYYY-MM-DD" in the calendar's zone. */
  date: string
  /** Sign at 12:00 local time: the one that covers most of the day's opening hours. */
  sign: SignKey
  /** Waxing (new → full) or waning at 12:00 local time. */
  waxing: boolean
}

/** MoonDay.sign is the sign at midnight; an ingress before noon has already changed it. */
export function signAtNoon(day: Pick<MoonDay, 'sign' | 'ingress'>, zone: CalendarZone = TIME_ZONE): SignKey {
  return day.ingress && zoneParts(new Date(day.ingress.time), zone).hour < 12 ? day.ingress.sign : day.sign
}

const toHairDay =
  (zone: CalendarZone) =>
  (day: MoonDay): HairDay => ({ date: day.date, sign: signAtNoon(day, zone), waxing: day.elongation < 180 })

export interface HairDays {
  /** Leo and Virgo days, in date order. */
  waxing: HairDay[]
  waning: HairDay[]
  /** Cancer and Pisces days, in date order. */
  avoid: HairDay[]
}

export function hairDays(days: readonly MoonDay[], zone: CalendarZone = TIME_ZONE): HairDays {
  const all = days.map(toHairDay(zone))
  const good = all.filter((d) => HAIR_GOOD_SIGNS.includes(d.sign))
  return {
    waxing: good.filter((d) => d.waxing),
    waning: good.filter((d) => !d.waxing),
    avoid: all.filter((d) => HAIR_AVOID_SIGNS.includes(d.sign)),
  }
}

/** The next `count` favoured days from a day key on (that day included). */
export function nextHairDays(days: readonly MoonDay[], fromKey: string, count: number, zone: CalendarZone = TIME_ZONE): HairDay[] {
  return days
    .map(toHairDay(zone))
    .filter((d) => d.date >= fromKey && HAIR_GOOD_SIGNS.includes(d.sign))
    .slice(0, count)
}

/** Day numbers of one month joined into runs: [5, 6, 7, 21] → [[5, 7], [21, 21]]. */
export function dayRuns(days: readonly HairDay[]): [number, number][] {
  const runs: [number, number][] = []
  for (const d of days) {
    const n = Number(d.date.slice(8))
    const last = runs[runs.length - 1]
    if (last && last[1] === n - 1) last[1] = n
    else runs.push([n, n])
  }
  return runs
}
