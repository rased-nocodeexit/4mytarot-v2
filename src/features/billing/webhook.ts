/**
 * Stripe webhook event handling (port of v1 supabase/functions/stripe-webhook). The route
 * at /api/stripe-webhook verifies the signature and calls handleStripeEvent; this module
 * only needs a db and (optionally) the Stripe API, so it is tested with fixture events.
 *
 * Every handler is idempotent (Stripe delivers at least once); processed event ids are
 * also recorded in `stripeEvents` so an exact redelivery is acknowledged without work.
 * Affiliate hooks are wrapped so they can never fail the revenue path.
 */
import type { Db } from 'mongodb'
import { recordCheckoutAttribution, recordInvoiceCommission, recordRefund, recordSubscriptionAttribution } from '@/features/affiliate/ledger'
import { sendConversion, subscriptionCreatedEvent, subscriptionRenewedEvent } from '@/features/ads/openai/conversions'
import { META } from '@/features/ads/openai/shared'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { STRIPE_PLANS, type PlanType } from './catalog'
import { claimCouponUse, releaseCouponReservation, resolveCouponId } from './coupons'
import type { BillingDeps } from './ports'
import {
  findSubscriptionRow,
  recordPurchaseOnce,
  resolveUserId,
  revokePurchasesForCharge,
  setStripeCustomerId,
  upsertSubscription,
  userIdForCustomer,
} from './records'
import { get, idOf, metadata, num, purchaseKeyForInvoice, readChargeInvoiceId, readInvoiceSubscriptionId, readInvoiceSubscriptionMetadata, str, type Obj } from './shapes'

export const HANDLED_EVENTS = [
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.expired',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'invoice.paid',
  'invoice.payment_succeeded',
  'charge.refunded',
  'charge.dispute.created',
] as const

interface StripeEventDoc {
  _id: string
  type: string
  processedAt: Date
}

const log = (msg: string, details?: unknown) => console.log(`[STRIPE-WEBHOOK] ${msg}${details ? ` - ${JSON.stringify(details)}` : ''}`)

async function affiliate(step: string, fn: () => Promise<void>) {
  try {
    await fn()
  } catch (error) {
    console.error(`[AFFILIATE] ${step} failed: ${String(error)}`)
  }
}

export type WebhookOutcome = 'processed' | 'ignored' | 'duplicate'

export async function handleStripeEvent(event: { id?: string; type: string; data: { object: unknown } }, deps: BillingDeps): Promise<WebhookOutcome> {
  const { db } = deps
  if (!(HANDLED_EVENTS as readonly string[]).includes(event.type)) return 'ignored'
  const events = db.collection<StripeEventDoc>('stripeEvents')
  if (event.id && (await events.findOne({ _id: event.id }, { projection: { _id: 1 } }))) return 'duplicate'

  const object = event.data.object
  switch (event.type) {
    // For SEPA / Klarna / Sofort `completed` arrives unpaid and the handler defers;
    // async_payment_succeeded fires once the funds clear. Same idempotent handler.
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      await handleCheckoutSessionCompleted(object, deps)
      break
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted':
      await handleSubscriptionUpdated(object, deps)
      break
    case 'invoice.paid':
    case 'invoice.payment_succeeded':
      await handleInvoicePaid(object, deps)
      break
    case 'charge.refunded':
      await revokePurchasesForCharge(db, object, 'refund')
      await endSubscriptionForCharge(object, deps, 'refund')
      await affiliate('refund handling', () => recordRefund(db, object))
      break
    case 'charge.dispute.created':
      await handleDisputeCreated(object, deps)
      break
    case 'checkout.session.expired':
      await handleSessionExpired(object, db)
      break
  }

  if (event.id) {
    await events.updateOne({ _id: event.id }, { $setOnInsert: { type: event.type, processedAt: new Date() } }, { upsert: true })
  }
  return 'processed'
}

async function lineItemOf(session: unknown, deps: BillingDeps): Promise<{ priceId: string; productId: string } | null> {
  const id = str(get(session, 'id'))
  if (deps.stripe && id) {
    try {
      const items = await deps.stripe.checkout.sessions.listLineItems(id, { limit: 1 })
      const price = get(items.data[0], 'price')
      const priceId = idOf(price)
      const productId = idOf(get(price, 'product'))
      if (priceId && productId) return { priceId, productId }
    } catch (error) {
      log('listLineItems failed, using the plan from metadata', { error: String(error) })
    }
  }
  const plan = STRIPE_PLANS[metadata(session).plan_type as PlanType]
  return plan ? { priceId: plan.priceId, productId: plan.productId } : null
}

