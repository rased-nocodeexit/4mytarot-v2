import { appHoroscope } from '@/features/app/horoscope'
import { parseHoroscopeQuery } from '@/features/app/horoscopePeriod'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { isLocale } from '@/routes/locales'

/** Browser/CDN lifetime per period: short while the text can change during the day. */
const MAX_AGE = { day: 300, tomorrow: 300, week: 300, month: 900, year: 3600 } as const

/**
 * GET /api/app/v1/horoscope/<lang>/<sign>?period=day|tomorrow|week|month|year[&year=YYYY][&area=love|career|finance|health]
 * → the public horoscope of a sun sign (src/features/app/horoscope.ts). Public, no session.
 * `sign` is the English key (aries … pisces); `area` (with period=day only) gives the sign's
 * life-area horoscope. Unknown language or sign → 404.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/horoscope/[lang]/[sign]'>) {
  const { lang, sign } = await ctx.params
  if (!isLocale(lang)) return Response.json({ error: 'unknown_language' }, { status: 404 })
  if (!(WESTERN_SIGNS as readonly string[]).includes(sign)) return Response.json({ error: 'unknown_sign' }, { status: 404 })
  const query = parseHoroscopeQuery(new URL(request.url).searchParams)
  if ('error' in query) return Response.json({ error: 'invalid_input', field: query.error }, { status: 400 })
  const horoscope = await appHoroscope(lang, sign as WesternSign, query.period, query.year, query.area)
  if (!horoscope) return Response.json({ error: 'not_available' }, { status: 404 })
  return Response.json(horoscope, { headers: { 'Cache-Control': `public, max-age=${MAX_AGE[query.period]}`, 'X-Robots-Tag': 'noindex' } })
}
