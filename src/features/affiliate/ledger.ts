/**
 * Turns Stripe payment events into partner commissions (port of v1
 * supabase/functions/common/affiliate.ts). Called from the Stripe webhook, every call
 * wrapped by the caller so an affiliate failure can never break a customer's checkout.
 *
 * Attribution is exclusively via the discount code (coupons.partnerId → partners), first
 * touch, new customers only, approved partners only, never the partner themselves.
 * Idempotency: one referral per customer, one commission per Stripe reference, at most one
 * non-adjustment commission per (customer, type).
 */
import { ObjectId, type Db } from 'mongodb'
import type { Coupon, Purchase, Subscription } from '@/db/schemas/commerce'
import type { Commission, Partner, PartnerReferral } from '@/db/schemas/partners'
import type { User } from '@/db/schemas/users'
import { classifyProduct } from '@/server/entitlements'
import {
  get,
  idOf,
  latestRefundId,
  metadata,
  num,
  readChargeInvoiceId,
  readInvoiceChargeId,
  readInvoicePaymentIntent,
  readInvoiceSubscriptionMetadata,
  str,
} from '@/features/billing/shapes'
import {
  UPGRADE_WINDOW_DAYS,
  computeCommissionCents,
  decideInvoiceCommission,
  mailboxKey,
  refundRatio,
  releaseDateFrom,
  remainingGrossCents,
  type CommissionType,
} from './calc'
import { revealPayout } from './payout'

/** Partner documents carry the applicant's language (v1 partners.preferred_language). */
export type PartnerDoc = Partner

const log = (step: string, details?: unknown) => console.log(`[AFFILIATE] ${step}${details ? ` - ${JSON.stringify(details)}` : ''}`)

const eur = (amount: number) => ({ amount, currency: 'eur' })

async function partnerForCoupon(db: Db, couponId: ObjectId | null): Promise<PartnerDoc | null> {
  if (!couponId) return null
  const coupon = await db.collection<Coupon>('coupons').findOne({ _id: couponId }, { projection: { partnerId: 1 } })
  if (!coupon?.partnerId) return null
  const partner = await db.collection<PartnerDoc>('partners').findOne({ _id: coupon.partnerId })
  return partner && partner.status === 'approved' ? partner : null
}

/**
 * The partner buying through their own code: the same account, or any of the buyer's
 * addresses (Stripe checkout, account) reaching the same mailbox as any of the partner's
 * (application, partner account, PayPal payout), see mailboxKey.
 */
async function isSelfReferral(db: Db, partner: PartnerDoc, buyerId: ObjectId, checkoutEmail: string | null): Promise<boolean> {
  if (partner.userId && partner.userId.equals(buyerId)) return true
  const users = db.collection<User>('users')
  const [buyerUser, partnerUser] = await Promise.all([
    users.findOne({ _id: buyerId }, { projection: { email: 1 } }),
    partner.userId ? users.findOne({ _id: partner.userId }, { projection: { email: 1 } }) : null,
  ])
  let paypal: string | null = null
  try {
    paypal = revealPayout(partner.paypalEmail)
  } catch {
    paypal = null
  }
  const buyer = new Set([checkoutEmail, buyerUser?.email].map(mailboxKey).filter(Boolean))
  return [partner.email, partnerUser?.email, paypal].map(mailboxKey).some((m) => m !== null && buyer.has(m))
}

/** No completed purchase BEFORE this checkout/subscription began. */
async function isNewCustomer(db: Db, userId: ObjectId, cutoff: Date): Promise<boolean> {
  const prior = await db.collection<Purchase>('purchases').countDocuments({ userId, status: 'completed', createdAt: { $lt: cutoff } }, { limit: 1 })
  return prior === 0
}

export async function getReferralForUser(db: Db, userId: ObjectId) {
  return db.collection<PartnerReferral>('partnerReferrals').findOne({ customerUserId: userId })
}

/** Creates the attribution row when allowed; returns the referral or null. */
export async function ensureReferral(
  db: Db,
  args: { userId: ObjectId; couponId: ObjectId | null; couponCode: string | null; customerEmail: string | null; cutoff: Date },
): Promise<PartnerReferral | null> {
  const existing = await getReferralForUser(db, args.userId)
  if (existing) return existing

  const partner = await partnerForCoupon(db, args.couponId)
  if (!partner) return null

  if (await isSelfReferral(db, partner, args.userId, args.customerEmail)) {
    log('self-referral blocked — partner used their own code', { partner: partner._id.toHexString() })
    return null
  }
  if (!(await isNewCustomer(db, args.userId, args.cutoff))) {
    log('existing customer used partner code — discount only, no commission', { userId: args.userId.toHexString() })
    return null
  }

  const doc: PartnerReferral = {
    _id: new ObjectId(),
    partnerId: partner._id,
    customerUserId: args.userId,
    customerEmail: args.customerEmail,
    couponId: args.couponId,
    discountCode: args.couponCode,
    createdAt: new Date(),
  }
  try {
    // Upsert on the customer: a racing event that created it first simply wins.
    await db.collection<PartnerReferral>('partnerReferrals').updateOne({ customerUserId: args.userId }, { $setOnInsert: doc }, { upsert: true })
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error
  }
  log('referral ensured', { partner: partner._id.toHexString() })
  return getReferralForUser(db, args.userId)
}