export async function handleCheckoutSessionCompleted(session: unknown, deps: BillingDeps): Promise<void> {
  const { db } = deps
  const md = metadata(session)
  const sessionId = str(get(session, 'id'))
  const userId = await resolveUserId(db, md.user_id)
  if (!userId || !sessionId) {
    console.error('[STRIPE-WEBHOOK] No (known) user_id in session metadata')
    return
  }
  const customer = get(session, 'customer')
  if (typeof customer === 'string') await setStripeCustomerId(db, userId, customer)

  // Delayed-notification methods arrive with payment_status 'unpaid' and may still fail;
  // 'no_payment_required' is the €0 case (100 % coupon) and IS settled.
  const paymentStatus = str(get(session, 'payment_status'))
  if (paymentStatus !== 'paid' && paymentStatus !== 'no_payment_required') {
    log(`Session ${sessionId} is ${paymentStatus} — deferring until async payment succeeds`)
    return
  }

  // Confirm the coupon use (normally finds the reservation create-checkout made).
  const couponId = await resolveCouponId(db, md.coupon_id)
  let couponCapExceeded = false
  if (couponId) {
    const uses = await claimCouponUse(db, couponId, sessionId, userId)
    if (uses === null) {
      couponCapExceeded = true
      console.error(`[STRIPE-WEBHOOK] Coupon ${couponId.toHexString()} is exhausted — session ${sessionId} does not grant access`)
    }
  }

  if (str(get(session, 'mode')) === 'payment') {
    const item = await lineItemOf(session, deps)
    if (item) {
      await recordPurchaseOnce(db, {
        userId,
        stripePaymentIntentId: idOf(get(session, 'payment_intent')),
        stripeCheckoutSessionId: sessionId,
        stripeProductId: item.productId,
        stripePriceId: item.priceId,
        amount: num(get(session, 'amount_total')) ?? 0,
        currency: str(get(session, 'currency')) ?? 'eur',
        // An over-cap redemption is recorded but grants nothing ('pending').
        status: couponCapExceeded ? 'pending' : 'completed',
      })
    }
  }

  if (couponCapExceeded) return
  await affiliate('checkout attribution', () => recordCheckoutAttribution(db, session, { userId, couponId }))

  // ChatGPT Ads: the first paid subscription checkout (same event id as the success page's pixel event).
  if (str(get(session, 'mode')) === 'subscription') {
    const locale = isLocale(md.language ?? '') ? (md.language as Parameters<typeof href>[0]) : 'de'
    await sendConversion(
      deps.ads,
      subscriptionCreatedEvent({
        sessionId,
        planType: md.plan_type,
        amountCents: num(get(session, 'amount_total')),
        currency: str(get(session, 'currency')),
        metadata: md,
        sourceUrl: absoluteUrl(href(locale, { key: 'checkoutSuccess' })),
        now: deps.now?.() ?? new Date(),
      }),
    )
  }
}

export async function handleSubscriptionUpdated(event: unknown, deps: BillingDeps): Promise<void> {
  const { db } = deps
  // Stripe does not deliver events in order: a retried "active" update arriving after the
  // "deleted" one would bring a cancelled subscription back. The current state is read
  // from Stripe instead of trusting the event body (the body is used only without a key).
  let subscription = event
  const subscriptionId = str(get(event, 'id'))
  if (deps.stripe && subscriptionId) {
    try {
      const fresh = await deps.stripe.subscriptions.retrieve(subscriptionId)
      if (str(get(fresh, 'id')) === subscriptionId) subscription = fresh
    } catch (error) {
      console.error(`[STRIPE-WEBHOOK] Could not re-read subscription ${subscriptionId}, using the event body: ${String(error)}`)
    }
  }
  const md = metadata(subscription)
  const userId = (await resolveUserId(db, md.user_id)) ?? (await userIdForCustomer(db, idOf(get(subscription, 'customer'))))
  if (!userId) {
    console.error(`[STRIPE-WEBHOOK] Could not find user for customer ${idOf(get(subscription, 'customer'))}`)
    return
  }
  if (!get(subscription, 'items', 'data', 0)) {
    console.error(`[STRIPE-WEBHOOK] Subscription ${str(get(subscription, 'id'))} arrived with no items`)
    return
  }
  await upsertSubscription(db, subscription, userId)
  const couponId = await resolveCouponId(db, md.coupon_id)
  await affiliate('subscription attribution', () => recordSubscriptionAttribution(db, subscription, { userId, couponId }))
}

