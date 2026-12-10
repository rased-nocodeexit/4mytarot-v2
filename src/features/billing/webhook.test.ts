import { MongoClient, ObjectId, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import type { Coupon, Purchase, Subscription } from '@/db/schemas/commerce'
import type { Commission, Partner, PartnerReferral } from '@/db/schemas/partners'
import type { User } from '@/db/schemas/users'
import { getEntitlements } from '@/server/entitlements'
import { ensureReferral } from '@/features/affiliate/ledger'
import { createCheckout } from './checkout'
import { claimCouponUse, evaluateCoupon, releaseCouponReservation } from './coupons'
import type { ConversionEvent } from '@/features/ads/openai/conversions'
import type { BillingDeps, StripePort } from './ports'
import { handleStripeEvent } from './webhook'

let server: MongoMemoryServer
let client: MongoClient
let db: Db


beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('webhook-test')
  // getEntitlements() uses the shared connection: point it at the same in-memory db.
  process.env.MONGODB_URI = server.getUri()
  process.env.MONGODB_DB = 'webhook-test'
}, 120_000)

afterAll(async () => {
  await client?.close()
  await server?.stop()
})

beforeEach(async () => {
  for (const c of await db.collections()) await c.deleteMany({})
})

const MONTHLY = 'prod_TuUs7HW5h3N3b0'
const YEARLY = 'prod_TuUsYl2WFwoAlf'
const PREMIUM = 'prod_TuUrJjc5yQ78HT'
const TRIAL_FEE = 'prod_TuUqGNTYDKHycq'
const NOW = Math.floor(Date.now() / 1000)

let seq = 0
const evt = (type: string, object: unknown) => ({ id: `evt_${++seq}`, type, data: { object } })

/** A fake Stripe that never touches the network. */
function fakeStripe(over: { lineItems?: Record<string, unknown>; subscriptions?: Record<string, unknown> } = {}): StripePort {
  const none = async () => {
    throw new Error('not in fixture')
  }
  return {
    customers: { list: async () => ({ data: [] }), retrieve: none, create: none },
    subscriptions: {
      list: async () => ({ data: [] }),
      retrieve: async (id: string) => {
        const sub = over.subscriptions?.[id]
        if (!sub) throw new Error(`No such subscription: ${id}`)
        return sub
      },
      update: none,
      cancel: none,
    },
    checkout: {
      sessions: {
        create: none,
        retrieve: none,
        list: async () => ({ data: [] }),
        listLineItems: async (id: string) => ({ data: over.lineItems?.[id] ? [over.lineItems[id]] : [] }),
        expire: none,
      },
    },
    coupons: { create: none },
    billingPortal: { sessions: { create: none } },
    invoices: { list: async () => ({ data: [] }), retrieve: none },
    charges: { retrieve: none },
  }
}

const deps = (stripe: StripePort | null = fakeStripe()): BillingDeps => ({ db, stripe })

async function makeUser(over: Partial<User> = {}): Promise<User> {
  const now = new Date()
  const user: User = {
    _id: new ObjectId(),
    email: `${new ObjectId().toHexString()}@example.com`,
    emailVerified: now,
    passwordHash: null,
    passwordAlgo: null,
    roles: ['user'],
    isBlocked: false,
    displayName: null,
    preferredLanguage: 'de',
    ageVerified: true,
    birth: { date: null, time: null, place: null },
    signOverrides: { sun: null, moon: null, rising: null },
    emailOptIns: { weeklyImpulse: false, monthlyMessage: false, lunarEvents: false, annualReading: false },
    weeklyImpulseTheme: null,
    stripeCustomerId: null,
    createdAt: now,
    updatedAt: now,
    ...over,
  }
  await db.collection<User>('users').insertOne(user)
  return user
}

async function makeCoupon(over: Partial<Coupon> = {}): Promise<Coupon> {
  const now = new Date()
  const coupon: Coupon = {
    _id: new ObjectId(),
    code: 'LUNA20',
    discountPercent: 20,
    discountAmount: null,
    maxUses: null,
    currentUses: 0,
    validFrom: null,
    validUntil: null,
    isActive: true,
    partnerId: null,
    createdBy: null,
    createdAt: now,
    updatedAt: now,
    ...over,
  }
  await db.collection<Coupon>('coupons').insertOne(coupon)
  return coupon
}