/** Inserts a commission unless its Stripe reference or (customer, type) already exists. */
export async function insertCommission(db: Db, row: Omit<Commission, '_id' | 'createdAt' | 'updatedAt'>): Promise<boolean> {
  const col = db.collection<Commission>('commissions')
  const dup = await col.findOne(
    row.type === 'refund_adjustment'
      ? { 'stripe.reference': row.stripe.reference }
      : { $or: [{ 'stripe.reference': row.stripe.reference }, ...(row.customerUserId ? [{ customerUserId: row.customerUserId, type: row.type }] : [])] },
    { projection: { _id: 1 } },
  )
  if (dup) {
    log('commission already exists (idempotent skip)', { type: row.type, ref: row.stripe.reference })
    return false
  }
  const now = new Date()
  try {
    await col.insertOne({ _id: new ObjectId(), ...row, createdAt: now, updatedAt: now })
    return true
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false
    throw error
  }
}

/**
 * checkout.session.completed → attribution for a NEW customer using a partner code and,
 * for a trial, the trial-fee commission.
 */
export async function recordCheckoutAttribution(
  db: Db,
  session: unknown,
  ids: { userId: ObjectId; couponId: ObjectId | null },
): Promise<void> {
  const md = metadata(session)
  if (!ids.couponId) return
  const created = num(get(session, 'created'))
  const cutoff = created ? new Date(created * 1000) : new Date()
  const email = str(get(session, 'customer_details', 'email'))

  const referral = await ensureReferral(db, { userId: ids.userId, couponId: ids.couponId, couponCode: md.coupon_code || null, customerEmail: email, cutoff })
  if (!referral) return

  if (md.plan_type === 'trial') {
    const gross = num(get(session, 'amount_total')) ?? 0
    if (gross <= 0) return
    const paymentDate = new Date()
    await insertCommission(db, {
      partnerId: referral.partnerId,
      referralId: referral._id,
      customerUserId: ids.userId,
      customerEmail: email,
      type: 'trial',
      status: 'pending',
      grossPayment: eur(gross),
      commission: eur(computeCommissionCents(gross)),
      paymentDate,
      releaseDate: releaseDateFrom(paymentDate),
      statementId: null,
      stripe: {
        chargeId: null,
        // The session's own (trial-fee) invoice lets the refund handler match it.
        invoiceId: idOf(get(session, 'invoice')),
        paymentIntentId: idOf(get(session, 'payment_intent')),
        reference: `${str(get(session, 'id'))}:trial`,
      },
    })
  }
}

/** customer.subscription.created/updated → attribution before the first invoice. */
export async function recordSubscriptionAttribution(db: Db, subscription: unknown, ids: { userId: ObjectId; couponId: ObjectId | null }) {
  if (!ids.couponId) return
  const created = num(get(subscription, 'created'))
  await ensureReferral(db, {
    userId: ids.userId,
    couponId: ids.couponId,
    couponCode: metadata(subscription).coupon_code || null,
    customerEmail: null,
    cutoff: created ? new Date(created * 1000) : new Date(),
  })
}

/** invoice.paid → first monthly / first annual / upgrade commission of a referred customer. */
export async function recordInvoiceCommission(
  db: Db,
  invoice: unknown,
  subscriptionRow: Pick<Subscription, 'userId' | 'stripeProductId'>,
  now = new Date(),
): Promise<void> {
  const userId = subscriptionRow.userId
  const referral = await getReferralForUser(db, userId)
  if (!referral) return

  const tier = classifyProduct(subscriptionRow.stripeProductId)
  if (tier !== 'monthly' && tier !== 'yearly') return
  const gross = num(get(invoice, 'amount_paid')) ?? 0
  if (gross <= 0) return

  const existing = await db
    .collection<Commission>('commissions')
    .find({ customerUserId: userId }, { projection: { type: 1, paymentDate: 1 } })
    .toArray()
  const existingTypes = existing.map((c) => c.type)
  const monthlyWithinUpgradeWindow = existing.some(
    (c) => c.type === 'monthly' && (now.getTime() - c.paymentDate.getTime()) / 86_400_000 <= UPGRADE_WINDOW_DAYS,
  )
  const subMd = readInvoiceSubscriptionMetadata(invoice)
  const { type, skip } = decideInvoiceCommission({
    tier,
    billingReason: str(get(invoice, 'billing_reason')) ?? '',
    existingTypes,
    monthlyWithinUpgradeWindow,
    isTrialSubscription: subMd.plan_type === 'trial' || subMd.subscription_type === 'trial',
  })
  if (skip) {
    log('subscription tier already commissioned — skipping (no recurring)', { tier, type })
    return
  }
  const created = num(get(invoice, 'created'))
  const paymentDate = created ? new Date(created * 1000) : now
  const invoiceId = str(get(invoice, 'id'))
  await insertCommission(db, {
    partnerId: referral.partnerId,
    referralId: referral._id,
    customerUserId: userId,
    customerEmail: str(get(invoice, 'customer_email')),
    type,
    status: 'pending',
    grossPayment: eur(gross),
    commission: eur(computeCommissionCents(gross)),
    paymentDate,
    releaseDate: releaseDateFrom(paymentDate),
    statementId: null,
    stripe: {
      invoiceId,
      paymentIntentId: readInvoicePaymentIntent(invoice),
      chargeId: readInvoiceChargeId(invoice),
      reference: invoiceId ?? `${userId.toHexString()}:${type}`,
    },
  })
}

