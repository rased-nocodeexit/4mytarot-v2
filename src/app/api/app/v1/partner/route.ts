import { appPartnerData, type AppPartnerResponse } from '@/features/app/partner'
import { requireAppUser } from '@/features/app/bearer'
import { appTranslator } from '@/features/app/translate'
import { getPartnerPortalData } from '@/features/affiliate/server'
import { isLocale } from '@/routes/locales'
import { SITE_URL } from '@/seo/site'
import { errorResponse } from '@/server/auth/guards'
import { noStore } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/**
 * GET /api/app/v1/partner?lang=de (bearer) → AppPartnerResponse (src/features/app/partner.ts):
 * { isPartner: false } for members without the partner role (the app shows the programme and
 * the application), else the partner area: profile (payout masked), gate, stats, monthly
 * commission, referrals, commissions, credit notes (PDF path for the bearer), share kit.
 * Same data and rules as the website's portal (GET /api/partners/portal), never cached.
 */
export async function GET(request: Request) {
  try {
    const user = await requireAppUser(request)
    const lang = new URL(request.url).searchParams.get('lang') ?? 'de'
    if (!isLocale(lang)) return Response.json({ error: 'invalid_input' }, { status: 400, headers: noStore })
    if (!(await rateLimit(`app-partner:${user._id.toHexString()}`, 120, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    if (!user.roles.includes('partner')) return Response.json({ isPartner: false } satisfies AppPartnerResponse, { headers: noStore })
    const [data, t] = await Promise.all([getPartnerPortalData(user._id), appTranslator(lang)])
    return Response.json(appPartnerData(data, { lang, t, siteUrl: SITE_URL }) satisfies AppPartnerResponse, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
