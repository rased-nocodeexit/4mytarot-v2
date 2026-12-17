import { z } from 'zod'
import { OBREF_COOKIE, OPPREF_COOKIE } from '@/features/ads/openai/shared'
import { createCheckout } from '@/features/billing/checkout'
import { LAST_CHECKOUT_COOKIE, billingErrorResponse, requestOrigin } from '@/features/billing/http'
import { billingDeps } from '@/features/billing/stripe'
import { LOCALES } from '@/routes/locales'
import { href } from '@/routes/registry'
import { hasBearer } from '@/server/auth/bearer'
import { requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

const Body = z.object({
  product: z.enum(['trial', 'monthly', 'yearly', 'single']),
  locale: z.enum(LOCALES),
  coupon: z.string().trim().max(40).nullish(),
  cancelPath: z.string().max(300).nullish(),
  ads: z.object({ consent: z.boolean(), oppref: z.string().max(600).optional(), obref: z.string().max(600).optional() }).nullish(),
})

function cookieValue(request: Request, name: string): string | null {
  const hit = (request.headers.get('cookie') ?? '').split(/;\s*/).find((c) => c.startsWith(`${name}=`))
  if (!hit) return null
  try {
    return decodeURIComponent(hit.slice(name.length + 1))
  } catch {
    return null
  }
}

/** POST /api/checkout (CheckoutInput) → { url } of a Stripe Checkout session (v1 create-checkout). */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    // The mobile apps sell through the App Store / Google Play (RevenueCat, docs/app/API.md);
    // store rules forbid sending app users to a web checkout, and this route sets a web cookie.
    if (hasBearer(request.headers)) return Response.json({ error: 'in_app_purchase_only' }, { status: 403, headers: noStore })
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
      // The pixel's first-party cookies ride along with this same-origin request; they are used
      // only when the visitor has marketing consent (the banner choice lives in localStorage).
      ads: body.ads?.consent
        ? {
            consent: true,
            oppref: body.ads.oppref ?? cookieValue(request, OPPREF_COOKIE),
            obref: body.ads.obref ?? cookieValue(request, OBREF_COOKIE),
          }
        : null,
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