export async function handleInvoicePaid(invoice: unknown, deps: BillingDeps): Promise<void> {
  const { db } = deps
  const subscriptionId = readInvoiceSubscriptionId(invoice)
  if (!subscriptionId) return // one-off invoices are recorded from checkout.session.completed
  const amount = num(get(invoice, 'amount_paid')) ?? 0
  const invoiceId = str(get(invoice, 'id'))
  if (amount <= 0 || !invoiceId) return // the €0 invoice Stripe issues when a trial starts

  let row = await findSubscriptionRow(db, subscriptionId)
  // The first invoice can beat customer.subscription.created: fetch and store it.
  if (!row && deps.stripe) {
    try {
      await handleSubscriptionUpdated(await deps.stripe.subscriptions.retrieve(subscriptionId), deps)
      row = await findSubscriptionRow(db, subscriptionId)
    } catch (error) {
      console.error(`[STRIPE-WEBHOOK] Could not retrieve subscription ${subscriptionId}: ${String(error)}`)
    }
  }
  if (!row) {
    console.error(`[STRIPE-WEBHOOK] invoice.paid for unknown subscription ${subscriptionId} — not recorded`)
    return
  }

  await recordPurchaseOnce(db, {
    userId: row.userId,
    stripePaymentIntentId: purchaseKeyForInvoice(invoiceId),
    stripeCheckoutSessionId: null,
    stripeProductId: row.stripeProductId,
    stripePriceId: row.stripePriceId,
    amount,
    currency: str(get(invoice, 'currency')) ?? 'eur',
    status: 'completed',
  })
  await affiliate('invoice commission', () => recordInvoiceCommission(db, invoice, row, deps.now?.() ?? new Date()))

  // ChatGPT Ads: renewals are counted apart from the first paid checkout.
  let subMeta = readInvoiceSubscriptionMetadata(invoice)
  // Older API versions omit subscription_details on the invoice: read the subscription itself.
  if (deps.ads && deps.stripe && !subMeta[META.consent]) {
    try {
      subMeta = { ...subMeta, ...metadata(await deps.stripe.subscriptions.retrieve(subscriptionId)) }
    } catch (error) {
      console.error(`[OPENAI-ADS] could not read subscription ${subscriptionId}: ${String(error)}`)
    }
  }
  await sendConversion(
    deps.ads,
    subscriptionRenewedEvent({
      invoiceId,
      billingReason: str(get(invoice, 'billing_reason')),
      planType: subMeta.plan_type,
      amountCents: amount,
      currency: str(get(invoice, 'currency')),
      metadata: subMeta,
      now: deps.now?.() ?? new Date(),
    }),
  )
}

async function handleDisputeCreated(dispute: unknown, deps: BillingDeps): Promise<void> {
  const chargeId = idOf(get(dispute, 'charge'))
  if (!chargeId) return
  // The dispute carries no invoice reference: fetch the charge (or use an expanded one).
  let charge: unknown = get(dispute, 'charge')
  if (!charge || typeof charge === 'string') {
    if (!deps.stripe) {
      console.error(`[STRIPE-WEBHOOK] Dispute on ${chargeId}: Stripe not configured, cannot resolve the charge`)
      return
    }
    try {
      charge = await deps.stripe.charges.retrieve(chargeId)
    } catch (error) {
      console.error(`[STRIPE-WEBHOOK] Could not retrieve disputed charge ${chargeId}: ${String(error)}`)
      return
    }
  }
  await revokePurchasesForCharge(deps.db, charge, 'dispute')
  await endSubscriptionForCharge(charge, deps, 'dispute')
  // recordRefund falls back to the full charge amount when amount_refunded is 0.
  await affiliate('dispute handling', () => recordRefund(deps.db, charge as Obj))
}

/**
 * A fully refunded or disputed subscription payment ends the subscription: cancelled in
 * Stripe (no further charges) and closed here at once (no access until the period ends).
 * Partial refunds (goodwill) keep it. One-time payments have no invoice and are left to
 * revokePurchasesForCharge.
 */
async function endSubscriptionForCharge(charge: unknown, deps: BillingDeps, kind: 'refund' | 'dispute'): Promise<void> {
  if (kind === 'refund') {
    const amount = num(get(charge, 'amount')) ?? 0
    const refunded = num(get(charge, 'amount_refunded')) ?? 0
    if (get(charge, 'refunded') !== true && !(amount > 0 && refunded >= amount)) return
  }
  const invoiceId = readChargeInvoiceId(charge)
  if (!invoiceId || !deps.stripe) return
  let subscriptionId: string | null = null
  try {
    subscriptionId = readInvoiceSubscriptionId(await deps.stripe.invoices.retrieve(invoiceId))
  } catch (error) {
    console.error(`[STRIPE-WEBHOOK] Could not read invoice ${invoiceId} of a ${kind}: ${String(error)}`)
    return
  }
  if (!subscriptionId) return
  const now = new Date()
  await deps.db
    .collection('subscriptions')
    .updateOne({ stripeSubscriptionId: subscriptionId, status: { $ne: 'canceled' } }, { $set: { status: 'canceled', updatedAt: now } })
  try {
    await deps.stripe.subscriptions.cancel(subscriptionId)
    log(`Cancelled subscription ${subscriptionId} after a ${kind}`)
  } catch (error) {
    // Already cancelled in Stripe, or Stripe unreachable: the row is closed either way.
    console.error(`[STRIPE-WEBHOOK] Could not cancel subscription ${subscriptionId} after a ${kind}: ${String(error)}`)
  }
}

async function handleSessionExpired(session: unknown, db: Db): Promise<void> {
  const couponId = await resolveCouponId(db, metadata(session).coupon_id)
  const sessionId = str(get(session, 'id'))
  if (!couponId || !sessionId) return
  if (await releaseCouponReservation(db, couponId, sessionId)) log(`Released coupon reservation for expired session ${sessionId}`)
}
