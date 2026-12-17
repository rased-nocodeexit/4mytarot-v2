import 'server-only'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { Purchase, Subscription } from '@/db/schemas/commerce'
import type { User } from '@/db/schemas/users'
import { maskEmail } from '@/features/affiliate/calc'
import { subscriptionSource } from '@/features/billing/sources'
import { deleteRevenueCatCustomer } from '@/features/billing/revenuecatCustomer'
import { stripeClient } from '@/features/billing/stripe'
import { revokeAppleTokens } from '@/server/auth/appleTokens'
import { classifyProduct } from '@/server/entitlements'

/**
 * v1 usePaymentHistory.getProductNameKey: the product's translation key. v1 only saw the
 * amount (purchases_safe view); v2 knows the Stripe product, so the tier wins and the
 * amount buckets are the fallback for unknown products.
 */
export function productNameKey(p: Pick<Purchase, 'stripeProductId' | 'price'>): string {
  const tier = classifyProduct(p.stripeProductId)
  if (tier === 'trial') return 'dashboard.trialPlan'
  if (tier === 'monthly') return 'dashboard.monthlyPlan'
  if (tier === 'yearly') return 'dashboard.yearlyPlan'
  if (tier === 'premium' || tier === 'single') return 'pricesPage.premium.name'
  const amount = p.price.amount
  if (amount <= 199) return 'dashboard.trialPlan'
  if (amount <= 450) return 'pricesPage.premium.name'
  if (amount <= 3000) return 'dashboard.monthlyPlan'
  return 'dashboard.yearlyPlan'
}

export async function listPayments(userId: ObjectId) {
  const rows = await (await getDb()).collection<Purchase>('purchases').find({ userId }).sort({ createdAt: -1 }).limit(500).toArray()
  return rows.map((p) => ({
    id: p._id.toHexString(),
    amount: p.price.amount,
    currency: p.price.currency,
    status: p.status,
    created_at: p.createdAt.toISOString(),
    used_at: p.usedAt ? p.usedAt.toISOString() : null,
    productKey: productNameKey(p),
  }))
}

export type PlanTier = 'trial' | 'monthly' | 'yearly'

/**
 * The subscription card state (v1 useSubscription / check-subscription, read from the
 * database the Stripe webhook keeps in sync): the newest subscription of the user.
 */
export async function subscriptionSummary(userId: ObjectId) {
  const db = await getDb()
  const [sub, unused] = await Promise.all([
    db.collection<Subscription>('subscriptions').findOne({ userId }, { sort: { currentPeriodEnd: -1, updatedAt: -1 } }),
    db.collection<Purchase>('purchases').find({ userId, status: 'completed', usedAt: null }).sort({ createdAt: 1 }).toArray(),
  ])
  const unusedPurchases = unused
    .map((p) => ({ id: p._id.toHexString(), type: classifyProduct(p.stripeProductId), createdAt: p.createdAt.toISOString() }))
    .filter((p): p is { id: string; type: 'single' | 'premium'; createdAt: string } => p.type === 'single' || p.type === 'premium')
  if (!sub) return { subscription: null, unusedPurchases }
  const tier = classifyProduct(sub.stripeProductId)
  const subscriptionTier: PlanTier =
    tier === 'trial' || tier === 'monthly' || tier === 'yearly'
      ? tier
      : sub.subscriptionType === 'yearly' || sub.subscriptionType === 'trial'
        ? sub.subscriptionType
        : 'monthly'
  const ended = sub.currentPeriodEnd !== null && sub.currentPeriodEnd.getTime() <= Date.now()
  const status = ['active', 'trialing'].includes(sub.status) && ended ? 'canceled' : sub.status
  return {
    subscription: {
      tier: subscriptionTier,
      status,
      active: ['active', 'trialing'].includes(status),
      currentPeriodEnd: sub.currentPeriodEnd ? sub.currentPeriodEnd.toISOString() : null,
      cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
      // Only 'stripe' shows the Stripe portal button; store subscriptions are managed in the store.
      source: subscriptionSource(sub),
    },
    unusedPurchases,
  }
}

/**
 * Port of v1 supabase/functions/delete-account: cancel active/trialing Stripe
 * subscriptions (best effort, when STRIPE_SECRET_KEY is set), then delete every piece of
 * personal data. Reading-session statistics are kept anonymised (userId → null).
 * Also best effort and never blocking: Sign in with Apple tokens are revoked (appleTokens.ts)
 * and the RevenueCat customer is deleted (revenuecatCustomer.ts, when REVENUECAT_SECRET_API_KEY is set).
 */
export async function deleteAccountData(user: User): Promise<void> {
  const stripe = stripeClient()
  if (stripe) {
    try {
      let customerId = user.stripeCustomerId
      if (!customerId) {
        const customers = await stripe.customers.list({ email: user.email, limit: 1 })
        customerId = customers.data[0]?.id ?? null
      }
      if (customerId) {
        for (const status of ['active', 'trialing'] as const) {
          const subs = await stripe.subscriptions.list({ customer: customerId, status })
          for (const s of subs.data) await stripe.subscriptions.cancel(s.id)
        }
      }
    } catch (error) {
      // v1: continue with the deletion even if Stripe fails.
      console.error('[delete-account] Stripe cancellation failed (continuing)', error)
    }
  }
  // Both never throw (failures are logged).
  await Promise.all([revokeAppleTokens(user._id), deleteRevenueCatCustomer(user._id.toHexString())])
  const db = await getDb()
  const userId = user._id
  await Promise.all([
    db.collection('savedReadings').deleteMany({ userId }),
    db.collection('dailyCardDraws').deleteMany({ userId }),
    db.collection('personalContent').deleteMany({ userId }),
    db.collection('astroCharts').deleteMany({ userId }),
    db.collection('compatibilityAnalyses').deleteMany({ userId }),
    db.collection('purchases').deleteMany({ userId }),
    db.collection('subscriptions').deleteMany({ userId }),
    db.collection('couponRedemptions').deleteMany({ userId }),
    db.collection('authTokens').deleteMany({ userId }),
    // The apps' phones (push tokens); app sessions go with all sessions below.
    db.collection('pushDevices').deleteMany({ userId }),
    db.collection('readingSessions').updateMany({ userId }, { $set: { userId: null } }),
    // Mail log rows carry the address; they only served delivery checks and limits.
    db.collection('emailLogs').deleteMany({ $or: [{ userId }, { recipient: user.email }] }),
    // Partner bookkeeping stays (paid commissions), but without the customer's address.
    db.collection('partnerReferrals').updateMany({ customerUserId: userId }, { $set: { customerEmail: maskEmail(user.email) } }),
    db.collection('commissions').updateMany({ customerEmail: user.email }, { $set: { customerEmail: maskEmail(user.email) } }),
  ])
  await db.collection('sessions').deleteMany({ userId })
  await db.collection<User>('users').deleteOne({ _id: userId })
}