async function makePartner(over: Partial<Partner> = {}): Promise<{ partner: Partner; coupon: Coupon }> {
  const now = new Date()
  const partner: Partner = {
    _id: new ObjectId(),
    userId: null,
    status: 'approved',
    firstName: 'Luna',
    lastName: 'Stern',
    company: null,
    email: 'luna@partner.test',
    address: 'Weg 1',
    country: 'CH',
    socialMediaLink: null,
    iban: 'CH9300762011623852957',
    paypalEmail: null,
    trackingSlug: 'LUNA20',
    discountCode: 'LUNA20',
    couponId: null,
    adminNotes: null,
    preferredLanguage: null,
    termsAcceptedAt: now,
    taxConfirmationAt: now,
    approvedAt: now,
    rejectedAt: null,
    pausedAt: null,
    createdAt: now,
    updatedAt: now,
    ...over,
  }
  const coupon = await makeCoupon({ partnerId: partner._id })
  partner.couponId = coupon._id
  await db.collection<Partner>('partners').insertOne(partner)
  return { partner, coupon }
}

const session = (over: Record<string, unknown>) => ({
  id: `cs_test_${++seq}`,
  object: 'checkout.session',
  created: NOW - 60,
  payment_status: 'paid',
  currency: 'eur',
  customer: 'cus_1',
  customer_details: { email: 'buyer@example.com' },
  ...over,
})

const subscription = (userId: string, over: Record<string, unknown> = {}, product = MONTHLY) => ({
  id: `sub_${++seq}`,
  object: 'subscription',
  customer: 'cus_1',
  status: 'trialing',
  created: NOW - 60,
  cancel_at_period_end: false,
  metadata: { user_id: userId, plan_type: 'trial', subscription_type: 'trial' },
  // 2025-03-31.basil shape: the period lives on the item.
  items: { data: [{ current_period_start: NOW, current_period_end: NOW + 7 * 86400, price: { id: 'price_m', product } }] },
  ...over,
})

const invoice = (subId: string, over: Record<string, unknown> = {}) => ({
  id: `in_${++seq}`,
  object: 'invoice',
  amount_paid: 990,
  currency: 'eur',
  created: NOW,
  billing_reason: 'subscription_cycle',
  customer_email: 'buyer@example.com',
  parent: { subscription_details: { subscription: subId, metadata: { plan_type: 'monthly' } } },
  ...over,
})

describe('coupons', () => {
  it('evaluates validity in v1 order', () => {
    const base = { _id: new ObjectId(), code: 'X', discountPercent: 10, discountAmount: null, maxUses: 2, currentUses: 0, validFrom: null, validUntil: null, isActive: true, partnerId: null, createdBy: null, createdAt: new Date(), updatedAt: new Date() } satisfies Coupon
    const now = new Date('2026-07-01T00:00:00Z')
    expect(evaluateCoupon(null, now)).toEqual({ valid: false, reason: 'not_found' })
    expect(evaluateCoupon({ ...base, isActive: false }, now)).toMatchObject({ reason: 'inactive' })
    expect(evaluateCoupon({ ...base, validFrom: new Date('2026-08-01') }, now)).toMatchObject({ reason: 'not_yet_valid' })
    expect(evaluateCoupon({ ...base, validUntil: new Date('2026-06-01') }, now)).toMatchObject({ reason: 'expired' })
    expect(evaluateCoupon({ ...base, currentUses: 2 }, now)).toMatchObject({ reason: 'exhausted' })
    expect(evaluateCoupon(base, now)).toMatchObject({ valid: true, discountType: 'percent', discountValue: 10 })
    expect(evaluateCoupon({ ...base, discountPercent: null, discountAmount: { amount: 500, currency: 'eur' } }, now)).toMatchObject({
      valid: true,
      discountType: 'amount',
      discountValue: 5,
    })
  })

  it('claims atomically: once per session, never past maxUses', async () => {
    const coupon = await makeCoupon({ maxUses: 1 })
    const user = new ObjectId()
    expect(await claimCouponUse(db, coupon._id, 'cs_a', user)).toBe(1)
    expect(await claimCouponUse(db, coupon._id, 'cs_a', user)).toBe(1) // redelivery
    expect(await claimCouponUse(db, coupon._id, 'cs_b', user)).toBeNull() // cap reached
    const after = await db.collection<Coupon>('coupons').findOne({ _id: coupon._id })
    expect(after?.currentUses).toBe(1)
  })
})

