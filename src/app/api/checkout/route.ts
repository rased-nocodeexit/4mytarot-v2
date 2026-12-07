import { z } from 'zod'
import { createCheckout } from '@/features/billing/checkout'
import { LAST_CHECKOUT_COOKIE, billingErrorResponse, requestOrigin } from '@/features/billing/http'
import { billingDeps } from '@/features/billing/stripe'
import { LOCALES } from '@/routes/locales'
import { href } from '@/routes/registry'
import { requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

const Body = z.object({
  product: z.enum(['trial', 'monthly', 'yearly', 'single']),
  locale: z.enum(LOCALES),
  coupon: z.string().trim().max(40).nullish(),
  cancelPath: z.string().max(300).nullish(),
})

/** POST /api/checkout (CheckoutInput) → { url } of a Stripe Checkout session (v1 create-checkout). */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = Body.parse(await readJson(request))
    if (!(await rateLimit(`checkout:${user._id.toHexString()}`, 10, 600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const { url, sessionId } = await createCheckout(await billingDeps(), user, {
      product: body.product,
      locale: body.locale,
      coupon: body.coupon ?? null,
      cancelPath: body.cancelPath ?? null,
      origin: requestOrigin(request),
      successPath: href(body.locale, { key: 'checkoutSuccess' }),
      pricesPath: href(body.locale, { key: 'prices' }),
    })
    const response = Response.json({ url, sessionId }, { headers: noStore })
    // Fallback when the redirect loses ?session_id= (Safari, content blockers).
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
    response.headers.append('Set-Cookie', `${LAST_CHECKOUT_COOKIE}=${encodeURIComponent(sessionId)}; Path=/; Max-Age=86400; HttpOnly; SameSite=Lax${secure}`)
    return response
  } catch (error) {
    return billingErrorResponse(error)
  }
}
