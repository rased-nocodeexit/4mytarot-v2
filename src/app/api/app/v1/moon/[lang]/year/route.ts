import { cacheLife, cacheTag } from 'next/cache'
import { unknownLanguage } from '@/features/app/http'
import { buildAppMoonYear, type AppMoonYear } from '@/features/app/moonYear'
import { zoneDayKey } from '@/features/calendar/astro'
import { calendarNow, getFullMoonOutlook, getMoonYear, getRetrogrades } from '@/features/calendar/server'
import { zoneOf } from '@/features/calendar/zone'
import { CALENDAR_YEAR_MAX, CALENDAR_YEAR_MIN } from '@/routes/calendar'
import { isLocale, type Locale } from '@/routes/locales'

async function cachedMoonYear(lang: Locale, year: number, today: string): Promise<AppMoonYear> {
  'use cache'
  cacheLife('days')
  cacheTag('app-moon')
  const [data, outlook, retro] = await Promise.all([getMoonYear(year, zoneOf(lang)), getFullMoonOutlook(today, zoneOf(lang)), getRetrogrades(year)])
  return buildAppMoonYear(lang, year, data, outlook, retro)
}

/**
 * GET /api/app/v1/moon/<lang>/year[?year=YYYY] → next twelve full moons (from today), the year's
 * full/new moons and eclipses and its retrograde periods (src/features/app/moonYear.ts).
 * Years 2024–2035 like the website; default the current year. Public.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/moon/[lang]/year'>) {
  const { lang } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  const now = await calendarNow(zoneOf(lang))
  const raw = new URL(request.url).searchParams.get('year')
  const year = raw === null ? now.year : /^\d{4}$/.test(raw) ? Number(raw) : NaN
  if (!(year >= CALENDAR_YEAR_MIN && year <= CALENDAR_YEAR_MAX)) {
    return Response.json({ error: 'invalid_input', range: { min: CALENDAR_YEAR_MIN, max: CALENDAR_YEAR_MAX } }, { status: 400 })
  }
  const body = await cachedMoonYear(lang, year, zoneDayKey(new Date(now.iso), zoneOf(lang)))
  return Response.json(body, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600', 'X-Robots-Tag': 'noindex' } })
}