describe('checkout.session.completed', () => {
  it('records a one-time purchase exactly once and grants a credit', async () => {
    const user = await makeUser()
    const s = session({ mode: 'payment', amount_total: 399, payment_intent: 'pi_1', metadata: { user_id: user._id.toHexString(), plan_type: 'premium' } })
    const stripe = fakeStripe({ lineItems: { [s.id]: { price: { id: 'price_p', product: PREMIUM } } } })
    const e = evt('checkout.session.completed', s)
    expect(await handleStripeEvent(e, deps(stripe))).toBe('processed')
    expect(await handleStripeEvent(e, deps(stripe))).toBe('duplicate')
    expect(await handleStripeEvent(evt('checkout.session.completed', s), deps(stripe))).toBe('processed') // new event id, same session
    const purchases = await db.collection<Purchase>('purchases').find({ userId: user._id }).toArray()
    expect(purchases).toHaveLength(1)
    expect(purchases[0]).toMatchObject({ price: { amount: 399, currency: 'eur' }, status: 'completed', stripeProductId: PREMIUM })
    expect((await getEntitlements(user._id)).singleReadings).toBe(1)
    expect((await db.collection<User>('users').findOne({ _id: user._id }))?.stripeCustomerId).toBe('cus_1')
  })

  it('defers unpaid Klarna/SEPA sessions until async_payment_succeeded', async () => {
    const user = await makeUser()
    const s = session({ mode: 'payment', amount_total: 399, payment_status: 'unpaid', payment_intent: 'pi_2', metadata: { user_id: user._id.toHexString(), plan_type: 'premium' } })
    await handleStripeEvent(evt('checkout.session.completed', s), deps(null))
    expect(await db.collection('purchases').countDocuments()).toBe(0)
    await handleStripeEvent(evt('checkout.session.async_payment_succeeded', { ...s, payment_status: 'paid' }), deps(null))
    // Without Stripe the line item comes from the plan in the metadata.
    expect(await db.collection<Purchase>('purchases').findOne({ userId: user._id })).toMatchObject({ stripeProductId: PREMIUM })
  })

  it('resolves v1 users by their legacy UUID', async () => {
    const legacyId = '0b6f9c1e-3f5a-4c2b-9d1e-1a2b3c4d5e6f'
    const user = await makeUser({ legacyId })
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'payment', amount_total: 399, payment_intent: 'pi_3', metadata: { user_id: legacyId, plan_type: 'premium' } })), deps(null))
    expect(await db.collection('purchases').countDocuments({ userId: user._id })).toBe(1)
  })

  it('an exhausted coupon records the payment as pending (no access, no commission)', async () => {
    const user = await makeUser()
    const coupon = await makeCoupon({ maxUses: 1, currentUses: 1 })
    const s = session({ mode: 'payment', amount_total: 0, payment_status: 'no_payment_required', payment_intent: null, metadata: { user_id: user._id.toHexString(), plan_type: 'premium', coupon_id: coupon._id.toHexString(), coupon_code: 'LUNA20' } })
    await handleStripeEvent(evt('checkout.session.completed', s), deps(null))
    expect(await db.collection<Purchase>('purchases').findOne({ userId: user._id })).toMatchObject({ status: 'pending' })
    expect((await getEntitlements(user._id)).premium).toBe(false)
  })

  it('checkout.session.expired gives the reservation back once', async () => {
    const coupon = await makeCoupon({ maxUses: 5 })
    await claimCouponUse(db, coupon._id, 'cs_expired', new ObjectId())
    const s = { id: 'cs_expired', metadata: { coupon_id: coupon._id.toHexString() } }
    await handleStripeEvent(evt('checkout.session.expired', s), deps(null))
    await handleStripeEvent(evt('checkout.session.expired', s), deps(null))
    expect((await db.collection<Coupon>('coupons').findOne({ _id: coupon._id }))?.currentUses).toBe(0)
  })
})

