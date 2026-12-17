import 'server-only'
import { ObjectId } from 'mongodb'
import type { Purchase, Subscription } from '@/db/schemas/commerce'
import type { User } from '@/db/schemas/users'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { classifyProduct, getEntitlements, type EntitlementState } from '@/server/entitlements'
import { STRIPE_PLANS } from './catalog'
import { convertTrialSubscriptions, sendTrialConversionEmail } from './jobs'
import { requireStripePort } from './ports'
import { get, str } from './shapes'
import { isStripeSubscription } from './sources'
import { billingDeps, stripeClient } from './stripe'
import { checkSubscription, type SubscriptionStatus } from './subscription'

/**
 * Billing helpers for other workstreams (account page, admin user pages). All functions
 * are server-only, take plain ids and return plain serialisable objects.
 */

export type { SubscriptionStatus } from './subscription'

export interface PaymentRecord {
  id: string
  /** Integer cents. */
  amount: number
  currency: string
  status: string
  tier: string
  productId: string
  usedAt: string | null
  createdAt: string
  stripeCheckoutSessionId: string | null
}

export interface SubscriptionRecord {
  id: string
  stripeSubscriptionId: string
  tier: string
  subscriptionType: string
  status: string
  manualGrant: boolean
  currentPeriodStart: string | null
  currentPeriodEnd: string | null
  cancelAtPeriodEnd: boolean
  createdAt: string
}

const toPayment = (p: Purchase): PaymentRecord => ({
  id: p._id.toHexString(),
  amount: p.price.amount,
  currency: p.price.currency,
  status: p.status,
  tier: classifyProduct(p.stripeProductId),
  productId: p.stripeProductId,
  usedAt: p.usedAt?.toISOString() ?? null,
  createdAt: p.createdAt.toISOString(),
  stripeCheckoutSessionId: p.stripeCheckoutSessionId,
})

const toSubscription = (s: Subscription): SubscriptionRecord => ({
  id: s._id.toHexString(),
  stripeSubscriptionId: s.stripeSubscriptionId,
  tier: classifyProduct(s.stripeProductId),
  subscriptionType: s.subscriptionType,
  status: s.status,
  manualGrant: s.stripeSubscriptionId.startsWith('manual_grant_'),
  currentPeriodStart: s.currentPeriodStart?.toISOString() ?? null,
  currentPeriodEnd: s.currentPeriodEnd?.toISOString() ?? null,
  cancelAtPeriodEnd: s.cancelAtPeriodEnd,
  createdAt: s.createdAt.toISOString(),
})

/** Every purchase row of a user, newest first (revenue records and credits). */
export async function getPaymentHistory(userId: ObjectId): Promise<PaymentRecord[]> {
  const { db } = await billingDeps()
  const rows = await db.collection<Purchase>('purchases').find({ userId }).sort({ createdAt: -1 }).toArray()
  return rows.map(toPayment)
}

export interface BillingSummary {
  entitlements: EntitlementState
  subscriptions: SubscriptionRecord[]
  payments: PaymentRecord[]
  /** Unused single/premium reading credits. */
  unusedCredits: PaymentRecord[]
  /** Sum of completed purchases (cents) — v1 admin "Ausgaben". */
  totalSpentCents: number
}

export async function getBillingSummary(userId: ObjectId): Promise<BillingSummary> {
  const { db } = await billingDeps()
  const [entitlements, subs, payments] = await Promise.all([
    getEntitlements(userId),
    db.collection<Subscription>('subscriptions').find({ userId }).sort({ createdAt: -1 }).toArray(),
    getPaymentHistory(userId),
  ])
  return {
    entitlements,
    subscriptions: subs.map(toSubscription),
    payments,
    unusedCredits: payments.filter((p) => p.status === 'completed' && !p.usedAt && (p.tier === 'single' || p.tier === 'premium')),
    totalSpentCents: payments.filter((p) => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0),
  }
}

/** v1 check-subscription for one user: mirrors Stripe into MongoDB and reports access. */
export async function syncSubscriptionFromStripe(userId: ObjectId): Promise<SubscriptionStatus | null> {
  const deps = await billingDeps()
  const user = await deps.db.collection<User>('users').findOne({ _id: userId })
  if (!user) return null
  return checkSubscription(deps, user)
}

async function cancelActiveSubscriptions(userId: ObjectId, alsoStripe: boolean) {
  const deps = await billingDeps()
  const now = new Date()
  const user = await deps.db.collection<User>('users').findOne({ _id: userId }, { projection: { email: 1 } })
  if (alsoStripe && user?.email && deps.stripe) {
    const customers = await deps.stripe.customers.list({ email: user.email, limit: 1 })
    const customerId = str(get(customers.data[0], 'id'))
    if (customerId) {
      for (const status of ['active', 'trialing']) {
        const subs = await deps.stripe.subscriptions.list({ customer: customerId, status })
        for (const sub of subs.data) {
          const id = str(get(sub, 'id'))
          if (id) await cancelStripeSubscription(id)
        }
      }
    }
  }
  await deps.db
    .collection<Subscription>('subscriptions')
    .updateMany({ userId, status: { $in: ['active', 'trialing'] } }, { $set: { status: 'canceled', updatedAt: now } })
}

