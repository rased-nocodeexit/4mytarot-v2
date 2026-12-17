import 'server-only'
import { getDb } from '@/db/client'
import type { Subscription } from '@/db/schemas/commerce'
import type { User } from '@/db/schemas/users'
import { rateLimit } from '@/server/rateLimit'
import { NOT_STRIPE_ID } from './sources'
import { billingDeps } from './stripe'
import { checkSubscription } from './subscription'

/**
 * v1 re-read Stripe on every page load (useSubscription → check-subscription). v2 trusts the
 * webhook-fed mirror, so a missed renewal webhook would cut a paying subscriber off until the
 * nightly reconciler. This closes that gap: when the mirror says "active/trialing" but the
 * period has run out, the subscription is synced from Stripe right away (at most every
 * 10 minutes per user). Returns true when a sync ran, so the caller re-reads entitlements.
 */
export async function refreshLapsedSubscription(user: Pick<User, '_id' | 'email' | 'stripeCustomerId'>): Promise<boolean> {
  const db = await getDb()
  const lapsed = await db.collection<Subscription>('subscriptions').findOne({
    userId: user._id,
    status: { $in: ['active', 'trialing'] },
    currentPeriodEnd: { $lte: new Date() },
    // Admin grants and app-store rows (RevenueCat) are not in Stripe.
    stripeSubscriptionId: { $not: NOT_STRIPE_ID },
  })
  if (!lapsed) return false
  if (!(await rateLimit(`subsync:${user._id.toHexString()}`, 1, 600))) return false
  try {
    await checkSubscription(await billingDeps(), user)
    return true
  } catch (error) {
    console.error('[SUBSCRIPTION-REFRESH]', String(error))
    return false
  }
}
