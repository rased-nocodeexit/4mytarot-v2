/**
 * Stripe Checkout session creation (port of v1 create-checkout): trial (€1.99 fee + 7-day
 * trial, then monthly), monthly, yearly, single premium reading; app coupons incl.
 * partner codes (one single-use Stripe coupon per checkout); affiliate attribution via
 * session + subscription metadata; locale-aware success/cancel URLs. No
 * payment_method_types are set, so the Dashboard's automatic methods (card, Klarna,
 * Sofort, SEPA …) apply exactly as in v1.
 */
import type { ObjectId } from 'mongodb'
import { META, cleanRef } from '@/features/ads/openai/shared'
import type { Product } from '@/features/session/client'
import type { User } from '@/db/schemas/users'
import type { Locale } from '@/routes/locales'
import { STRIPE_PLANS, TRIAL_PERIOD_DAYS, planTypeFor, safeCancelPath, stripeLocale, subscriptionMetadataType } from './catalog'
import { checkCouponCode, claimCouponUse, dropCouponClaim, releaseCouponReservation, userCouponUses } from './coupons'
import { requireStripePort, type BillingDeps } from './ports'
import { get, str, type Obj } from './shapes'

export class CheckoutError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    /** v1 user-facing text (German, as v1 sent it). */
    readonly userMessage?: string,
  ) {
    super(code)
    this.name = 'CheckoutError'
  }
}

/**
 * past_due and unpaid block too: Stripe keeps retrying a failed renewal for weeks and the
 * subscription resumes on success, so a second checkout would bill twice. `incomplete` is
 * not blocked — Checkout itself creates that state while SCA/3DS is pending.
 */
const BLOCKING_STATUSES = ['active', 'trialing', 'past_due', 'unpaid'] as const

export interface CreateCheckoutInput {
  product: Product
  locale: Locale
  coupon?: string | null
  cancelPath?: string | null
  /** Absolute origin for the return URLs, e.g. https://4mytarot.com */
  origin: string
  /** Localised paths from the route registry. */
  successPath: string
  pricesPath: string
  /** ChatGPT Ads: marketing consent + click/browser ids, carried in the Stripe metadata. */
  ads?: { consent: boolean; oppref?: string | null; obref?: string | null } | null
}

/** Stripe metadata for the ChatGPT Ads conversion: only with marketing consent, ids capped by cleanRef. */
export function adsMetadata(ads: CreateCheckoutInput['ads']): Record<string, string> {
  if (!ads?.consent) return {}
  const oppref = cleanRef(ads.oppref)
  const obref = cleanRef(ads.obref)
  return { [META.consent]: '1', ...(oppref ? { [META.oppref]: oppref } : {}), ...(obref ? { [META.obref]: obref } : {}) }
}

