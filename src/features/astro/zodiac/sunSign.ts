/**
 * Sun sign of a birth date, light enough for the browser (no astronomy-engine).
 *
 * The Sun's apparent longitude after Meeus, Astronomical Algorithms, ch. 25 (low accuracy: about
 * 0.01°, or a quarter of an hour in time). That is enough to say on which day the Sun changed sign
 * and at about which hour; sunSign.test.ts compares it with astronomy-engine for 1920–2035.
 */
import { ZODIAC_ORDER, type ZodiacKey } from '@core/lib/astroDay'
import type { CalendarZone } from '@/features/calendar/zone'

const HOUR = 3_600_000
const RAD = Math.PI / 180

export function sunLongitude(ms: number): number {
  const T = (ms / 86_400_000 + 2440587.5 - 2451545) / 36525
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * RAD
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M)
  const lon = L0 + C - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * RAD)
  return ((lon % 360) + 360) % 360
}

const signIndex = (ms: number) => Math.floor(sunLongitude(ms) / 30) % 12

/** Sun sign at one moment, e.g. a birth time in UTC. */
export const sunSignAt = (ms: number): ZodiacKey => ZODIAC_ORDER[signIndex(ms)]

/** Offset of `zone` from UTC at an instant, including the summer time rules of that year. */
function zoneOffset(ms: number, zone: CalendarZone): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(ms))
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute')) - Math.floor(ms / 60_000) * 60_000
}

function localMidnight(year: number, month: number, day: number, zone: CalendarZone): number {
  const wall = Date.UTC(year, month - 1, day)
  const first = wall - zoneOffset(wall, zone)
  return wall - zoneOffset(first, zone)
}

export interface SunSign {
  /** The sign of the day; on a day with a change, the sign at its start. */
  sign: ZodiacKey
  /** Set when the Sun changed sign during that day: the new sign and the local hour, rounded. */
  change?: { sign: ZodiacKey; hour: number }
}

export function sunSignOn(year: number, month: number, day: number, zone: CalendarZone): SunSign {
  const start = localMidnight(year, month, day, zone)
  const end = localMidnight(year, month, day + 1, zone)
  const a = signIndex(start)
  const b = signIndex(end)
  if (a === b) return { sign: ZODIAC_ORDER[a] }
  let lo = start
  let hi = end
  while (hi - lo > 60_000) {
    const mid = (lo + hi) / 2
    if (signIndex(mid) === a) lo = mid
    else hi = mid
  }
  return { sign: ZODIAC_ORDER[a], change: { sign: ZODIAC_ORDER[b], hour: Math.round((hi - start) / HOUR) } }
}
