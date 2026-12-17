import { appHoroscope } from '@/features/app/horoscope'
import { isAppHoroscopePeriod } from '@/features/app/horoscopePeriod'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { isLocale } from '@/routes/locales'

/** Browser/CDN lifetime per period: short while the text can change during the day. */
const MAX_AGE = { day: 300, tomorrow: 300, week: 300, month: 900, year: 3600 } as const

/**
 * GET /api/app/v1/horoscope/<lang>/<sign>?period=day|tomorrow|week|month|year[&year=YYYY]
 * → the public horoscope of a sun sign (src/features/app/horoscope.ts). Public, no session.
 * `sign` is the English key (aries … pisces). Unknown language or sign → 404.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/horoscope/[lang]/[sign]'>) {
  const { lang, sign } = await ctx.params
  if (!isLocale(lang)) return Response.json({ error: 'unknown_language' }, { status: 404 })
  if (!(WESTERN_SIGNS as readonly string[]).includes(sign)) return Response.json({ error: 'unknown_sign' }, { status: 404 })
  const params = new URL(request.url).searchParams
  const period = params.get('period') ?? 'day'
  if (!isAppHoroscopePeriod(period)) return Response.json({ error: 'invalid_input', field: 'period' }, { status: 400 })
  const rawYear = params.get('year')
  if (rawYear !== null && (period !== 'year' || !/^\d{4}$/.test(rawYear))) return Response.json({ error: 'invalid_input', field: 'year' }, { status: 400 })
  const horoscope = await appHoroscope(lang, sign as WesternSign, period, rawYear === null ? null : Number(rawYear))
  if (!horoscope) return Response.json({ error: 'not_available' }, { status: 404 })
  return Response.json(horoscope, { headers: { 'Cache-Control': `public, max-age=${MAX_AGE[period]}`, 'X-Robots-Tag': 'noindex' } })
}
