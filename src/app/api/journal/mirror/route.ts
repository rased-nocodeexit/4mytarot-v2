import { getMirror } from '@/features/journal/server'
import { MONTH_RE } from '@/features/journal/stats'
import { monthKey } from '@/features/personal/period'
import { isLocale } from '@/routes/locales'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { getEntitlements } from '@/server/entitlements'
import { noStore } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/**
 * GET ?month=YYYY-MM&lang= → MirrorDto. Free members get the current month's top card and
 * suit; other months are premium (403 SUBSCRIPTION_REQUIRED).
 */
export async function GET(request: Request) {
  try {
    const user = await requireUser()
    const params = new URL(request.url).searchParams
    const lang = params.get('lang') ?? ''
    const month = params.get('month') ?? monthKey(new Date())
    if (!isLocale(lang) || !MONTH_RE.test(month)) return Response.json({ error: 'invalid_input' }, { status: 400, headers: noStore })
    if (!(await rateLimit(`mirror:${user._id.toHexString()}`, 120, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const { premium } = await getEntitlements(user._id)
    if (!premium && month !== monthKey(new Date())) {
      return Response.json({ error: 'subscription_required', code: 'SUBSCRIPTION_REQUIRED' }, { status: 403, headers: noStore })
    }
    return Response.json(await getMirror(user._id, lang, { premium, month }), { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