describe('affiliate attribution and commissions', () => {
  it('trial with a partner code → referral + trial commission; trial-fee invoice books nothing; first cycle → monthly', async () => {
    const { partner, coupon } = await makePartner()
    const user = await makeUser()
    const uid = user._id.toHexString()
    const md = { user_id: uid, plan_type: 'trial', coupon_id: coupon._id.toHexString(), coupon_code: 'LUNA20' }
    const sub = subscription(uid, { metadata: { ...md, subscription_type: 'trial' } })

    await handleStripeEvent(evt('customer.subscription.created', sub), deps())
    const row = await db.collection<Subscription>('subscriptions').findOne({ stripeSubscriptionId: sub.id })
    expect(row).toMatchObject({ status: 'trialing', subscriptionType: 'trial', stripeProductId: MONTHLY })
    expect(row?.currentPeriodEnd?.getTime()).toBe((NOW + 7 * 86400) * 1000)
    expect(await db.collection('partnerReferrals').countDocuments({ customerUserId: user._id })).toBe(1)

    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'subscription', amount_total: 159, invoice: 'in_fee', subscription: sub.id, metadata: md })), deps())
    // the trial-fee invoice (subscription_create while trialing)
    await handleStripeEvent(evt('invoice.paid', invoice(sub.id, { id: 'in_fee', amount_paid: 159, billing_reason: 'subscription_create', parent: { subscription_details: { subscription: sub.id, metadata: { plan_type: 'trial' } } } })), deps())
    // the first real monthly charge after the trial
    await handleStripeEvent(evt('invoice.paid', invoice(sub.id, { amount_paid: 792, payment_intent: 'pi_cycle' })), deps())

    const commissions = await db.collection<Commission>('commissions').find({ partnerId: partner._id }).sort({ createdAt: 1 }).toArray()
    expect(commissions.map((c) => [c.type, c.grossPayment.amount, c.commission.amount, c.status])).toEqual([
      ['trial', 159, 76, 'pending'],
      ['monthly', 792, 376, 'pending'],
    ])
    expect(commissions[0].releaseDate.getTime() - commissions[0].paymentDate.getTime()).toBe(20 * 86_400_000)
    // trial fee + cycle charge are revenue records, not credits
    expect(await db.collection('purchases').countDocuments({ userId: user._id })).toBe(2)
    expect((await getEntitlements(user._id)).singleReadings).toBe(0)

    // monthly renewal: no recurring commission
    await handleStripeEvent(evt('invoice.paid', invoice(sub.id, { amount_paid: 792 })), deps())
    expect(await db.collection('commissions').countDocuments({ partnerId: partner._id })).toBe(2)
  })

  it('existing customers get the discount but no commission; partners cannot refer themselves', async () => {
    const { coupon } = await makePartner({ email: 'self@partner.test' })
    const existing = await makeUser()
    await db.collection<Purchase>('purchases').insertOne({
      _id: new ObjectId(), userId: existing._id, price: { amount: 399, currency: 'eur' }, status: 'completed', stripeCheckoutSessionId: 'cs_old', stripePaymentIntentId: 'pi_old', stripePriceId: 'p', stripeProductId: PREMIUM, usedAt: null, createdAt: new Date(Date.now() - 86_400_000 * 30), updatedAt: new Date(),
    })
    const md = (u: User) => ({ user_id: u._id.toHexString(), plan_type: 'trial', coupon_id: coupon._id.toHexString(), coupon_code: 'LUNA20' })
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'subscription', amount_total: 159, metadata: md(existing) })), deps())
    const self = await makeUser({ email: 'self@partner.test' })
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'subscription', amount_total: 159, customer_details: { email: 'self@partner.test' }, metadata: md(self) })), deps())
    expect(await db.collection('partnerReferrals').countDocuments()).toBe(0)
    expect(await db.collection('commissions').countDocuments()).toBe(0)
  })

  it('no code → no referral; paused partner → no referral', async () => {
    const { coupon } = await makePartner({ status: 'paused' })
    const user = await makeUser()
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'subscription', amount_total: 199, metadata: { user_id: user._id.toHexString(), plan_type: 'trial' } })), deps())
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'subscription', amount_total: 199, metadata: { user_id: user._id.toHexString(), plan_type: 'trial', coupon_id: coupon._id.toHexString() } })), deps())
    expect(await db.collection<PartnerReferral>('partnerReferrals').countDocuments()).toBe(0)
  })

  it('monthly → annual upgrade within 45 days is commissioned as upgrade', async () => {
    const { partner, coupon } = await makePartner()
    const user = await makeUser()
    const uid = user._id.toHexString()
    const sub = subscription(uid, { status: 'active', metadata: { user_id: uid, plan_type: 'monthly', coupon_id: coupon._id.toHexString(), coupon_code: 'LUNA20' } })
    await handleStripeEvent(evt('customer.subscription.created', sub), deps())
    await handleStripeEvent(evt('invoice.paid', invoice(sub.id, { amount_paid: 792, billing_reason: 'subscription_create' })), deps())
    // the customer switches the same subscription to the yearly price
    const yearly = { ...sub, items: { data: [{ current_period_start: NOW, current_period_end: NOW + 365 * 86400, price: { id: 'price_y', product: YEARLY } }] } }
    await handleStripeEvent(evt('customer.subscription.updated', yearly), deps())
    await handleStripeEvent(evt('invoice.paid', invoice(sub.id, { amount_paid: 5200, billing_reason: 'subscription_update' })), deps())
    const types = (await db.collection<Commission>('commissions').find({ partnerId: partner._id }).toArray()).map((c) => c.type)
    expect(types).toEqual(['monthly', 'upgrade'])
    expect((await db.collection<Subscription>('subscriptions').findOne({ stripeSubscriptionId: sub.id }))?.subscriptionType).toBe('yearly')
  })

  it('fetches the subscription when invoice.paid beats subscription.created', async () => {
    const user = await makeUser()
    const sub = subscription(user._id.toHexString(), { status: 'active' })
    await handleStripeEvent(evt('invoice.paid', invoice(sub.id)), deps(fakeStripe({ subscriptions: { [sub.id]: sub } })))
    expect(await db.collection('subscriptions').countDocuments({ stripeSubscriptionId: sub.id })).toBe(1)
    expect(await db.collection('purchases').countDocuments({ userId: user._id })).toBe(1)
  })
})

