/**
 * Post-checkout verification (ports of v1 verify-checkout and verify-checkout-fallback).
 * The success page calls these so access is granted even when the webhook is late; both
 * write through the same idempotent helpers as the webhook, so nothing is counted twice.
 */
import type { User } from '@/db/schemas/users'
import { classifyProduct } from '@/server/entitlements'
import { requireStripePort, type BillingDeps } from './ports'
import { recordPurchaseOnce, setStripeCustomerId, upsertSubscription } from './records'
import { get, idOf, metadata, num, str } from './shapes'

export interface VerifyResult {
  success: boolean
  mode?: 'payment' | 'subscription'
  planType?: string
  message?: string
  /** True when the session belongs to another user (HTTP 403). */
  forbidden?: boolean
  /** Verified session only: what was charged, for the ChatGPT Ads browser event (same id as the server event). */
  conversion?: { sessionId: string; amount: number; currency: string }
}

type Caller = Pick<User, '_id' | 'email'>

const settled = (session: unknown) => {
  const s = str(get(session, 'payment_status'))
  return s === 'paid' || s === 'no_payment_required'
}

/** Records the session's purchase / subscription for `user` (shared by both flows). */
async function recordSession(deps: BillingDeps, user: Caller, session: unknown, customerId: string | null, planType: string | undefined) {
  const stripe = requireStripePort(deps)
  const sessionId = str(get(session, 'id'))!
  const lineItem = get(session, 'line_items', 'data', 0)
  const priceId = idOf(get(lineItem, 'price'))
  const productId = idOf(get(lineItem, 'price', 'product'))
  const mode = str(get(session, 'mode'))

  if (mode === 'payment' && productId) {
    await recordPurchaseOnce(deps.db, {
      userId: user._id,
      stripePaymentIntentId: idOf(get(session, 'payment_intent')),
      stripeCheckoutSessionId: sessionId,
      stripeProductId: productId,
      stripePriceId: priceId ?? '',
      amount: num(get(session, 'amount_total')) ?? 0,
      currency: str(get(session, 'currency')) ?? 'eur',
      status: 'completed',
    })
  }

  const subscriptionId = idOf(get(session, 'subscription'))
  if (mode === 'subscription' && subscriptionId) {
    // Price/product from the subscription ITEM: a trial checkout's line_items[0] is the fee.
    const subscription = await stripe.subscriptions.retrieve(subscriptionId, { expand: ['items.data'] })
    await upsertSubscription(deps.db, subscription, user._id)

    // The trial fee as a revenue record, keyed on the first invoice id (same key as the
    // webhook). `?? 0`: a 100 % coupon collects nothing and writes nothing.
    const fee = num(get(session, 'amount_total')) ?? 0
    if (planType === 'trial' && fee > 0) {
      await recordPurchaseOnce(deps.db, {
        userId: user._id,
        stripePaymentIntentId: idOf(get(subscription, 'latest_invoice')),
        stripeCheckoutSessionId: sessionId,
        stripeProductId: productId ?? '',
        stripePriceId: priceId ?? '',
        amount: fee,
        currency: str(get(session, 'currency')) ?? 'eur',
        status: 'completed',
      })
    }
  }
  if (customerId) await setStripeCustomerId(deps.db, user._id, customerId)
}

/** v1 verify-checkout: verify one session id (from the success URL). */
export async function verifyCheckout(deps: BillingDeps, user: Caller, sessionId: string): Promise<VerifyResult> {
  const stripe = requireStripePort(deps)
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['line_items', 'subscription', 'payment_intent'] })

  // Ownership: a replayed foreign session id must not be booked onto this account. Every
  // session this site creates carries user_id; one without it (a Payment Link, a session
  // made in the Stripe dashboard) belongs to nobody here and is not booked by id.
  const owner = metadata(session).user_id
  const legacy = (user as { legacyId?: string }).legacyId
  if (!owner || (owner !== user._id.toHexString() && owner !== legacy)) {
    return { success: false, forbidden: true, message: 'Session does not belong to this user' }
  }
  if (!settled(session)) return { success: false, message: 'Payment not completed' }

  let customerId = idOf(get(session, 'customer'))
  const email = str(get(session, 'customer_details', 'email'))
  if (!customerId && email) {
    const found = await stripe.customers.list({ email, limit: 1 })
    customerId = str(get(found.data[0], 'id'))
    if (!customerId) {
      const created = await stripe.customers.create({
        email,
        name: str(get(session, 'customer_details', 'name')) ?? undefined,
        metadata: { user_id: user._id.toHexString() },
      })
      customerId = str(get(created, 'id'))
    }
  }

  const planType = metadata(session).plan_type
  await recordSession(deps, user, session, customerId, planType)
  const amount = num(get(session, 'amount_total')) ?? 0
  return {
    success: true,
    mode: str(get(session, 'mode')) as VerifyResult['mode'],
    planType,
    ...(amount > 0 ? { conversion: { sessionId, amount, currency: str(get(session, 'currency')) ?? 'eur' } } : {}),
  }
}

/** v1 verify-checkout-fallback: the newest settled session of the user's Stripe customer. */
export async function verifyCheckoutFallback(deps: BillingDeps, user: Caller): Promise<VerifyResult> {
  const stripe = requireStripePort(deps)
  const customers = await stripe.customers.list({ email: user.email, limit: 1 })
  const customerId = str(get(customers.data[0], 'id'))
  if (!customerId) return { success: false, message: 'No Stripe customer found' }

  const sessions = await stripe.checkout.sessions.list({ customer: customerId, limit: 5, expand: ['data.line_items', 'data.subscription'] })
  const paid = sessions.data.find(settled)
  if (!paid) return { success: false, message: 'No recent paid checkout found' }

  // Sessions of a shared customer must still belong to this user.
  const owner = metadata(paid).user_id
  if (!owner || (owner !== user._id.toHexString() && owner !== (user as { legacyId?: string }).legacyId)) {
    return { success: false, message: 'No recent paid checkout found' }
  }

  const productId = idOf(get(paid, 'line_items', 'data', 0, 'price', 'product'))
  const tier = classifyProduct(productId)
  const planType = tier !== 'unknown' ? tier : metadata(paid).plan_type || 'single'
  await recordSession(deps, user, paid, customerId, planType)
  return { success: true, mode: str(get(paid, 'mode')) as VerifyResult['mode'], planType }
}
