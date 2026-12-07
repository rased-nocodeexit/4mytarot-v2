import { cookies } from 'next/headers'
import { z } from 'zod'
import { LAST_CHECKOUT_COOKIE, billingErrorResponse } from '@/features/billing/http'
import { billingDeps } from '@/features/billing/stripe'
import { checkSubscription } from '@/features/billing/subscription'
import { verifyCheckout, verifyCheckoutFallback, type VerifyResult } from '@/features/billing/verify'
import { requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/
const Body = z.object({ sessionId: z.string().max(260).nullish() })

/**
 * POST /api/checkout/verify { sessionId? } → { success, mode?, planType? }
 * The success page's verification (v1 CheckoutSuccess): the session from the URL, else
 * the one remembered at checkout, else check-subscription, else verify-checkout-fallback.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    if (!(await rateLimit(`verify:${user._id.toHexString()}`, 20, 600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const body = Body.parse(await readJson(request).catch(() => ({})))
    const jar = await cookies()
    const remembered = jar.get(LAST_CHECKOUT_COOKIE)?.value
    const candidate = body.sessionId || (remembered ? decodeURIComponent(remembered) : null)
    const sessionId = candidate && SESSION_ID.test(candidate) ? candidate : null
    const deps = await billingDeps()

    let result: VerifyResult
    if (sessionId) {
      try {
        result = await verifyCheckout(deps, user, sessionId)
      } catch (error) {
        console.error('[VERIFY-CHECKOUT]', String(error))
        result = { success: false }
      }
      if (result.forbidden) return Response.json({ success: false, message: result.message }, { status: 403, headers: noStore })
      if (result.success) {
        await checkSubscription(deps, user).catch((error) => console.warn('[VERIFY-CHECKOUT] refresh failed', String(error)))
        jar.delete(LAST_CHECKOUT_COOKIE)
      }
      return Response.json(result, { headers: noStore })
    }

    // No session id at all: what does the account already have?
    const status = await checkSubscription(deps, user)
    if (status.hasSubscription || status.unusedPurchases.length > 0) {
      return Response.json(
        {
          success: true,
          mode: status.accessSource === 'purchase' || !status.hasSubscription ? 'payment' : 'subscription',
          planType: status.subscriptionTier || status.unusedPurchases[0]?.type || 'single',
        },
        { headers: noStore },
      )
    }
    try {
      result = await verifyCheckoutFallback(deps, user)
    } catch (error) {
      console.error('[VERIFY-CHECKOUT-FALLBACK]', String(error))
      result = { success: false }
    }
    return Response.json(result, { headers: noStore })
  } catch (error) {
    return billingErrorResponse(error)
  }
}
