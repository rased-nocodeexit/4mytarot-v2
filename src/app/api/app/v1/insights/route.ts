import { getInsights } from '@/features/app/insightsServer'
import { MONTH_RE } from '@/features/journal/stats'
import { monthKey } from '@/features/personal/period'
import { hasBearer } from '@/server/auth/bearer'
import { HttpError, errorResponse, requireUser } from '@/server/auth/guards'
import { isLocale } from '@/routes/locales'
import { noStore } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/**
 * GET /api/app/v1/insights?month=YYYY-MM[&lang=de] (bearer) → the member's insights for the
 * month (src/features/app/insights.ts): free for every signed-in member. Without `month` the
 * current Zurich month; `lang` adds card names.
 */
export async function GET(request: Request) {
  try {
    if (!hasBearer(request.headers)) throw new HttpError(401, 'unauthorized')
    const user = await requireUser()
    const params = new URL(request.url).searchParams
    const month = params.get('month') ?? monthKey(new Date())
    const lang = params.get('lang')
    if (!MONTH_RE.test(month) || (lang !== null && !isLocale(lang))) return Response.json({ error: 'invalid_input' }, { status: 400, headers: noStore })
    if (!(await rateLimit(`app-insights:${user._id.toHexString()}`, 120, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    return Response.json(await getInsights(user._id, { month, lang: lang !== null && isLocale(lang) ? lang : null }), { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