export async function createCheckout(deps: BillingDeps, user: Pick<User, '_id' | 'email'> & Partial<Pick<User, 'stripeCustomerId'>>, input: CreateCheckoutInput): Promise<{ url: string; sessionId: string }> {
  const planType = planTypeFor(input.product)
  const plan = STRIPE_PLANS[planType]
  if (!plan) throw new CheckoutError('invalid_plan', 400)

  // Validate the coupon (silently ignored when invalid, like v1).
  let coupon: { id: ObjectId; code: string; type: 'percent' | 'amount'; value: number; amountCents: number; perUser: number | null } | null = null
  if (input.coupon) {
    const check = await checkCouponCode(deps.db, input.coupon)
    const perUser = check.valid ? (check.coupon.maxUsesPerUser ?? null) : null
    // A code limited per person that this account already used is refused openly (not dropped silently).
    if (check.valid && perUser !== null && (await userCouponUses(deps.db, check.coupon._id, user._id)) >= perUser) {
      throw new CheckoutError('coupon_used', 409, 'Du hast diesen Rabattcode bereits eingelöst. Bitte versuche es ohne Code erneut.')
    }
    if (check.valid) {
      coupon = {
        perUser,
        id: check.coupon._id,
        code: check.coupon.code,
        type: check.discountType,
        value: check.discountValue,
        amountCents: check.coupon.discountAmount?.amount ?? 0,
      }
    }
  }

  const stripe = requireStripePort(deps)

  // The customer stored on the account first; by e-mail only for accounts without one.
  const customerId = user.stripeCustomerId || str(get((await stripe.customers.list({ email: user.email, limit: 1 })).data[0], 'id'))

  // One trial per person: not for anyone who already had a subscription (trial or paid).
  if (planType === 'trial') {
    const hadSubscription =
      Boolean(await deps.db.collection('subscriptions').findOne({ userId: user._id }, { projection: { _id: 1 } })) ||
      (customerId ? (await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 1 })).data.length > 0 : false)
    if (hadSubscription) throw new CheckoutError('trial_used', 409, 'Die Testphase kann nur einmal genutzt werden. Bitte wähle ein Monats- oder Jahresabo.')
  }

  if (plan.mode === 'subscription' && customerId) {
    const results = await Promise.all(BLOCKING_STATUSES.map((status) => stripe.subscriptions.list({ customer: customerId, status, limit: 1 })))
    if (results.some((r) => r.data.length > 0)) {
      throw new CheckoutError(
        'already_subscribed',
        409,
        'Du hast bereits ein aktives Abo. Bitte verwalte oder ändere es über das Kundenportal in deinem Profil.',
      )
    }
  }

  const origin = input.origin.replace(/\/$/, '')
  const successUrl = `${origin}${input.successPath}?session_id={CHECKOUT_SESSION_ID}`
  const cancelUrl = `${origin}${safeCancelPath(input.cancelPath, input.locale, input.pricesPath)}`

  // One Stripe coupon per checkout, redeemable exactly once.
  let stripeCouponId: string | null = null
  if (coupon) {
    const params: Obj = { name: `Rabattcode: ${coupon.code}`, duration: 'once', max_redemptions: 1 }
    if (coupon.type === 'percent') params.percent_off = coupon.value
    else {
      params.amount_off = coupon.amountCents
      params.currency = 'eur'
    }
    try {
      stripeCouponId = str(get(await stripe.coupons.create(params), 'id'))
    } catch (error) {
      console.error('[CREATE-CHECKOUT] Error creating Stripe coupon', String(error)) // continue without discount (v1)
    }
  }

  const lineItems = planType === 'trial' ? [{ price: plan.trialFeePrice, quantity: 1 }, { price: plan.priceId, quantity: 1 }] : [{ price: plan.priceId, quantity: 1 }]
  const userId = user._id.toHexString()
  const couponMeta = { coupon_id: coupon?.id.toHexString() ?? '', coupon_code: coupon?.code ?? '' }
  const adsMeta = adsMetadata(input.ads)

  const params: Obj = {
    customer: customerId ?? undefined,
    customer_email: customerId ? undefined : user.email,
    line_items: lineItems,
    mode: plan.mode,
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { user_id: userId, plan_type: planType, language: input.locale, ...couponMeta, ...adsMeta },
    locale: stripeLocale(input.locale),
  }
  if (plan.mode === 'subscription') {
    params.subscription_data = {
      metadata: { subscription_type: subscriptionMetadataType(planType), plan_type: planType, user_id: userId, ...couponMeta, ...adsMeta },
      ...(planType === 'trial' ? { trial_period_days: TRIAL_PERIOD_DAYS } : {}),
    }
  }
  if (stripeCouponId) {
    params.discounts = [{ coupon: stripeCouponId }]
    // A reserved coupon use comes back when the session expires: keep that short (Stripe's
    // minimum is 30 minutes; the default of 24 h let one account block a limited code).
    params.expires_at = Math.floor(Date.now() / 1000) + 31 * 60
  }
  else if (plan.mode === 'subscription') params.allow_promotion_codes = true

  const session = await stripe.checkout.sessions.create(params)
  const sessionId = str(get(session, 'id'))
  const url = str(get(session, 'url'))
  if (!sessionId || !url) throw new CheckoutError('checkout_failed', 502)

  // Reserve the redemption against this session (closes the max_uses race).
  if (coupon) {
    let uses: number | null = null
    let failed = false
    try {
      uses = await claimCouponUse(deps.db, coupon.id, sessionId, user._id)
    } catch (error) {
      failed = true
      console.error('[CREATE-CHECKOUT] Coupon reservation failed', String(error))
    }
    // Two checkouts at once could both pass the per-person check above: the later claim gives way.
    if (!failed && uses !== null && coupon.perUser !== null && (await userCouponUses(deps.db, coupon.id, user._id)) > coupon.perUser) {
      await releaseCouponReservation(deps.db, coupon.id, sessionId).catch(() => {})
      await stripe.checkout.sessions.expire(sessionId).catch(() => {})
      throw new CheckoutError('coupon_used', 409, 'Du hast diesen Rabattcode bereits eingelöst. Bitte versuche es ohne Code erneut.')
    }
    if (failed || uses === null) {
      await dropCouponClaim(deps.db, coupon.id, sessionId).catch(() => {})
      try {
        await stripe.checkout.sessions.expire(sessionId)
      } catch (error) {
        console.error('[CREATE-CHECKOUT] Could not expire session after failed reservation', String(error))
      }
      throw failed
        ? new CheckoutError('coupon_reservation_failed', 409, 'Der Rabattcode konnte gerade nicht geprüft werden. Bitte versuche es erneut.')
        : new CheckoutError('coupon_exhausted', 409, 'Dieser Rabattcode ist bereits vollständig eingelöst. Bitte versuche es ohne Code erneut.')
    }
  }

  return { url, sessionId }
}
