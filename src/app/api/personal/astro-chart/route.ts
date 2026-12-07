import { z } from 'zod'
import { localeSchema, personalError } from '@/features/personal/http'
import { AiError, astroDocToAnalysis, findAstroChart, getOrGenerateAstroChart } from '@/features/personal/server'
import { isWesternSign } from '@/features/personal/signs'
import { WESTERN_SIGNS } from '@/routes/astro'
import { isLocale } from '@/routes/locales'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { getEntitlements } from '@/server/entitlements'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

/**
 * Astro chart analysis (v1 generate-astro-chart + table astro_chart_analyses), contract in
 * src/features/astro/profile/api.ts.
 *   GET  ?sun=&moon=&rising=&lang=  → { analysis | null }  (cached for exactly these signs)
 *   POST { sunSign, moonSign, risingSign ('' = none), language } → AstroChartAnalysis (premium)
 */
export async function GET(request: Request) {
  try {
    const user = await requireUser()
    const url = new URL(request.url)
    const sun = url.searchParams.get('sun') ?? ''
    const moon = url.searchParams.get('moon') ?? ''
    const rising = url.searchParams.get('rising') ?? ''
    const lang = url.searchParams.get('lang') ?? ''
    if (!isWesternSign(sun) || !isWesternSign(moon) || !isLocale(lang) || (rising && !isWesternSign(rising))) {
      return Response.json({ analysis: null }, { headers: noStore })
    }
    const doc = await findAstroChart(user._id, { sunSign: sun, moonSign: moon, risingSign: rising && isWesternSign(rising) ? rising : null, lang })
    return Response.json({ analysis: doc ? astroDocToAnalysis(doc, true) : null }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}

const Body = z.object({
  sunSign: z.string().max(20),
  moonSign: z.string().max(20),
  risingSign: z.string().max(20).optional().default(''),
  language: localeSchema.optional(),
})

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = Body.parse(await readJson(request))
    if (!(await getEntitlements(user._id)).premium) {
      return Response.json({ error: 'SUBSCRIPTION_REQUIRED', code: 'NOT_PREMIUM' }, { status: 403, headers: noStore })
    }
    // v1: sun and moon are required; every given sign must be a real sign key.
    if (!isWesternSign(body.sunSign) || !isWesternSign(body.moonSign) || (body.risingSign && !(WESTERN_SIGNS as readonly string[]).includes(body.risingSign))) {
      return Response.json({ error: 'Sun and moon sign are required', code: 'MISSING_SIGNS' }, { status: 400, headers: noStore })
    }
    const analysis = await getOrGenerateAstroChart(user._id, {
      sunSign: body.sunSign,
      moonSign: body.moonSign,
      risingSign: body.risingSign && isWesternSign(body.risingSign) ? body.risingSign : null,
      lang: body.language ?? user.preferredLanguage,
    })
    return Response.json(analysis, { headers: noStore })
  } catch (error) {
    if (error instanceof AiError) {
      return Response.json({ error: error.message, code: 'AI_ERROR', aiCode: error.code }, { status: error.status, headers: noStore })
    }
    return personalError(error)
  }
}