describe('refunds and disputes', () => {
  async function referredMonthly() {
    const { partner, coupon } = await makePartner()
    const user = await makeUser()
    const uid = user._id.toHexString()
    const sub = subscription(uid, { status: 'active', metadata: { user_id: uid, plan_type: 'monthly', coupon_id: coupon._id.toHexString() } })
    await handleStripeEvent(evt('customer.subscription.created', sub), deps())
    const inv = invoice(sub.id, { amount_paid: 8990, billing_reason: 'subscription_create', payment_intent: 'pi_ref', charge: 'ch_ref' })
    await handleStripeEvent(evt('invoice.paid', inv), deps())
    return { partner, user, inv }
  }
  const charge = (over: Record<string, unknown>) => ({ id: 'ch_ref', object: 'charge', amount: 8990, payment_intent: 'pi_ref', invoice: null, customer: 'cus_1', refunds: { data: [{ id: 're_1', created: NOW }] }, ...over })

  it('full refund before payout reverses the commission and revokes the purchase', async () => {
    const { partner } = await referredMonthly()
    await handleStripeEvent(evt('charge.refunded', charge({ amount_refunded: 8990, payment_intent: 'pi_ref', invoice: null })), deps())
    expect((await db.collection<Commission>('commissions').findOne({ partnerId: partner._id }))?.status).toBe('reversed')
  })

  it('partial refund pro-rates an unsettled commission', async () => {
    const { partner } = await referredMonthly()
    await handleStripeEvent(evt('charge.refunded', charge({ amount_refunded: 500 })), deps())
    const c = await db.collection<Commission>('commissions').findOne({ partnerId: partner._id })
    expect([c?.grossPayment.amount, c?.commission.amount, c?.status]).toEqual([8490, 4033, 'pending'])
  })

  it('refund after settlement books a negative adjustment (delta only, once per refund)', async () => {
    const { partner } = await referredMonthly()
    await db.collection<Commission>('commissions').updateMany({ partnerId: partner._id }, { $set: { status: 'settled', statementId: new ObjectId() } })
    const refunded = charge({ amount_refunded: 8990 })
    await handleStripeEvent(evt('charge.refunded', refunded), deps())
    await handleStripeEvent(evt('charge.refunded', refunded), deps())
    const adj = await db.collection<Commission>('commissions').find({ partnerId: partner._id, type: 'refund_adjustment' }).toArray()
    expect(adj).toHaveLength(1)
    expect([adj[0].commission.amount, adj[0].grossPayment.amount, adj[0].status]).toEqual([-4270, -8990, 'released'])
  })

  it('a refunded one-time purchase stops granting access; a partial refund keeps it', async () => {
    const user = await makeUser()
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'payment', amount_total: 399, payment_intent: 'pi_one', metadata: { user_id: user._id.toHexString(), plan_type: 'premium' } })), deps(null))
    await handleStripeEvent(evt('charge.refunded', { id: 'ch_one', amount: 399, amount_refunded: 100, payment_intent: 'pi_one' }), deps(null))
    expect((await getEntitlements(user._id)).singleReadings).toBe(1)
    await handleStripeEvent(evt('charge.refunded', { id: 'ch_one', amount: 399, amount_refunded: 399, payment_intent: 'pi_one' }), deps(null))
    expect((await getEntitlements(user._id)).singleReadings).toBe(0)
  })

  it('a dispute with an expanded charge revokes too', async () => {
    const user = await makeUser()
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'payment', amount_total: 399, payment_intent: 'pi_d', metadata: { user_id: user._id.toHexString(), plan_type: 'premium' } })), deps(null))
    await handleStripeEvent(evt('charge.dispute.created', { id: 'dp_1', charge: { id: 'ch_d', amount: 399, amount_refunded: 0, payment_intent: 'pi_d' } }), deps(null))
    expect(await db.collection<Purchase>('purchases').findOne({ userId: user._id })).toMatchObject({ status: 'refunded' })
  })

  it('a fully refunded or disputed subscription payment ends the subscription; a partial refund keeps it', async () => {
    const user = await makeUser()
    const sub = subscription(user._id.toHexString(), { status: 'active' })
    await handleStripeEvent(evt('customer.subscription.created', sub), deps())
    const cancelled: string[] = []
    const stripe = fakeStripe()
    stripe.invoices.retrieve = async (id: string) => ({ id, parent: { subscription_details: { subscription: sub.id } } })
    stripe.subscriptions.cancel = async (id: string) => {
      cancelled.push(id)
      return { id, status: 'canceled' }
    }
    const status = async () => (await db.collection<Subscription>('subscriptions').findOne({ stripeSubscriptionId: sub.id }))?.status

    await handleStripeEvent(evt('charge.refunded', { id: 'ch_s', amount: 990, amount_refunded: 300, invoice: 'in_s' }), deps(stripe))
    expect([await status(), cancelled]).toEqual(['active', []])

    await handleStripeEvent(evt('charge.refunded', { id: 'ch_s', amount: 990, amount_refunded: 990, refunded: true, invoice: 'in_s' }), deps(stripe))
    expect([await status(), cancelled]).toEqual(['canceled', [sub.id]])
    expect((await getEntitlements(user._id)).subscription).toBe(false)
  })

  it('a late "active" update does not bring a cancelled subscription back', async () => {
    const user = await makeUser()
    const active = subscription(user._id.toHexString(), { status: 'active' })
    const stripe = fakeStripe({ subscriptions: { [active.id]: { ...active, status: 'canceled' } } })
    // The retried "updated (active)" event arrives after the cancellation: Stripe's current state wins.
    await handleStripeEvent(evt('customer.subscription.updated', active), deps(stripe))
    expect((await db.collection<Subscription>('subscriptions').findOne({ stripeSubscriptionId: active.id }))?.status).toBe('canceled')
  })
})

