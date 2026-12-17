/**
 * Subscription sync with Stripe (port of v1 check-subscription). Finds the user's Stripe
 * customer, mirrors the best active/trialing subscription into MongoDB, and answers who
 * may use paid content and why. Honours admin manual grants ("manual_grant_*" rows) and
 * unused one-time purchases. When Stripe is unreachable or not configured it trusts the
 * mirrored rows instead of revoking access.
 */
import type { Db, ObjectId } from 'mongodb'
import type { Purchase, Subscription } from '@/db/schemas/commerce'
import type { User } from '@/db/schemas/users'
import { classifyProduct } from '@/server/entitlements'
import type { BillingDeps } from './ports'
import { setStripeCustomerId, upsertSubscription } from './records'
import { get, metadata, num, readPeriod, readSubscriptionPrice, str } from './shapes'
import { NOT_STRIPE_ID, STORE_SOURCES, subscriptionSource, type StoreSource } from './sources'

const ENTITLEMENT_TIERS = new Set(['single', 'premium'])
const TIER_WEIGHT: Record<string, number> = { yearly: 3, monthly: 2, trial: 1 }

export type AccessSource = 'stripe' | 'manual_grant' | StoreSource | 'purchase' | null

export interface UnusedPurchase {
  id: string
  productId: string
  type: string
  createdAt: string
}

export interface SubscriptionStatus {
  hasSubscription: boolean
  subscriptionTier: string | null
  subscriptionEnd: string | null
  subscriptionStatus: string | null
  cancelAtPeriodEnd: boolean
  /** Why access was granted (a purchase is not a subscription). */
  accessSource: AccessSource
  unusedPurchases: UnusedPurchase[]
}

async function unusedPurchasesOf(db: Db, userId: ObjectId): Promise<UnusedPurchase[]> {
  const rows = await db.collection<Purchase>('purchases').find({ userId, status: 'completed', usedAt: null }).toArray()
  return rows
    .map((p) => ({ id: p._id.toHexString(), productId: p.stripeProductId, type: classifyProduct(p.stripeProductId), createdAt: p.createdAt.toISOString() }))
    .filter((p) => ENTITLEMENT_TIERS.has(p.type))
}

const tierOf = (productId: string | null | undefined) => {
  const t = classifyProduct(productId)
  return t === 'unknown' ? 'monthly' : t
}

async function manualGrant(db: Db, userId: ObjectId, now: Date) {
  return db
    .collection<Subscription>('subscriptions')
    .findOne({ userId, status: 'active', stripeSubscriptionId: /^manual_grant_/, currentPeriodEnd: { $gt: now } }, { sort: { currentPeriodEnd: -1 } })
}

async function mirrored(db: Db, userId: ObjectId, now: Date) {
  return db
    .collection<Subscription>('subscriptions')
    .findOne(
      { userId, status: { $in: ['active', 'trialing'] }, stripeSubscriptionId: { $not: NOT_STRIPE_ID }, currentPeriodEnd: { $gt: now } },
      { sort: { currentPeriodEnd: -1 } },
    )
}

/** An in-app subscription from the App Store / Google Play (mirrored from RevenueCat, ./revenuecat.ts). */
async function storeSubscription(db: Db, userId: ObjectId, now: Date) {
  return db
    .collection<Subscription>('subscriptions')
    .findOne({ userId, status: { $in: ['active', 'trialing'] }, source: { $in: [...STORE_SOURCES] }, currentPeriodEnd: { $gt: now } }, { sort: { currentPeriodEnd: -1 } })
}

function fromPurchases(unused: UnusedPurchase[]): Partial<SubscriptionStatus> {
  const latest = unused.reduce((a, b) => (new Date(b.createdAt) > new Date(a.createdAt) ? b : a), unused[0])
  const end = new Date(latest.createdAt)
  end.setFullYear(end.getFullYear() + 1)
  return { hasSubscription: true, subscriptionTier: latest.type, subscriptionEnd: end.toISOString(), subscriptionStatus: 'active', cancelAtPeriodEnd: false, accessSource: 'purchase' }
}

/** Resolves the caller's Stripe customer: by e-mail, else the stored id if it provably belongs to them. */
async function resolveCustomer(deps: BillingDeps, user: Pick<User, '_id' | 'email' | 'stripeCustomerId'>): Promise<{ customerId: string | null; failed: boolean }> {
  const stripe = deps.stripe
  if (!stripe) return { customerId: null, failed: true }
  let failed = false
  try {
    const list = await stripe.customers.list({ email: user.email, limit: 1 })
    const id = str(get(list.data[0], 'id'))
    if (id) return { customerId: id, failed }
  } catch {
    failed = true
  }
  const claimed = user.stripeCustomerId
  if (claimed) {
    try {
      const customer = await stripe.customers.retrieve(claimed)
      const deleted = get(customer, 'deleted') === true
      const md = metadata(customer)
      const ownsByMetadata = md.user_id === user._id.toHexString() || (md.supabase_user_id !== undefined && md.supabase_user_id === (user as { legacyId?: string }).legacyId)
      const email = str(get(customer, 'email'))
      const ownsByEmail = !!email && email.toLowerCase() === user.email.toLowerCase()
      if (!deleted && (ownsByMetadata || ownsByEmail)) return { customerId: claimed, failed }
    } catch {
      failed = true
    }
  }
  return { customerId: null, failed }
}

