/**
 * GET /api/app/v1/astro/ascendant: the website's ascendant calculator (src/features/ascendant:
 * computeChart over @core/utils/ascendantCalculator and moonCalculator) for a birth moment and
 * place the app already resolved to coordinates. The website geocodes the place name in the
 * browser (OpenStreetMap Nominatim, @core/utils/ascendantCalculator geocodePlace) and lets the
 * visitor pick the time zone; the server has no place list, so the app does the same on the
 * phone and sends latitude, longitude and the IANA zone. Pure module.
 */
import { z } from 'zod'
import { chineseYearOfDate } from '@core/data/chineseNewYear'
import { ASCENDANT_COPY } from '@/features/ascendant/copy'
import { computeChart, formatOffset, isValidTimeZone, parseDate, parseTime, type AscendantSign, type ChartResult } from '@/features/ascendant/logic'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import { LOCALES, type Locale } from '@/routes/locales'

const coordinate = (min: number, max: number) => z.coerce.number().finite().min(min).max(max)

export const AscendantQuery = z.object({
  /** Birth date, YYYY-MM-DD (1800–2200, a real calendar day). */
  date: z.string().refine((v) => parseDate(v) !== null, 'invalid date'),
  /** Local wall-clock time at the birth place, HH:MM (24 h). */
  time: z.string().refine((v) => parseTime(v) !== null, 'invalid time'),
  /** IANA zone of the birth place, e.g. Europe/Berlin (historical summer time applies). */
  tz: z.string().max(64).refine(isValidTimeZone, 'unknown time zone'),
  lat: coordinate(-90, 90),
  lon: coordinate(-180, 180),
  /** Optional: names and the website's interpretation text in this language. */
  lang: z.enum(LOCALES).optional(),
})
export type AscendantQuery = z.infer<typeof AscendantQuery>

interface SignOut {
  sign: AscendantSign
  name?: string
}

export interface AppAscendant {
  ascendant: SignOut & { degree: number; text?: string }
  sun: SignOut | null
  moon: (SignOut & { nearBoundary: boolean; note?: string }) | null
  /** The Chinese animal of the birth date (its New Year counted), 1930–2031 only. */
  chinese: { sign: string; year: number } | null
  /** Birth moment in Universal Time and the zone offset that applied then. */
  utc: ChartResult['utc'] & { offset: string }
  /** The chosen zone is more than 3 h away from the place's solar time: ask the user to check it. */
  zoneMismatch: boolean
  zoneMismatchNote?: string
}

/** The chart for a validated query, or null when it cannot be computed (e.g. near the poles). */
export function appAscendant(q: AscendantQuery): AppAscendant | null {
  const chart = computeChart({ date: q.date, time: q.time, timeZone: q.tz, latitude: q.lat, longitude: q.lon })
  if (!chart) return null
  const lang: Locale | undefined = q.lang
  const copy = lang ? ASCENDANT_COPY[lang] : null
  const named = (sign: AscendantSign): SignOut => (lang ? { sign, name: WESTERN_SIGN_NAMES[lang][sign] } : { sign })
  const chinese = chineseYearOfDate(q.date)
  return {
    ascendant: { ...named(chart.ascendant.sign), degree: chart.ascendant.degree, ...(copy ? { text: copy.signs.items[chart.ascendant.sign] } : {}) },
    sun: chart.sun ? named(chart.sun) : null,
    moon: chart.moon
      ? { ...named(chart.moon.sign), nearBoundary: chart.moon.nearBoundary, ...(copy && chart.moon.nearBoundary ? { note: copy.result.moonBoundary } : {}) }
      : null,
    chinese: chinese ? { sign: chinese.sign, year: chinese.year } : null,
    utc: { ...chart.utc, offset: formatOffset(chart.utc.offsetMinutes) },
    zoneMismatch: chart.zoneMismatch,
    ...(copy && chart.zoneMismatch ? { zoneMismatchNote: copy.result.zoneMismatch } : {}),
  }
}
