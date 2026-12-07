/**
 * Subscriptions, purchases, coupons and coupon redemptions, shaped exactly as the Stripe
 * webhook writes them (features/billing/records.ts): invoices are purchases keyed by the
 * invoice id, one-off checkouts by session + payment intent, trial fees are revenue only.
 * getEntitlements() is the yardstick: premium = active/trialing subscription or an unused
 * completed purchase of a single/premium product.
 */
import type { ObjectId } from 'mongodb'
import { couponRedemptionSchema, couponSchema, purchaseSchema, subscriptionSchema, type Coupon, type Purchase, type Subscription } from '../../src/db/schemas/commerce'
import type { User } from '../../src/db/schemas/users'
import { STRIPE_PLANS, subscriptionTypeFor } from '../../src/features/billing/catalog'
import { classifyProduct } from '../../src/server/entitlements'
import { note, user, type SeedContext } from './context'
import { DAY, addMonths, ago, demoId, insertValidated, later } from './lib'

export type PlanKind = 'monthly' | 'yearly'

export const PRODUCTS = {
  trialFee: { productId: STRIPE_PLANS.trial.productId, priceId: STRIPE_PLANS.trial.trialFeePrice!, amount: 199 },
  premium: { productId: STRIPE_PLANS.premium.productId, priceId: STRIPE_PLANS.premium.priceId, amount: 399 },
  /** Legacy "Einzellesung Basis" (v1, 9.90 €) — still a granting tier. */
  single: { productId: 'prod_TpoOK1iz8Mmikc', priceId: 'price_1QxLegacySingle990EUR', amount: 990 },
  monthly: { productId: STRIPE_PLANS.monthly.productId, priceId: STRIPE_PLANS.monthly.priceId, amount: 990 },
  yearly: { productId: STRIPE_PLANS.yearly.productId, priceId: STRIPE_PLANS.yearly.priceId, amount: 7490 },
} as const

/** Collected and validated at the end of the run. */
export interface CommerceDocs {
  subscriptions: Subscription[]
  purchases: Purchase[]
  coupons: Coupon[]
  redemptions: { _id: ObjectId; couponId: ObjectId; userId: ObjectId | null; stripeCheckoutSessionId: string | null; createdAt: Date }[]
}

export const commerce: CommerceDocs = { subscriptions: [], purchases: [], coupons: [], redemptions: [] }

export const stripeIds = (ctx: SeedContext) => ({
  checkout: () => `cs_test_a1${ctx.rng.alnum(56)}`,
  paymentIntent: () => `pi_3Q${ctx.rng.alnum(22)}`,
  invoice: () => `in_1Q${ctx.rng.alnum(22)}`,
  subscription: () => `sub_1Q${ctx.rng.alnum(22)}`,
  charge: () => `ch_3Q${ctx.rng.alnum(22)}`,
})

/** A one-off checkout payment (premium reading, legacy single reading, trial fee). */
export function oneOff(
  ctx: SeedContext,
  key: string,
  u: User,
  product: keyof typeof PRODUCTS,
  at: Date,
  opts: { amount?: number; usedAt?: Date | null; status?: string; checkoutSessionId?: string } = {},
): Purchase {
  const ids = stripeIds(ctx)
  const p = PRODUCTS[product]
  const doc: Purchase = {
    _id: demoId(`purchase:${key}`, at),
    userId: u._id,
    price: { amount: opts.amount ?? p.amount, currency: 'eur' },
    status: opts.status ?? 'completed',
    stripeCheckoutSessionId: opts.checkoutSessionId ?? ids.checkout(),
    stripePaymentIntentId: ids.paymentIntent(),
    stripePriceId: p.priceId,
    stripeProductId: p.productId,
    usedAt: opts.usedAt ?? null,
    createdAt: at,
    updatedAt: opts.usedAt ?? at,
  }
  commerce.purchases.push(doc)
  return doc
}