describe('misc', () => {
  it('ignores unhandled events', async () => {
    expect(await handleStripeEvent(evt('customer.created', {}), deps())).toBe('ignored')
  })
  it('keeps unknown-product invoices as revenue only', async () => {
    const user = await makeUser()
    const sub = subscription(user._id.toHexString(), { status: 'active' }, TRIAL_FEE)
    await handleStripeEvent(evt('customer.subscription.created', sub), deps())
    expect((await db.collection<Subscription>('subscriptions').findOne({ stripeSubscriptionId: sub.id }))?.subscriptionType).toBe('monthly')
  })
})

describe('per-account coupon limit', () => {
  function checkoutStripe() {
    const base = fakeStripe()
    let n = 0
    const expired: string[] = []
    const port: StripePort = {
      ...base,
      checkout: {
        sessions: {
          ...base.checkout.sessions,
          create: async () => ({ id: `cs_lim_${++n}`, url: 'https://checkout.test/pay' }),
          expire: async (id: string) => {
            expired.push(id)
            return {}
          },
        },
      },
      coupons: { create: async () => ({ id: `co_${n}` }) },
    }
    return { port, expired }
  }
  const input = { product: 'single' as const, locale: 'de' as const, coupon: 'ONCE10', origin: 'https://4mytarot.test', successPath: '/de/erfolg/', pricesPath: '/de/preise/' }

  it('a code limited to one use per account is refused the second time; other accounts still get it', async () => {
    const coupon = await makeCoupon({ code: 'ONCE10', maxUsesPerUser: 1 })
    const [a, b] = [await makeUser(), await makeUser()]
    const stripe = checkoutStripe()
    await expect(createCheckout({ db, stripe: stripe.port }, a, input)).resolves.toMatchObject({ sessionId: 'cs_lim_1' })
    await expect(createCheckout({ db, stripe: stripe.port }, a, input)).rejects.toThrow('coupon_used')
    await expect(createCheckout({ db, stripe: stripe.port }, b, input)).resolves.toMatchObject({ sessionId: 'cs_lim_2' })
    expect((await db.collection<Coupon>('coupons').findOne({ _id: coupon._id }))?.currentUses).toBe(2)
    // An abandoned (expired) checkout gives the use back.
    await releaseCouponReservation(db, coupon._id, 'cs_lim_1')
    await expect(createCheckout({ db, stripe: stripe.port }, a, input)).resolves.toBeTruthy()
  })

  it('without a per-account limit a code works again (v1 behaviour)', async () => {
    await makeCoupon({ code: 'ONCE10' })
    const a = await makeUser()
    const stripe = checkoutStripe()
    await createCheckout({ db, stripe: stripe.port }, a, input)
    await expect(createCheckout({ db, stripe: stripe.port }, a, input)).resolves.toBeTruthy()
  })
})

