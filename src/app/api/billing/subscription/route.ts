import { billingErrorResponse } from '@/features/billing/http'
import { billingDeps } from '@/features/billing/stripe'
import { checkSubscription } from '@/features/billing/subscription'
import { requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/**
 * POST /api/billing/subscription → v1 check-subscription result
 * { hasSubscription, subscriptionTier, subscriptionEnd, subscriptionStatus, cancelAtPeriodEnd, accessSource, unusedPurchases }.
 * Syncs the user's Stripe subscription into MongoDB (call after checkout or from the profile).
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    if (!(await rateLimit(`subsync:${user._id.toHexString()}`, 30, 600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    return Response.json(await checkSubscription(await billingDeps(), user), { headers: noStore })
  } catch (error) {
    return billingErrorResponse(error)
  }
}