async function cancelStripeSubscription(id: string) {
  const stripe = stripeClient()
  if (stripe) await stripe.subscriptions.cancel(id)
}

/**
 * Admin grant (v1 admin-user-actions grant-subscription): cancels the user's active
 * subscriptions (local and in Stripe), then stores a non-renewing "manual_grant_*" row.
 * `until` defaults to +30 days (monthly) / +365 days (yearly), as in v1.
 */
export async function grantManualSubscription(userId: ObjectId, tier: 'monthly' | 'yearly', until?: Date): Promise<SubscriptionRecord> {
  await cancelActiveSubscriptions(userId, true)
  const { db } = await billingDeps()
  const now = new Date()
  const end = until ?? new Date(now.getTime() + (tier === 'yearly' ? 365 : 30) * 86_400_000)
  const doc: Subscription = {
    _id: new ObjectId(),
    userId,
    stripeSubscriptionId: `manual_grant_${Date.now()}`,
    stripeCustomerId: 'manual_grant',
    stripePriceId: tier === 'yearly' ? 'manual_grant_yearly' : 'manual_grant_monthly',
    stripeProductId: STRIPE_PLANS[tier].productId,
    subscriptionType: tier,
    status: 'active',
    currentPeriodStart: now,
    currentPeriodEnd: end,
    cancelAtPeriodEnd: true,
    createdAt: now,
    updatedAt: now,
  }
  await db.collection<Subscription>('subscriptions').insertOne(doc)
  return toSubscription(doc)
}

/** Admin grant of one reading credit (v1 grant-premium): 'premium' (default) or legacy 'single'. */
export async function grantPremiumCredit(userId: ObjectId, kind: 'premium' | 'single' = 'premium'): Promise<PaymentRecord> {
  const { db } = await billingDeps()
  const now = new Date()
  const doc: Purchase = {
    _id: new ObjectId(),
    userId,
    price: { amount: 0, currency: 'eur' },
    status: 'completed',
    stripeCheckoutSessionId: null,
    stripePaymentIntentId: null,
    stripePriceId: 'manual_grant',
    stripeProductId: kind === 'single' ? 'prod_TpoOK1iz8Mmikc' : 'prod_TuUrJjc5yQ78HT',
    usedAt: null,
    createdAt: now,
    updatedAt: now,
  }
  await db.collection<Purchase>('purchases').insertOne(doc)
  return toPayment(doc)
}

/**
 * Admin cancel (v1 cancel-subscription): cancels the Stripe subscriptions in Stripe; admin
 * grants and app-store rows end here only. A store subscription cannot be cancelled by us (the
 * subscriber does that in the App Store / Google Play): its next renewal event grants access again.
 */
export async function cancelUserSubscription(userId: ObjectId): Promise<boolean> {
  const { db } = await billingDeps()
  const active = await db.collection<Subscription>('subscriptions').find({ userId, status: { $in: ['active', 'trialing'] } }).toArray()
  if (active.length === 0) return false
  const inStripe = active.filter(isStripeSubscription)
  if (inStripe.length > 0 && !stripeClient()) throw new Error('STRIPE_SECRET_KEY not configured')
  for (const sub of inStripe) await cancelStripeSubscription(sub.stripeSubscriptionId)
  await db
    .collection<Subscription>('subscriptions')
    .updateMany({ userId, status: { $in: ['active', 'trialing'] } }, { $set: { status: 'canceled', updatedAt: new Date() } })
  return true
}

/** Revokes a manual grant immediately. */
export async function revokeManualSubscription(subscriptionId: ObjectId): Promise<boolean> {
  const { db } = await billingDeps()
  const res = await db
    .collection<Subscription>('subscriptions')
    .updateOne({ _id: subscriptionId, stripeSubscriptionId: /^manual_grant_/ }, { $set: { status: 'canceled', updatedAt: new Date() } })
  return res.modifiedCount > 0
}

/**
 * Stripe customer portal (v1 customer-portal): creates the customer when missing and
 * returns to the profile page of the locale.
 */
export async function createPortalSession(user: Pick<User, '_id' | 'email'>, locale: Locale, origin: string): Promise<string> {
  const deps = await billingDeps()
  const stripe = requireStripePort(deps)
  const customers = await stripe.customers.list({ email: user.email, limit: 1 })
  let customerId = str(get(customers.data[0], 'id'))
  if (!customerId) {
    customerId = str(get(await stripe.customers.create({ email: user.email, metadata: { user_id: user._id.toHexString() } }), 'id'))
  }
  if (!customerId) throw new Error('customer_failed')
  const session = await stripe.billingPortal.sessions.create({ customer: customerId, return_url: `${origin.replace(/\/$/, '')}${href(locale, { key: 'profile' })}` })
  const url = str(get(session, 'url'))
  if (!url) throw new Error('portal_failed')
  return url
}

/** Admin "Mit Stripe abgleichen" (runs the daily reconciler now). */
export async function reconcileSubscriptions(opts: { dryRun?: boolean } = {}) {
  return convertTrialSubscriptions(await billingDeps(), opts)
}

/** Admin test mail of the trial conversion (email type trial_conversion_test). */
export async function sendTrialConversionTestEmail(userId: ObjectId, to?: string): Promise<boolean> {
  const { db } = await billingDeps()
  return sendTrialConversionEmail(userId, { db, test: true, to })
}