describe('self-referral', () => {
  const attribution = (userId: ObjectId, couponId: ObjectId, customerEmail: string) =>
    ensureReferral(db, { userId, couponId, couponCode: 'LUNA20', customerEmail, cutoff: new Date() })

  it('the same mailbox in another spelling is the partner', async () => {
    const { coupon } = await makePartner({ email: 'luna.stern@gmail.com' })
    const buyer = await makeUser({ email: 'second-account@example.com' })
    expect(await attribution(buyer._id, coupon._id, 'LunaStern+shop@googlemail.com')).toBeNull()
  })

  it("the partner's PayPal address or partner account address counts too", async () => {
    const partnerAccount = await makeUser({ email: 'luna-login@example.ch' })
    const { coupon } = await makePartner({ userId: partnerAccount._id, paypalEmail: 'pay+luna@example.ch' })
    const viaPaypal = await makeUser({ email: 'pay@example.ch' })
    expect(await attribution(viaPaypal._id, coupon._id, 'someone@else.test')).toBeNull()
    const viaAccount = await makeUser({ email: 'other@example.ch' })
    expect(await attribution(viaAccount._id, coupon._id, 'Luna-Login+2@example.ch')).toBeNull()
  })

  it('a real customer is still attributed', async () => {
    const { partner, coupon } = await makePartner()
    const buyer = await makeUser({ email: 'customer@example.org' })
    expect(await attribution(buyer._id, coupon._id, 'customer@example.org')).toMatchObject({ partnerId: partner._id })
  })
})