/** A paid subscription invoice (webhook invoice.paid: product/price of the subscription, key = invoice id). */
export function invoice(ctx: SeedContext, key: string, sub: Subscription, at: Date, opts: { amount?: number; status?: string } = {}): Purchase {
  const tier = classifyProduct(sub.stripeProductId) === 'yearly' ? 'yearly' : 'monthly'
  const doc: Purchase = {
    _id: demoId(`purchase:${key}`, at),
    userId: sub.userId,
    price: { amount: opts.amount ?? PRODUCTS[tier].amount, currency: 'eur' },
    status: opts.status ?? 'completed',
    stripeCheckoutSessionId: null,
    stripePaymentIntentId: stripeIds(ctx).invoice(),
    stripePriceId: sub.stripePriceId,
    stripeProductId: sub.stripeProductId,
    usedAt: opts.status === 'refunded' ? at : null,
    createdAt: at,
    updatedAt: at,
  }
  commerce.purchases.push(doc)
  return doc
}

export function subscription(
  ctx: SeedContext,
  key: string,
  u: User,
  plan: PlanKind,
  start: Date,
  status: string,
  opts: { periodStart?: Date; periodEnd?: Date; cancelAtPeriodEnd?: boolean; updatedAt?: Date } = {},
): Subscription {
  const p = PRODUCTS[plan]
  const periodStart = opts.periodStart ?? start
  const periodEnd = opts.periodEnd ?? (plan === 'yearly' ? addMonths(periodStart, 12) : addMonths(periodStart, 1))
  const doc: Subscription = {
    _id: demoId(`subscription:${key}`, start),
    userId: u._id,
    stripeSubscriptionId: stripeIds(ctx).subscription(),
    stripeCustomerId: u.stripeCustomerId ?? `cus_${ctx.rng.alnum(14)}`,
    stripePriceId: p.priceId,
    stripeProductId: p.productId,
    subscriptionType: subscriptionTypeFor(status, classifyProduct(p.productId)),
    status,
    currentPeriodStart: periodStart,
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: opts.cancelAtPeriodEnd ?? false,
    createdAt: start,
    updatedAt: opts.updatedAt ?? periodStart,
  }
  commerce.subscriptions.push(doc)
  return doc
}

/** Monthly invoices from `start` until `until` (one per month). */
export function monthlyInvoices(ctx: SeedContext, key: string, sub: Subscription, start: Date, until: Date, firstAmount?: number): Purchase[] {
  const out: Purchase[] = []
  for (let i = 0, at = start; at <= until; i++, at = addMonths(start, i)) {
    out.push(invoice(ctx, `${key}:m${i}`, sub, at, { amount: i === 0 ? firstAmount : undefined }))
  }
  return out
}

/** Admin "manual grant" subscription (features/billing/server.ts grantManualSubscription). */
export function manualGrant(ctx: SeedContext, key: string, u: User, plan: PlanKind, at: Date, days: number): Subscription {
  const doc: Subscription = {
    _id: demoId(`subscription:${key}`, at),
    userId: u._id,
    stripeSubscriptionId: `manual_grant_${at.getTime()}`,
    stripeCustomerId: 'manual_grant',
    stripePriceId: plan === 'yearly' ? 'manual_grant_yearly' : 'manual_grant_monthly',
    stripeProductId: PRODUCTS[plan].productId,
    subscriptionType: plan,
    status: 'active',
    currentPeriodStart: at,
    currentPeriodEnd: new Date(at.getTime() + days * DAY),
    cancelAtPeriodEnd: true,
    createdAt: at,
    updatedAt: at,
  }
  commerce.subscriptions.push(doc)
  return doc
}

/** Admin-granted reading credit (grantPremiumCredit): price 0, no Stripe ids. */
export function grantedCredit(key: string, u: User, at: Date): Purchase {
  const doc: Purchase = {
    _id: demoId(`purchase:${key}`, at),
    userId: u._id,
    price: { amount: 0, currency: 'eur' },
    status: 'completed',
    stripeCheckoutSessionId: null,
    stripePaymentIntentId: null,
    stripePriceId: 'manual_grant',
    stripeProductId: PRODUCTS.premium.productId,
    usedAt: null,
    createdAt: at,
    updatedAt: at,
  }
  commerce.purchases.push(doc)
  return doc
}

