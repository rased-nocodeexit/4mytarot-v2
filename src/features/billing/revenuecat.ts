/**
 * In-app subscriptions of the mobile apps (App Store / Google Play) through RevenueCat. Its
 * webhook (POST /api/app/v1/billing/revenuecat) reports every lifecycle event; this module
 * maps them onto the `subscriptions` mirror, one row per store subscription
 * (`rc_<store>_<original transaction id>`), so getEntitlements() grants Premium for an app
 * purchase exactly as for a Stripe one. The app identifies the buyer to RevenueCat with our
 * user id (Purchases.logIn(user.id)), so `app_user_id` (or one of its aliases) is the hex
 * `_id` of the account.
 *
 * Rows look like admin grants to the rest of the billing code: `stripeProductId` is the Stripe
 * product of the same tier (so tier lookups, admin views and the yearly check work unchanged)
 * and the id prefix keeps every Stripe call away from them (./sources.ts). The store's own
 * product id is kept in `storeProductId`.
 *
 * Idempotent by event id (`revenuecatEvents`), and ordered by event time: an event older than
 * the newest one applied to a row is skipped, so a late redelivery cannot undo a renewal.
 * planRevenueCatEvent() is pure (revenuecat.test.ts); applyRevenueCatEvent() writes.
 */
import { ObjectId, type Db } from 'mongodb'
import type { Subscription } from '@/db/schemas/commerce'
import type { User } from '@/db/schemas/users'
import { STRIPE_PLANS } from './catalog'
import { STORE_ID_PREFIX, STORE_SOURCES, type StoreSource } from './sources'

export type StoreTier = 'monthly' | 'yearly'

/**
 * Store product → tier. Recommended product ids for the apps: `premium_monthly` and
 * `premium_yearly` (Play: subscription id, any base plan). REVENUECAT_PRODUCT_TIERS adds or
 * overrides entries: `id=monthly,other.id=yearly`. Unknown ids fall back to their name
 * (year / annual → yearly, else monthly), so a new product never fails to grant access.
 */
export const STORE_PRODUCT_TIERS: Record<string, StoreTier> = {
  premium_monthly: 'monthly',
  premium_yearly: 'yearly',
}

export function productTiers(env: string | undefined = process.env.REVENUECAT_PRODUCT_TIERS): Record<string, StoreTier> {
  const map: Record<string, StoreTier> = { ...STORE_PRODUCT_TIERS }
  for (const pair of (env ?? '').split(',')) {
    const [id, tier] = pair.split('=').map((s) => s.trim())
    if (id && (tier === 'monthly' || tier === 'yearly')) map[id] = tier
  }
  return map
}

export function tierOfProduct(productId: string, tiers: Record<string, StoreTier> = productTiers()): StoreTier {
  // Play product ids in RevenueCat read "<subscription id>:<base plan id>".
  const known = tiers[productId] ?? tiers[productId.split(':')[0]]
  if (known) return known
  return /year|annual|annuel|anual|jahr|yıl|12m|p1y/i.test(productId) ? 'yearly' : 'monthly'
}

/** The fields of a RevenueCat webhook event this module reads (api_version 1.0). */
export interface RevenueCatEvent {
  id: string
  type: string
  event_timestamp_ms?: number
  app_user_id?: string | null
  original_app_user_id?: string | null
  aliases?: string[] | null
  product_id?: string | null
  new_product_id?: string | null
  period_type?: string | null
  purchased_at_ms?: number | null
  expiration_at_ms?: number | null
  store?: string | null
  environment?: string | null
  original_transaction_id?: string | null
  transaction_id?: string | null
  cancel_reason?: string | null
  transferred_from?: string[] | null
  transferred_to?: string[] | null
}

type RowFields = Partial<Subscription>

export type RevenueCatAction =
  | { kind: 'ignore'; reason: string }
  | {
      kind: 'upsert'
      /** stripeSubscriptionId of the row. */
      key: string
      /** Possible account ids, best first (app user id, original id, aliases). */
      userIds: string[]
      at: Date
      set: RowFields
      /** False: only update an existing row (events that cannot start a subscription). */
      create: boolean
    }
  | { kind: 'transfer'; from: string[]; to: string[]; at: Date }

