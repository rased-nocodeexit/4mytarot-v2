/**
 * GET /api/app/v1/moon/<lang>?year=&month=: one month of the website's moon calendar
 * (/de/mondkalender/<month>-<year>/): every day's phase, illumination, sign, sign change and
 * void-of-course Moon, the four main phases with their journaling question, plus the planets
 * retrograde during the month (the retrograde page's data). All values are computed
 * (src/features/calendar/astro.ts, astronomy-engine), times are ISO instants (UTC); the
 * website shows them in Zurich time, on the Turkish pages in Istanbul time (`timeZone`).
 *
 * Pure: the caller passes the computed month and the year's retrograde periods.
 */
import { calendarCopy, monthName } from '@/features/calendar/copy'
import { zoneMidnight, type MoonMonth, type PhaseKey, type PlanetKey, type QuarterKey, type RetroPeriod, type SignKey } from '@/features/calendar/astro'
import { TIME_ZONE, zoneOf, type CalendarZone } from '@/features/calendar/zone'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import { CALENDAR_YEAR_MAX, CALENDAR_YEAR_MIN } from '@/routes/calendar'
import type { Locale } from '@/routes/locales'

export interface AppMoonDay {
  date: string
  phase: PhaseKey
  phaseName: string
  /** Lit share of the disc at 12:00 local time, whole percent. */
  illumination: number
  /** Moon–Sun elongation in degrees at 12:00 local time (0 new, 180 full): draws the disc. */
  elongation: number
  /** Sign at 00:00 local time. */
  sign: SignKey
  signName: string
  /** Exact main phase on this day. */
  quarter: { phase: QuarterKey; time: string } | null
  /** The Moon enters a new sign on this day. */
  ingress: { sign: SignKey; signName: string; time: string } | null
  /** A void-of-course period starting this day; it ends with the next ingress (maybe a later day). */
  void: { start: string; end: string } | null
}

export interface AppMoonMonth {
  lang: Locale
  year: number
  month: number
  monthName: string
  timeZone: CalendarZone
  timeNote: string
  days: AppMoonDay[]
  /** The main phases of the month: "Vollmond im Krebs", exact time, reflection question. */
  mainPhases: { phase: QuarterKey; time: string; sign: SignKey; title: string; text: string; question: string }[]
  voids: { start: string; end: string; sign: SignKey }[]
  retrogrades: {
    planet: PlanetKey
    planetName: string
    note: string
    start: { time: string; sign: SignKey; degree: number }
    end: { time: string; sign: SignKey; degree: number }
  }[]
  labels: { phase: string; sign: string; illumination: string; enters: string; voidFrom: string; voidTitle: string; voidText: string; question: string; retrograde: string; direct: string }
  /** The eight phases' names and texts (glossary). */
  phases: Record<PhaseKey, { name: string; text: string; question: string }>
  range: { min: string; max: string }
}

export const MOON_RANGE = { min: `${CALENDAR_YEAR_MIN}-01`, max: `${CALENDAR_YEAR_MAX}-12` } as const

/** Year and month of the query, or null when outside the calendar's years (2024–2035). */
export function parseMoonMonth(year: string | null, month: string | null, current: { year: number; month: number }): { year: number; month: number } | null {
  if (year === null && month === null) return current
  if (!year || !month || !/^\d{4}$/.test(year) || !/^(0?[1-9]|1[0-2])$/.test(month)) return null
  const y = Number(year)
  if (y < CALENDAR_YEAR_MIN || y > CALENDAR_YEAR_MAX) return null
  return { year: y, month: Number(month) }
}

/** Retrograde periods that overlap the local month. */
export function retrogradesInMonth(periods: Record<PlanetKey, RetroPeriod[]>, year: number, month: number, zone: CalendarZone = TIME_ZONE): RetroPeriod[] {
  const from = zoneMidnight(year, month, 1, zone)
  const to = month === 12 ? zoneMidnight(year + 1, 1, 1, zone) : zoneMidnight(year, month + 1, 1, zone)
  return Object.values(periods)
    .flat()
    .filter((p) => new Date(p.start.time) < to && new Date(p.end.time) >= from)
    .sort((a, b) => a.start.time.localeCompare(b.start.time))
}

export function buildAppMoon(lang: Locale, data: MoonMonth, retro: Record<PlanetKey, RetroPeriod[]>): AppMoonMonth {
  const copy = calendarCopy(lang)
  const c = copy.moon
  const signName = (s: SignKey) => WESTERN_SIGN_NAMES[lang][s]
  return {
    lang,
    year: data.year,
    month: data.month,
    monthName: monthName(lang, data.month),
    timeZone: zoneOf(lang),
    timeNote: copy.timeNote,
    days: data.days.map((d) => ({
      date: d.date,
      phase: d.phase,
      phaseName: c.phases[d.phase].name,
      illumination: d.illumination,
      elongation: d.elongation,
      sign: d.sign,
      signName: signName(d.sign),
      quarter: d.quarter ? { phase: d.quarter.phase, time: d.quarter.time } : null,
      ingress: d.ingress ? { sign: d.ingress.sign, signName: signName(d.ingress.sign), time: d.ingress.time } : null,
      void: d.voidStart && d.voidEnd ? { start: d.voidStart, end: d.voidEnd } : null,
    })),
    mainPhases: data.quarters.map((q) => ({
      phase: q.phase,
      time: q.time,
      sign: q.sign,
      title: c.phaseInSign(c.phases[q.phase].name, signName(q.sign)),
      text: c.phases[q.phase].text,
      question: `${c.phases[q.phase].question} ${c.signs[q.sign].question}`,
    })),
    voids: data.voids.map((v) => ({ start: v.start, end: v.end, sign: v.sign })),
    retrogrades: retrogradesInMonth(retro, data.year, data.month, zoneOf(lang)).map((p) => ({
      planet: p.planet,
      planetName: copy.retro.planets[p.planet].name,
      note: copy.retro.planets[p.planet].note,
      start: { time: p.start.time, sign: p.start.sign, degree: p.start.degree },
      end: { time: p.end.time, sign: p.end.sign, degree: p.end.degree },
    })),
    labels: {
      phase: c.phase,
      sign: c.sign,
      illumination: c.illumination,
      enters: c.enters,
      voidFrom: c.voidFrom,
      voidTitle: c.voidTitle,
      voidText: c.voidText,
      question: c.question,
      retrograde: copy.retro.stationRetrograde,
      direct: copy.retro.stationDirect,
    },
    phases: c.phases,
    range: MOON_RANGE,
  }
}
