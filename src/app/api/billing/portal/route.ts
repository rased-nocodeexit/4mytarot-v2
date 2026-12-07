import { z } from 'zod'
import { billingErrorResponse, requestOrigin } from '@/features/billing/http'
import { createPortalSession } from '@/features/billing/server'
import { LOCALES } from '@/routes/locales'
import { requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

const Body = z.object({ locale: z.enum(LOCALES).default('de') })

/** POST /api/billing/portal { locale } → { url } of the Stripe customer portal (v1 customer-portal). */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const { locale } = Body.parse(await readJson(request).catch(() => ({})))
    if (!(await rateLimit(`portal:${user._id.toHexString()}`, 10, 600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const url = await createPortalSession(user, locale, requestOrigin(request))
    return Response.json({ url }, { headers: noStore })
  } catch (error) {
    return billingErrorResponse(error)
  }
}