const STORES: Record<string, StoreSource> = { APP_STORE: 'app_store', MAC_APP_STORE: 'app_store', PLAY_STORE: 'play_store' }

const date = (ms: number | null | undefined) => (typeof ms === 'number' && Number.isFinite(ms) ? new Date(ms) : null)
const isObjectIdHex = (id: unknown): id is string => typeof id === 'string' && /^[0-9a-f]{24}$/i.test(id)

/** Events that (re)start or extend access. */
const GRANTING = new Set(['INITIAL_PURCHASE', 'RENEWAL', 'UNCANCELLATION', 'SUBSCRIPTION_EXTENDED', 'TEMPORARY_ENTITLEMENT_GRANT'])

export function planRevenueCatEvent(event: RevenueCatEvent, tiers: Record<string, StoreTier> = productTiers()): RevenueCatAction {
  const at = date(event.event_timestamp_ms) ?? new Date()
  if (event.type === 'TEST') return { kind: 'ignore', reason: 'test_event' }
  // Ownership moved to another app user (restore on a new account): the rows follow it.
  if (event.type === 'TRANSFER') {
    const from = (event.transferred_from ?? []).filter(isObjectIdHex)
    const to = (event.transferred_to ?? []).filter(isObjectIdHex)
    return from.length && to.length ? { kind: 'transfer', from, to, at } : { kind: 'ignore', reason: 'transfer_without_accounts' }
  }
  // Aliases are read from every event (userIds below); the alias event itself changes nothing.
  if (event.type === 'SUBSCRIBER_ALIAS') return { kind: 'ignore', reason: 'alias' }

  const source = STORES[event.store ?? '']
  if (!source) return { kind: 'ignore', reason: `store_not_handled:${event.store ?? 'none'}` }
  const transaction = event.original_transaction_id || event.transaction_id
  if (!transaction) return { kind: 'ignore', reason: 'no_transaction' }
  const productId = event.product_id
  if (!productId) return { kind: 'ignore', reason: 'no_product' }

  const userIds = [...new Set([event.app_user_id, event.original_app_user_id, ...(event.aliases ?? [])].filter(isObjectIdHex))]
  if (userIds.length === 0) return { kind: 'ignore', reason: 'no_account_id' }

  const key = `${STORE_ID_PREFIX}${source}_${transaction}`
  const tier = tierOfProduct(productId, tiers)
  const trial = event.period_type === 'TRIAL'
  const product: RowFields = {
    source,
    storeProductId: productId,
    storeEnvironment: event.environment ?? 'PRODUCTION',
    stripeProductId: STRIPE_PLANS[tier].productId,
    stripePriceId: `${STORE_ID_PREFIX}${tier}`,
  }
  const start = date(event.purchased_at_ms)
  const end = date(event.expiration_at_ms)
  const base = { kind: 'upsert' as const, key, userIds, at }

  if (GRANTING.has(event.type)) {
    return {
      ...base,
      create: true,
      set: {
        ...product,
        status: trial ? 'trialing' : 'active',
        subscriptionType: trial ? 'trial' : tier,
        ...(start ? { currentPeriodStart: start } : {}),
        currentPeriodEnd: end,
        cancelAtPeriodEnd: false,
        billingIssue: false,
        pendingProductId: null,
      },
    }
  }
  switch (event.type) {
    case 'CANCELLATION':
      // A refund (Apple / Google support) ends access at once; otherwise auto-renew was
      // switched off and access runs to the end of the paid period.
      if (event.cancel_reason === 'CUSTOMER_SUPPORT') {
        return { ...base, create: true, set: { ...product, status: 'canceled', cancelAtPeriodEnd: true, currentPeriodEnd: at } }
      }
      return { ...base, create: true, set: { ...product, cancelAtPeriodEnd: true, ...(end ? { currentPeriodEnd: end } : {}) } }
    case 'EXPIRATION':
      return { ...base, create: true, set: { ...product, status: 'canceled', cancelAtPeriodEnd: true, currentPeriodEnd: end ?? at } }
    case 'BILLING_ISSUE':
      // The store retries and usually grants a grace period (reflected in expiration_at_ms);
      // access follows that date. Never `past_due`: the website would offer the Stripe portal.
      return { ...base, create: false, set: { billingIssue: true, ...(end ? { currentPeriodEnd: end } : {}) } }
    case 'PRODUCT_CHANGE':
      // Takes effect with the next RENEWAL / INITIAL_PURCHASE of the new product (RevenueCat's
      // advice): only noted here, access does not change.
      return { ...base, create: false, set: { pendingProductId: event.new_product_id ?? null } }
    default:
      return { kind: 'ignore', reason: `event_not_handled:${event.type}` }
  }
}