describe('ChatGPT Ads conversions (OpenAI Conversions API)', () => {
  const adsDeps = (stripe: StripePort | null = fakeStripe()) => {
    const sent: ConversionEvent[] = []
    const d: BillingDeps = { db, stripe, ads: { send: async (events) => void sent.push(...events) } }
    return { d, sent }
  }
  const consented = { oai_consent: '1', oai_oppref: 'opp-abc', oai_obref: 'ob-123' }

  it('sends subscription_created once the first subscription checkout is paid, with the session id as event id', async () => {
    const user = await makeUser()
    const { d, sent } = adsDeps()
    const s = session({ mode: 'subscription', amount_total: 199, metadata: { user_id: user._id.toHexString(), plan_type: 'trial', language: 'fr', ...consented } })
    await handleStripeEvent(evt('checkout.session.completed', s), d)
    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({
      id: s.id,
      type: 'subscription_created',
      action_source: 'web',
      oppref: 'opp-abc',
      user: { obref: 'ob-123' },
      data: { type: 'plan_enrollment', plan_id: 'trial', amount: 199, currency: 'EUR' },
    })
    expect(sent[0].source_url).toMatch(/^https?:\/\/[^/]+\/fr\//)
    // Nothing personal: no e-mail, name, birth data or reading content in the event.
    expect(JSON.stringify(sent[0])).not.toMatch(/@|example\.com|birth|question|reading/i)
  })

  it('sends nothing without marketing consent, for unpaid sessions and for the single reading', async () => {
    const user = await makeUser()
    const uid = user._id.toHexString()
    const { d, sent } = adsDeps()
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'subscription', amount_total: 199, metadata: { user_id: uid, plan_type: 'trial' } })), d)
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'subscription', payment_status: 'unpaid', amount_total: 990, metadata: { user_id: uid, plan_type: 'monthly', ...consented } })), d)
    await handleStripeEvent(evt('checkout.session.completed', session({ mode: 'payment', amount_total: 399, payment_intent: 'pi_x', metadata: { user_id: uid, plan_type: 'premium', ...consented } })), d)
    expect(sent).toHaveLength(0)
  })

  it('tracks renewals separately as the custom event subscription_renewed', async () => {
    const user = await makeUser()
    const uid = user._id.toHexString()
    const sub = subscription(uid, { metadata: { user_id: uid, plan_type: 'trial', subscription_type: 'trial', ...consented } })
    const { d, sent } = adsDeps()
    await handleStripeEvent(evt('customer.subscription.created', sub), d)
    const subDetails = { subscription_details: { subscription: sub.id, metadata: { plan_type: 'trial', ...consented } } }
    // The trial-fee invoice is part of the first checkout, not a renewal.
    await handleStripeEvent(evt('invoice.paid', invoice(sub.id, { amount_paid: 199, billing_reason: 'subscription_create', parent: subDetails })), d)
    expect(sent).toHaveLength(0)
    const cycle = invoice(sub.id, { amount_paid: 990, billing_reason: 'subscription_cycle', parent: subDetails })
    await handleStripeEvent(evt('invoice.paid', cycle), d)
    expect(sent).toEqual([
      expect.objectContaining({
        id: `renewal_${cycle.id}`,
        type: 'custom',
        custom_event_name: 'subscription_renewed',
        action_source: 'other',
        oppref: 'opp-abc',
        data: { type: 'custom', plan_id: 'monthly', amount: 990, currency: 'EUR' },
      }),
    ])
  })

  it('never lets a tracking failure break the webhook', async () => {
    const user = await makeUser()
    const d: BillingDeps = { db, stripe: fakeStripe(), ads: { send: async () => { throw new Error('boom') } } }
    const s = session({ mode: 'subscription', amount_total: 990, metadata: { user_id: user._id.toHexString(), plan_type: 'monthly', ...consented } })
    expect(await handleStripeEvent(evt('checkout.session.completed', s), d)).toBe('processed')
  })
})
