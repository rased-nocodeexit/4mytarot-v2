import 'server-only'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { Purchase, Subscription } from '@/db/schemas/commerce'

/**
 * Who may use paid content. Ported from v1 supabase/functions/common/entitlement.ts and
 * check-subscription (PRODUCT_TIERS must stay identical to the live Stripe products).
 */
export const PRODUCT_TIERS: Record<string, 'trial' | 'monthly' | 'yearly' | 'single' | 'premium'> = {
  prod_TrJI6aNInPah3K: 'trial', // Testabo (7 Tage, dann 24.90€/Monat)
  prod_TuUqGNTYDKHycq: 'trial', // Neues Testabo (1.99€ Gebühr, 7 Tage Trial)
  prod_TuUs7HW5h3N3b0: 'monthly', // Monats-Abo (9.90€)
  prod_TuUsYl2WFwoAlf: 'yearly', // Jahres-Abo (74.90€)
  prod_TrJJERdRrfMold: 'monthly', // Old Monats-Abo (24.90€)
  prod_TrJKNWJtubhSTs: 'yearly', // Old Jahres-Abo (119.99€)
  prod_TpoPjszSuzhrmq: 'monthly', // Old Monats-Abo (29€)
  prod_TpoPkdK4KpGgeB: 'yearly', // Old Jahres-Abo (149€)
  prod_TpoOK1iz8Mmikc: 'single', // Einzellesung Basis (9.90€)
  prod_TuUrJjc5yQ78HT: 'premium', // Einzellesung Premium (3.99€)
  prod_TrJJt12T6BTgl4: 'premium', // Old Einzellesung Premium (14.90€)
  prod_TpoOFDnYLCNZmr: 'premium', // Old Premium-Legung (19.90€)
}

export const classifyProduct = (productId?: string | null) => (productId ? PRODUCT_TIERS[productId] : undefined) ?? 'unknown'

/** Purchases that may GRANT access (trial fees and invoices are revenue records only). */
const ENTITLEMENT_TIERS = new Set(['single', 'premium'])
/** `past_due` deliberately does not grant access. */
const ACTIVE_STATUSES = ['active', 'trialing']

export interface EntitlementState {
  subscription: boolean
  subscriptionType: 'trial' | 'monthly' | 'yearly' | null
  /** True for admin "manual_grant_*" subscriptions. */
  manualGrant: boolean
  singleReadings: number
  /** Unused purchases of the "premium" tier only (v1 unlocked the astro analysis for these, not for "single"). */
  premiumReadings: number
  premium: boolean
}

export async function getEntitlements(userId: ObjectId): Promise<EntitlementState> {
  const db = await getDb()
  const now = new Date()
  const [sub, purchases] = await Promise.all([
    db.collection<Subscription>('subscriptions').findOne(
      { userId, status: { $in: ACTIVE_STATUSES }, $or: [{ currentPeriodEnd: null }, { currentPeriodEnd: { $gt: now } }] },
      { sort: { currentPeriodEnd: -1 } },
    ),
    db
      .collection<Purchase>('purchases')
      .find({ userId, status: 'completed', usedAt: null }, { projection: { stripeProductId: 1 } })
      .toArray(),
  ])
  const singleReadings = purchases.filter((p) => ENTITLEMENT_TIERS.has(classifyProduct(p.stripeProductId))).length
  const premiumReadings = purchases.filter((p) => classifyProduct(p.stripeProductId) === 'premium').length
  const tier = sub ? classifyProduct(sub.stripeProductId) : null
  // A trial runs on the monthly product, so "trialing" is what marks it as a trial.
  const subscriptionType =
    sub?.status === 'trialing' ? 'trial' : tier === 'trial' || tier === 'monthly' || tier === 'yearly' ? tier : sub ? 'monthly' : null
  return {
    subscription: Boolean(sub),
    subscriptionType,
    manualGrant: Boolean(sub?.stripeSubscriptionId.startsWith('manual_grant_')),
    singleReadings,
    premiumReadings,
    premium: Boolean(sub) || singleReadings > 0,
  }
}

/** Uses one single-reading credit (oldest first). Returns false when none is left. */
export async function consumeSingleReading(userId: ObjectId): Promise<boolean> {
  const db = await getDb()
  const productsOf = (tier: string) =>
    Object.entries(PRODUCT_TIERS)
      .filter(([, t]) => t === tier)
      .map(([id]) => id)
  // v1 TarotResult: a "single" credit first, a "premium" one only if no single is left —
  // premium credits also unlock the astro analysis, so they are kept for that.
  for (const tier of ['single', 'premium'].filter((t) => ENTITLEMENT_TIERS.has(t))) {
    const res = await db
      .collection<Purchase>('purchases')
      .findOneAndUpdate(
        { userId, status: 'completed', usedAt: null, stripeProductId: { $in: productsOf(tier) } },
        { $set: { usedAt: new Date(), updatedAt: new Date() } },
        { sort: { createdAt: 1 } },
      )
    if (res) return true
  }
  return false
}