/** Defaults of a row created by a store event (fields the event did not set). */
function insertDefaults(userId: ObjectId, set: RowFields, now: Date): RowFields {
  const defaults: RowFields = {
    _id: new ObjectId(),
    userId,
    stripeCustomerId: 'revenuecat',
    subscriptionType: 'monthly',
    status: 'active',
    currentPeriodStart: null,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    createdAt: now,
  }
  for (const key of Object.keys(set)) delete defaults[key as keyof RowFields]
  return defaults
}

export type ApplyOutcome = 'applied' | 'duplicate' | 'stale' | 'ignored'

async function firstExistingUser(db: Db, ids: string[]): Promise<ObjectId | null> {
  const objectIds = ids.map((id) => new ObjectId(id))
  const found = await db.collection<User>('users').find({ _id: { $in: objectIds } }, { projection: { _id: 1 } }).toArray()
  const existing = new Set(found.map((u) => u._id.toHexString()))
  const hit = ids.find((id) => existing.has(id.toLowerCase()))
  return hit ? new ObjectId(hit) : null
}

async function apply(db: Db, action: Exclude<RevenueCatAction, { kind: 'ignore' }>, now: Date): Promise<ApplyOutcome> {
  const subs = db.collection<Subscription>('subscriptions')
  if (action.kind === 'transfer') {
    const to = await firstExistingUser(db, action.to)
    if (!to) return 'ignored'
    const from = action.from.map((id) => new ObjectId(id))
    await subs.updateMany({ userId: { $in: from }, source: { $in: [...STORE_SOURCES] } }, { $set: { userId: to, updatedAt: now } })
    return 'applied'
  }
  const existing = await subs.findOne({ stripeSubscriptionId: action.key }, { projection: { lastEventAt: 1 } })
  if (existing?.lastEventAt && existing.lastEventAt.getTime() > action.at.getTime()) return 'stale'
  if (!existing && !action.create) return 'ignored'
  const set = { ...action.set, lastEventAt: action.at, updatedAt: now }
  if (existing) {
    await subs.updateOne({ _id: existing._id }, { $set: set })
    return 'applied'
  }
  // Unknown account (deleted, or never ours): answered ok so RevenueCat stops retrying.
  const userId = await firstExistingUser(db, action.userIds)
  if (!userId) return 'ignored'
  await subs.updateOne({ stripeSubscriptionId: action.key }, { $set: set, $setOnInsert: insertDefaults(userId, set, now) }, { upsert: true })
  return 'applied'
}

/**
 * Applies one webhook event once. The event id is recorded first (a redelivery is a
 * no-op); when applying fails the record is removed again, so RevenueCat's retry succeeds.
 */
export async function applyRevenueCatEvent(db: Db, event: RevenueCatEvent, opts: { now?: Date; tiers?: Record<string, StoreTier> } = {}): Promise<{ outcome: ApplyOutcome; reason?: string }> {
  const now = opts.now ?? new Date()
  const ledger = db.collection<{ _id: string; type: string; receivedAt: Date }>('revenuecatEvents')
  try {
    await ledger.insertOne({ _id: event.id, type: event.type, receivedAt: now })
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return { outcome: 'duplicate' }
    throw error
  }
  try {
    const action = planRevenueCatEvent(event, opts.tiers)
    if (action.kind === 'ignore') return { outcome: 'ignored', reason: action.reason }
    return { outcome: await apply(db, action, now) }
  } catch (error) {
    await ledger.deleteOne({ _id: event.id })
    throw error
  }
}