export async function checkSubscription(deps: BillingDeps, user: Pick<User, '_id' | 'email' | 'stripeCustomerId'>): Promise<SubscriptionStatus> {
  const { db } = deps
  const now = deps.now?.() ?? new Date()
  const result: SubscriptionStatus = {
    hasSubscription: false,
    subscriptionTier: null,
    subscriptionEnd: null,
    subscriptionStatus: null,
    cancelAtPeriodEnd: false,
    accessSource: null,
    unusedPurchases: [],
  }

  const resolved = await resolveCustomer(deps, user)
  const customerId = resolved.customerId
  let lookupFailed = resolved.failed

  let subscriptions: unknown[] = []
  if (customerId && deps.stripe) {
    try {
      const [active, trialing] = await Promise.all([
        deps.stripe.subscriptions.list({ customer: customerId, status: 'active', limit: 10, expand: ['data.items.data'] }),
        deps.stripe.subscriptions.list({ customer: customerId, status: 'trialing', limit: 10, expand: ['data.items.data'] }),
      ])
      subscriptions = [...active.data, ...trialing.data]
      if (subscriptions.length === 0) {
        const pastDue = await deps.stripe.subscriptions.list({ customer: customerId, status: 'past_due', limit: 1, expand: ['data.items.data'] })
        subscriptions = pastDue.data
      }
      if (subscriptions.length === 0) {
        const canceled = await deps.stripe.subscriptions.list({ customer: customerId, status: 'canceled', limit: 1, expand: ['data.items.data'] })
        const sub = canceled.data[0]
        const endedAt = num(get(sub, 'ended_at'))
        if (sub && endedAt && endedAt * 1000 > now.getTime() - 30 * 86_400_000) subscriptions = [sub]
      }
    } catch {
      lookupFailed = true
    }
  }

  if (subscriptions.length > 0) {
    // Hierarchy: yearly > monthly > trial; same tier prefers active.
    let best: unknown = null
    let bestWeight = -1
    for (const sub of subscriptions) {
      const weight = TIER_WEIGHT[classifyProduct(readSubscriptionPrice(sub).productId)] ?? 0
      if (weight > bestWeight || (weight === bestWeight && str(get(sub, 'status')) === 'active' && str(get(best, 'status')) !== 'active')) {
        best = sub
        bestWeight = weight
      }
    }
    const sub = best ?? subscriptions[0]
    const status = str(get(sub, 'status')) ?? ''
    const { productId } = readSubscriptionPrice(sub)
    const { start, end } = readPeriod(sub)
    const tier = classifyProduct(productId)
    result.subscriptionTier = tier === 'unknown' ? 'subscriber' : tier
    result.subscriptionStatus = status
    result.cancelAtPeriodEnd = get(sub, 'cancel_at_period_end') === true
    if (status === 'canceled' || status === 'past_due') {
      const endedAt = num(get(sub, 'ended_at'))
      result.subscriptionEnd = status === 'past_due' ? (end ? new Date(end * 1000).toISOString() : null) : endedAt ? new Date(endedAt * 1000).toISOString() : null
    } else if (start && end) {
      result.hasSubscription = true
      result.accessSource = 'stripe'
      result.subscriptionEnd = new Date(end * 1000).toISOString()
      await upsertSubscription(db, sub, user._id)
      if (customerId) await setStripeCustomerId(db, user._id, customerId)
    } else {
      lookupFailed = true
    }
  }

  const unused = await unusedPurchasesOf(db, user._id)
  result.unusedPurchases = unused

  // Stripe unreachable → trust the mirrored row (period must still be running).
  if (!result.hasSubscription && lookupFailed) {
    const row = await mirrored(db, user._id, now)
    if (row) {
      Object.assign(result, {
        hasSubscription: true,
        accessSource: 'stripe',
        subscriptionTier: tierOf(row.stripeProductId),
        subscriptionEnd: row.currentPeriodEnd?.toISOString() ?? null,
        cancelAtPeriodEnd: row.cancelAtPeriodEnd ?? false,
        subscriptionStatus: row.status,
      })
    }
  }

  if (!result.hasSubscription) {
    const grant = await manualGrant(db, user._id, now)
    if (grant) {
      Object.assign(result, {
        hasSubscription: true,
        accessSource: 'manual_grant',
        subscriptionTier: tierOf(grant.stripeProductId),
        subscriptionEnd: grant.currentPeriodEnd?.toISOString() ?? null,
        // Manual grants do not auto-renew.
        cancelAtPeriodEnd: grant.cancelAtPeriodEnd ?? true,
        subscriptionStatus: 'active',
      })
    }
  }

  if (!result.hasSubscription) {
    const store = await storeSubscription(db, user._id, now)
    if (store) {
      Object.assign(result, {
        hasSubscription: true,
        accessSource: subscriptionSource(store),
        subscriptionTier: tierOf(store.stripeProductId),
        subscriptionEnd: store.currentPeriodEnd?.toISOString() ?? null,
        cancelAtPeriodEnd: store.cancelAtPeriodEnd ?? false,
        subscriptionStatus: store.status,
      })
    }
  }

  if (!result.hasSubscription && unused.length > 0) Object.assign(result, fromPurchases(unused))
  return result
}
