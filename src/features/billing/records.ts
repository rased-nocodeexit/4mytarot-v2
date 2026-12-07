/**
 * MongoDB writes for subscriptions and purchases shared by the webhook, verify-checkout,
 * check-subscription and the trial reconciler. Every write is idempotent (upsert on the
 * Stripe id), so webhook redeliveries and parallel writers cannot double-count.
 * No 'server-only' import: the db is passed in, so tests run it against mongodb-memory-server.
 */
import { ObjectId, type Db } from 'mongodb'
import type { Purchase, Subscription } from '@/db/schemas/commerce'
import type { User } from '@/db/schemas/users'
import { classifyProduct } from '@/server/entitlements'
import { subscriptionTypeFor } from './catalog'
import { get, idOf, num, readChargeInvoiceId, readPeriod, readSubscriptionPrice, str, toDate } from './shapes'

const HEX24 = /^[a-f0-9]{24}$/i

/**
 * The user a Stripe object belongs to. `raw` is the metadata user_id: a v2 ObjectId, or
 * a v1 Supabase UUID (subscriptions created before the migration) matched on legacyId.
 */
export async function resolveUserId(db: Db, raw: string | null | undefined): Promise<ObjectId | null> {
  if (!raw) return null
  const users = db.collection<User>('users')
  if (HEX24.test(raw)) {
    const id = new ObjectId(raw)
    const found = await users.findOne({ _id: id }, { projection: { _id: 1 } })
    if (found) return found._id
  }
  const legacy = await users.findOne({ legacyId: raw }, { projection: { _id: 1 } })
  return legacy?._id ?? null
}

export async function userIdForCustomer(db: Db, customerId: string | null): Promise<ObjectId | null> {
  if (!customerId) return null
  const user = await db.collection<User>('users').findOne({ stripeCustomerId: customerId }, { projection: { _id: 1 } })
  if (user) return user._id
  const sub = await db.collection<Subscription>('subscriptions').findOne({ stripeCustomerId: customerId }, { projection: { userId: 1 } })
  return sub?.userId ?? null
}

export async function setStripeCustomerId(db: Db, userId: ObjectId, customerId: string | null): Promise<void> {
  if (!customerId) return
  await db.collection<User>('users').updateOne({ _id: userId }, { $set: { stripeCustomerId: customerId, updatedAt: new Date() } })
}

/** The exact subscription row for a Stripe subscription (v1 buildSubscriptionRow). */
export function buildSubscriptionFields(subscription: unknown, userId: ObjectId) {
  const { priceId, productId } = readSubscriptionPrice(subscription)
  const status = str(get(subscription, 'status')) ?? 'incomplete'
  const { start, end } = readPeriod(subscription)
  const fields: Partial<Subscription> & Pick<Subscription, 'userId' | 'stripeSubscriptionId' | 'status'> = {
    userId,
    stripeCustomerId: idOf(get(subscription, 'customer')) ?? '',
    stripeSubscriptionId: str(get(subscription, 'id')) ?? '',
    stripeProductId: productId ?? '',
    stripePriceId: priceId ?? '',
    status,
    subscriptionType: subscriptionTypeFor(status, classifyProduct(productId)),
    cancelAtPeriodEnd: get(subscription, 'cancel_at_period_end') === true,
  }
  // A missing date is not a reason to discard the event — the status is what matters.
  const startDate = toDate(start)
  const endDate = toDate(end)
  if (startDate) fields.currentPeriodStart = startDate
  if (endDate) fields.currentPeriodEnd = endDate
  return fields
}

/** Upserts the subscription row (keyed on the Stripe subscription id). */
export async function upsertSubscription(db: Db, subscription: unknown, userId: ObjectId): Promise<Subscription | null> {
  const fields = buildSubscriptionFields(subscription, userId)
  if (!fields.stripeSubscriptionId) return null
  const now = new Date()
  const res = await db.collection<Subscription>('subscriptions').findOneAndUpdate(
    { stripeSubscriptionId: fields.stripeSubscriptionId },
    {
      $set: { ...fields, updatedAt: now },
      $setOnInsert: {
        _id: new ObjectId(),
        createdAt: now,
        ...(fields.currentPeriodStart ? {} : { currentPeriodStart: null }),
        ...(fields.currentPeriodEnd ? {} : { currentPeriodEnd: null }),
      },
    },
    { upsert: true, returnDocument: 'after' },
  )
  return res
}

export interface PurchaseInput {
  userId: ObjectId
  amount: number
  currency: string
  stripeCheckoutSessionId: string | null
  stripePaymentIntentId: string | null
  stripeProductId: string
  stripePriceId: string
  status: 'completed' | 'pending'
  createdAt?: Date
}

/**
 * Records a purchase once. Dedupe key: the checkout session id and/or the payment key
 * (payment intent for one-time payments, invoice id for subscription invoices). An
 * existing row is never modified (v1 ignoreDuplicates). Returns true when inserted.
 */
export async function recordPurchaseOnce(db: Db, input: PurchaseInput): Promise<boolean> {
  const or: Record<string, string>[] = []
  if (input.stripeCheckoutSessionId) or.push({ stripeCheckoutSessionId: input.stripeCheckoutSessionId })
  if (input.stripePaymentIntentId) or.push({ stripePaymentIntentId: input.stripePaymentIntentId })
  if (or.length === 0) return false
  const now = new Date()
  const doc: Purchase = {
    _id: new ObjectId(),
    userId: input.userId,
    price: { amount: Math.round(input.amount), currency: (input.currency || 'eur').toLowerCase() },
    status: input.status,
    stripeCheckoutSessionId: input.stripeCheckoutSessionId,
    stripePaymentIntentId: input.stripePaymentIntentId,
    stripePriceId: input.stripePriceId,
    stripeProductId: input.stripeProductId,
    usedAt: null,
    createdAt: input.createdAt ?? now,
    updatedAt: now,
  }
  try {
    const res = await db.collection<Purchase>('purchases').updateOne({ $or: or }, { $setOnInsert: doc }, { upsert: true })
    return res.upsertedCount > 0
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false
    throw error
  }
}

/**
 * Stops a refunded / charged-back payment from granting access (v1 revokePurchasesForCharge).
 * Purchases are keyed on the payment intent (one-time) or the invoice id (subscription), so
 * either id on the charge identifies the row. A partial refund keeps access.
 */
export async function revokePurchasesForCharge(db: Db, charge: unknown, kind: 'refund' | 'dispute'): Promise<number> {
  const keys = [idOf(get(charge, 'payment_intent')), readChargeInvoiceId(charge)].filter((v): v is string => v !== null)
  if (keys.length === 0) return 0
  const amount = num(get(charge, 'amount')) ?? 0
  const refunded = num(get(charge, 'amount_refunded')) ?? 0
  if (kind === 'refund' && amount > 0 && refunded > 0 && refunded < amount) return 0
  const now = new Date()
  // Filtering on the current status keeps this idempotent under redelivery.
  const res = await db
    .collection<Purchase>('purchases')
    .updateMany({ stripePaymentIntentId: { $in: keys }, status: 'completed' }, { $set: { status: 'refunded', usedAt: now, updatedAt: now } })
  return res.modifiedCount
}

export async function findSubscriptionRow(db: Db, stripeSubscriptionId: string) {
  return db
    .collection<Subscription>('subscriptions')
    .findOne({ stripeSubscriptionId }, { projection: { userId: 1, stripeProductId: 1, stripePriceId: 1, stripeCustomerId: 1 } })
}
