import { cacheLife, cacheTag } from 'next/cache'
import { unknownLanguage } from '@/features/app/http'
import { MOON_RANGE, buildAppMoon, parseMoonMonth, type AppMoonMonth } from '@/features/app/moon'
import { calendarNow, getMoonMonth, getRetrogrades } from '@/features/calendar/server'
import { zoneOf } from '@/features/calendar/zone'
import { isLocale, type Locale } from '@/routes/locales'

/** A computed month never changes (the cached sky is kept for good); only copy changes with a deploy. */
async function cachedMoon(lang: Locale, year: number, month: number): Promise<AppMoonMonth> {
  'use cache'
  cacheLife('days')
  cacheTag('app-moon')
  const [data, retro] = await Promise.all([getMoonMonth(year, month, zoneOf(lang)), getRetrogrades(year)])
  return buildAppMoon(lang, data, retro)
}

/**
 * GET /api/app/v1/moon/<lang>[?year=YYYY&month=M] → one month of the moon calendar
 * (src/features/app/moon.ts); without year and month the current month. Public.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/moon/[lang]'>) {
  const { lang } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  const params = new URL(request.url).searchParams
  const now = await calendarNow(zoneOf(lang))
  const target = parseMoonMonth(params.get('year'), params.get('month'), now)
  if (!target) return Response.json({ error: 'invalid_input', range: MOON_RANGE }, { status: 400 })
  const body = await cachedMoon(lang, target.year, target.month)
  return Response.json(body, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400', 'X-Robots-Tag': 'noindex' } })
}