export function coupon(
  key: string,
  at: Date,
  fields: Pick<Coupon, 'code' | 'discountPercent' | 'discountAmount' | 'maxUses' | 'validFrom' | 'validUntil' | 'isActive' | 'partnerId' | 'createdBy'>,
): Coupon {
  const doc: Coupon = { _id: demoId(`coupon:${key}`, at), currentUses: 0, ...fields, createdAt: at, updatedAt: at }
  commerce.coupons.push(doc)
  return doc
}

/** A coupon use: ledger row + counter, as claimCouponUse does. */
export function redeem(c: Coupon, u: User, sessionId: string, at: Date) {
  commerce.redemptions.push({ _id: demoId(`redemption:${c.code}:${sessionId}`, at), couponId: c._id, userId: u._id, stripeCheckoutSessionId: sessionId, createdAt: at })
  c.currentUses += 1
  if (at > c.updatedAt) c.updatedAt = at
}

export const discounted = (amount: number, percent: number) => Math.round(amount * (1 - percent / 100))

/** Commerce of the role accounts and the ordinary users (the partner's customers: partners.ts). */
export function buildCommerce(ctx: SeedContext): void {
  const { now } = ctx
  const ids = stripeIds(ctx)
  const admin = user(ctx, 'admin')

  // ---- Coupons ----------------------------------------------------------------------
  const welcome = coupon('welcome', ago(now, 150), {
    code: 'WILLKOMMEN10',
    discountPercent: 10,
    discountAmount: null,
    maxUses: 1000,
    validFrom: ago(now, 150),
    validUntil: null,
    isActive: true,
    partnerId: null,
    createdBy: admin._id,
  })
  const summer = coupon('summer', ago(now, 185), {
    code: 'SOMMER25',
    discountPercent: 25,
    discountAmount: null,
    maxUses: 250,
    validFrom: ago(now, 180),
    validUntil: ago(now, 90),
    isActive: false,
    partnerId: null,
    createdBy: admin._id,
  })
  coupon('winter', ago(now, 4), {
    code: 'WINTER5',
    discountPercent: null,
    discountAmount: { amount: 500, currency: 'eur' },
    maxUses: 200,
    validFrom: ago(now, 2),
    validUntil: later(now, 62),
    isActive: true,
    partnerId: null,
    createdBy: admin._id,
  })

  // ---- Admin: manual yearly grant (full member area) ------------------------------
  manualGrant(ctx, 'admin', admin, 'yearly', ago(now, 180), 365)
  note(ctx, 'admin', 'manual yearly grant (premium everywhere), no 2FA enrolled')

  // ---- Premium: monthly for 3 months, then upgraded to yearly --------------------
  const premium = user(ctx, 'premium')
  oneOff(ctx, 'premium:reading', premium, 'premium', ago(now, 158, 2), { usedAt: ago(now, 158, 1) })
  const upgradeAt = ago(now, 66, 4)
  const premMonthly = subscription(ctx, 'premium:monthly', premium, 'monthly', ago(now, 156, 3), 'canceled', {
    periodStart: addMonths(ago(now, 156, 3), 2),
    periodEnd: upgradeAt,
    updatedAt: upgradeAt,
  })
  monthlyInvoices(ctx, 'premium:monthly', premMonthly, ago(now, 156, 3), ago(now, 90), discounted(990, 10))
  redeem(welcome, premium, ids.checkout(), ago(now, 156, 3))
  const premYearly = subscription(ctx, 'premium:yearly', premium, 'yearly', upgradeAt, 'active')
  invoice(ctx, 'premium:yearly:0', premYearly, upgradeAt)
  note(ctx, 'premium', 'active yearly subscription (upgraded from monthly), WILLKOMMEN10 used')

  // ---- Credits: premium-reading credits, one used, one granted by the admin -------
  const credits = user(ctx, 'credits')
  oneOff(ctx, 'credits:legacy', credits, 'single', ago(now, 94, 5), { usedAt: ago(now, 94, 4) })
  const creditSession = ids.checkout()
  oneOff(ctx, 'credits:1', credits, 'premium', ago(now, 31, 3), { usedAt: ago(now, 30, 22), amount: discounted(399, 10), checkoutSessionId: creditSession })
  redeem(welcome, credits, creditSession, ago(now, 31, 3))
  oneOff(ctx, 'credits:2', credits, 'premium', ago(now, 31, 2))
  oneOff(ctx, 'credits:3', credits, 'premium', ago(now, 12, 6))
  grantedCredit('credits:grant', credits, ago(now, 5, 1))
  note(ctx, 'credits', '3 unused premium-reading credits (2 bought, 1 admin grant), 2 used')

  // ---- Trial: 7-day trial on the monthly price, 1.99 € fee paid -------------------
  const trial = user(ctx, 'trial')
  const trialStart = new Date(trial.createdAt.getTime() + 20 * 60_000)
  oneOff(ctx, 'trial:fee', trial, 'trialFee', trialStart)
  subscription(ctx, 'trial', trial, 'monthly', trialStart, 'trialing', { periodEnd: new Date(trialStart.getTime() + 7 * DAY) })
  note(ctx, 'trial', '7-day trial (status trialing, 1.99 € fee paid, then 9.90 €/month)')

  // ---- Blocked: chargeback on a monthly subscription -----------------------------
  const blocked = user(ctx, 'blocked')
  const blockedSub = subscription(ctx, 'blocked', blocked, 'monthly', ago(now, 70), 'canceled', { periodEnd: ago(now, 40), updatedAt: ago(now, 52) })
  invoice(ctx, 'blocked:m0', blockedSub, ago(now, 70), { status: 'refunded' })
  note(ctx, 'blocked', 'isBlocked, refunded (charged-back) monthly invoice — login answers 403 blocked')
  note(ctx, 'unverified', 'emailVerified null (es), verification mail sent twice — login answers 403 email_not_verified')
  note(ctx, 'free', 'no purchases, 1 compatibility analysis')
  note(ctx, 'partner', 'partner portal /de/partner/dashboard/ + normal member area, no subscription')

  // ---- Ordinary users ---------------------------------------------------------------
  const x = (n: number) => user(ctx, `extra${String(n).padStart(2, '0')}`)
  const since = (u: User, days: number) => new Date(u.createdAt.getTime() + days * DAY + 3 * 3_600_000)

  oneOff(ctx, 'x01:premium', x(1), 'premium', since(x(1), 3), { usedAt: since(x(1), 3.01) })

  const s2 = subscription(ctx, 'x02', x(2), 'monthly', since(x(2), 1), 'active')
  const s2Start = since(x(2), 1)
  const s2Invoices = monthlyInvoices(ctx, 'x02', s2, s2Start, now, discounted(990, 25))
  s2.currentPeriodStart = s2Invoices.at(-1)!.createdAt
  s2.currentPeriodEnd = addMonths(s2.currentPeriodStart, 1)
  s2.updatedAt = s2.currentPeriodStart
  redeem(summer, x(2), ids.checkout(), s2Start)

  const s4 = subscription(ctx, 'x04', x(4), 'yearly', since(x(4), 6), 'active')
  invoice(ctx, 'x04:y0', s4, since(x(4), 6), { amount: discounted(7490, 25) })
  redeem(summer, x(4), ids.checkout(), since(x(4), 6))

  const s5 = subscription(ctx, 'x05', x(5), 'monthly', since(x(5), 2), 'canceled', { periodEnd: addMonths(since(x(5), 2), 3), cancelAtPeriodEnd: true, updatedAt: addMonths(since(x(5), 2), 3) })
  monthlyInvoices(ctx, 'x05', s5, since(x(5), 2), addMonths(since(x(5), 2), 2))

  // past_due: the last renewal failed (no access, payment_failed mail logged in system.ts).
  const s7Start = since(x(7), 2)
  const s7 = subscription(ctx, 'x07', x(7), 'monthly', s7Start, 'past_due')
  const s7Invoices = monthlyInvoices(ctx, 'x07', s7, s7Start, ago(now, 25))
  s7.currentPeriodStart = addMonths(s7Invoices.at(-1)!.createdAt, 1)
  s7.currentPeriodEnd = addMonths(s7.currentPeriodStart, 1)
  s7.updatedAt = s7.currentPeriodStart

  oneOff(ctx, 'x10:a', x(10), 'premium', since(x(10), 1), { usedAt: since(x(10), 1.01) })
  oneOff(ctx, 'x10:b', x(10), 'premium', since(x(10), 9))

  const s11 = subscription(ctx, 'x11', x(11), 'monthly', since(x(11), 0), 'active')
  const s11Invoices = monthlyInvoices(ctx, 'x11', s11, since(x(11), 0), now)
  s11.currentPeriodStart = s11Invoices.at(-1)!.createdAt
  s11.currentPeriodEnd = addMonths(s11.currentPeriodStart, 1)
  s11.updatedAt = s11.currentPeriodStart

  // Converted trial: fee, then monthly invoices.
  const t13 = since(x(13), 0)
  oneOff(ctx, 'x13:fee', x(13), 'trialFee', t13)
  const s13 = subscription(ctx, 'x13', x(13), 'monthly', t13, 'active')
  const s13Invoices = monthlyInvoices(ctx, 'x13', s13, new Date(t13.getTime() + 7 * DAY), now)
  s13.currentPeriodStart = s13Invoices.at(-1)!.createdAt
  s13.currentPeriodEnd = addMonths(s13.currentPeriodStart, 1)
  s13.updatedAt = s13.currentPeriodStart

  const c14 = ids.checkout()
  oneOff(ctx, 'x14:premium', x(14), 'premium', since(x(14), 2), { usedAt: since(x(14), 2.01), amount: discounted(399, 10), checkoutSessionId: c14 })
  redeem(welcome, x(14), c14, since(x(14), 2))

  const s17 = subscription(ctx, 'x17', x(17), 'yearly', since(x(17), 4), 'active')
  invoice(ctx, 'x17:y0', s17, since(x(17), 4))

  oneOff(ctx, 'x20:premium', x(20), 'premium', since(x(20), 1))

  const s22 = subscription(ctx, 'x22', x(22), 'monthly', since(x(22), 0), 'active')
  const s22Invoices = monthlyInvoices(ctx, 'x22', s22, since(x(22), 0), now, discounted(990, 10))
  s22.currentPeriodStart = s22Invoices.at(-1)!.createdAt
  s22.currentPeriodEnd = addMonths(s22.currentPeriodStart, 1)
  s22.updatedAt = s22.currentPeriodStart
  redeem(welcome, x(22), ids.checkout(), since(x(22), 0))

  // Trial that was cancelled before it converted.
  const t24 = since(x(24), 0)
  oneOff(ctx, 'x24:fee', x(24), 'trialFee', t24)
  subscription(ctx, 'x24', x(24), 'monthly', t24, 'canceled', { periodEnd: new Date(t24.getTime() + 7 * DAY), updatedAt: new Date(t24.getTime() + 5 * DAY) })
}

export async function insertCommerce(ctx: SeedContext): Promise<void> {
  // Sanity: nothing is dated in the future except period ends / coupon windows.
  for (const p of commerce.purchases) if (p.createdAt > ctx.now) p.createdAt = p.updatedAt = new Date(ctx.now.getTime() - 60_000)
  await insertValidated(ctx.db, 'coupons', couponSchema, commerce.coupons)
  await insertValidated(ctx.db, 'subscriptions', subscriptionSchema, commerce.subscriptions)
  await insertValidated(ctx.db, 'purchases', purchaseSchema, commerce.purchases)
  await insertValidated(ctx.db, 'couponRedemptions', couponRedemptionSchema, commerce.redemptions)
}