/** Commissions without any Stripe id, matched by customer + exact amount (v1 fallback). */
async function matchRefundByCustomer(db: Db, charge: unknown): Promise<Commission[]> {
  const customerId = idOf(get(charge, 'customer'))
  if (!customerId) return []
  const sub = await db.collection<Subscription>('subscriptions').findOne({ stripeCustomerId: customerId }, { projection: { userId: 1 } })
  if (!sub) return []
  return db
    .collection<Commission>('commissions')
    .find({
      customerUserId: sub.userId,
      type: { $ne: 'refund_adjustment' },
      'stripe.chargeId': null,
      'stripe.invoiceId': null,
      'stripe.paymentIntentId': null,
      'grossPayment.amount': num(get(charge, 'amount')) ?? 0,
    })
    .toArray()
}

/**
 * charge.refunded / charge.dispute.created → cancel or pro-rate a not-yet-settled
 * commission, or book a negative refund_adjustment (delta only) on a settled one.
 */
export async function recordRefund(db: Db, charge: unknown): Promise<void> {
  const chargeId = str(get(charge, 'id'))
  if (!chargeId) return
  const invoiceId = readChargeInvoiceId(charge)
  const paymentIntent = idOf(get(charge, 'payment_intent'))
  const ors: Record<string, string>[] = [{ 'stripe.chargeId': chargeId }]
  if (invoiceId) ors.push({ 'stripe.invoiceId': invoiceId })
  if (paymentIntent) ors.push({ 'stripe.paymentIntentId': paymentIntent })

  const col = db.collection<Commission>('commissions')
  let matches = await col.find({ $or: ors, type: { $ne: 'refund_adjustment' } }).toArray()
  if (matches.length === 0) matches = await matchRefundByCustomer(db, charge)
  if (matches.length === 0) return

  const chargeCents = num(get(charge, 'amount')) ?? 0
  const ratio = refundRatio(chargeCents, num(get(charge, 'amount_refunded')) ?? 0)
  const refundId = latestRefundId(charge)

  for (const commission of matches) {
    const basis = chargeCents > 0 ? chargeCents : commission.grossPayment.amount
    if (!commission.statementId) {
      if (commission.status === 'reversed') continue
      if (ratio >= 1) {
        await col.updateOne({ _id: commission._id }, { $set: { status: 'reversed', updatedAt: new Date() } })
        log('commission reversed by refund', { id: commission._id.toHexString() })
        continue
      }
      // Partial refund before payout: pro-rate, derived from the charge itself so a second
      // partial refund re-derives the value instead of compounding.
      const remaining = remainingGrossCents(basis, ratio)
      await col.updateOne(
        { _id: commission._id },
        { $set: { 'grossPayment.amount': remaining, 'commission.amount': computeCommissionCents(remaining), updatedAt: new Date() } },
      )
      log('commission pro-rated by partial refund', { id: commission._id.toHexString(), remaining })
      continue
    }

    // Already on a statement → net the DELTA out on the next credit note.
    const entitledGross = remainingGrossCents(basis, ratio)
    const entitledCommission = computeCommissionCents(entitledGross)
    const prior = await col
      .find({ type: 'refund_adjustment', 'stripe.chargeId': chargeId, customerUserId: commission.customerUserId })
      .toArray()
    const booked = prior.reduce(
      (acc, a) => ({ commission: acc.commission + a.commission.amount, gross: acc.gross + a.grossPayment.amount }),
      { commission: commission.commission.amount, gross: commission.grossPayment.amount },
    )
    const deltaCommission = entitledCommission - booked.commission
    const deltaGross = entitledGross - booked.gross
    if (deltaCommission >= 0) {
      log('refund already fully adjusted — nothing to book', { forCommission: commission._id.toHexString() })
      continue
    }
    const now = new Date()
    const type: CommissionType = 'refund_adjustment'
    const inserted = await insertCommission(db, {
      partnerId: commission.partnerId,
      referralId: commission.referralId,
      customerUserId: commission.customerUserId,
      customerEmail: commission.customerEmail,
      type,
      status: 'released',
      grossPayment: eur(deltaGross),
      commission: eur(deltaCommission),
      paymentDate: now,
      releaseDate: now,
      statementId: null,
      stripe: { invoiceId: commission.stripe.invoiceId, paymentIntentId: null, chargeId, reference: `${chargeId}:refund_adj:${refundId}` },
    })
    log(inserted ? 'refund adjustment booked' : 'refund adjustment NOT booked — duplicate', { deltaCommission })
  }
}
