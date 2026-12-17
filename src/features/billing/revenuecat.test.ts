import { MongoClient, ObjectId, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import type { Subscription } from '@/db/schemas/commerce'
import { getEntitlements } from '@/server/entitlements'
import { STRIPE_PLANS } from './catalog'
import { applyRevenueCatEvent, planRevenueCatEvent, tierOfProduct, type RevenueCatEvent } from './revenuecat'
import { NOT_STRIPE_ID, isStripeSubscription, subscriptionSource } from './sources'

let server: MongoMemoryServer
let client: MongoClient
let db: Db

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('revenuecat-test')
  // getEntitlements() uses the shared connection: point it at the same in-memory db.
  process.env.MONGODB_URI = server.getUri()
  process.env.MONGODB_DB = 'revenuecat-test'
  await db.collection('subscriptions').createIndex({ stripeSubscriptionId: 1 }, { unique: true })
}, 120_000)

afterAll(async () => {
  await client?.close()
  await server?.stop()
})

const T0 = Date.UTC(2026, 11, 1)
const DAY = 86_400_000
const userId = new ObjectId()
let seq = 0

beforeEach(async () => {
  for (const c of await db.collections()) await c.deleteMany({})
  await db.collection('users').insertOne({ _id: userId, email: 'app@example.com' })
})

const event = (type: string, over: Partial<RevenueCatEvent> = {}): RevenueCatEvent => ({
  id: `evt-${++seq}`,
  type,
  event_timestamp_ms: T0 + seq * 1000,
  app_user_id: userId.toHexString(),
  original_app_user_id: '$RCAnonymousID:abc',
  aliases: ['$RCAnonymousID:abc', userId.toHexString()],
  product_id: 'premium_monthly',
  period_type: 'NORMAL',
  purchased_at_ms: T0,
  expiration_at_ms: T0 + 30 * DAY,
  store: 'APP_STORE',
  environment: 'PRODUCTION',
  original_transaction_id: '1000000123',
  transaction_id: '1000000123',
  ...over,
})

const row = () => db.collection<Subscription>('subscriptions').findOne({ stripeSubscriptionId: 'rc_app_store_1000000123' })
const now = new Date(T0 + DAY)

describe('RevenueCat event mapping', () => {
  it('maps products to tiers (map, Play base plans, then the name)', () => {
    expect(tierOfProduct('premium_yearly')).toBe('yearly')
    expect(tierOfProduct('premium_yearly:annual-base')).toBe('yearly')
    expect(tierOfProduct('com.x.pro.annual')).toBe('yearly')
    expect(tierOfProduct('com.x.pro')).toBe('monthly')
    expect(tierOfProduct('odd', { odd: 'yearly' })).toBe('yearly')
  })

  it('plans the row for each event type', () => {
    const purchase = planRevenueCatEvent(event('INITIAL_PURCHASE', { period_type: 'TRIAL', product_id: 'premium_yearly' }))
    expect(purchase).toMatchObject({ kind: 'upsert', key: 'rc_app_store_1000000123', create: true, userIds: [userId.toHexString()] })
    expect(purchase.kind === 'upsert' && purchase.set).toMatchObject({
      source: 'app_store',
      status: 'trialing',
      subscriptionType: 'trial',
      stripeProductId: STRIPE_PLANS.yearly.productId,
      storeProductId: 'premium_yearly',
      cancelAtPeriodEnd: false,
    })
    expect(planRevenueCatEvent(event('RENEWAL', { store: 'PLAY_STORE' }))).toMatchObject({ key: 'rc_play_store_1000000123', set: { source: 'play_store', status: 'active' } })
    expect(planRevenueCatEvent(event('CANCELLATION'))).toMatchObject({ set: { cancelAtPeriodEnd: true } })
    expect(planRevenueCatEvent(event('CANCELLATION', { cancel_reason: 'CUSTOMER_SUPPORT' }))).toMatchObject({ set: { status: 'canceled' } })
    expect(planRevenueCatEvent(event('EXPIRATION'))).toMatchObject({ set: { status: 'canceled' } })
    expect(planRevenueCatEvent(event('BILLING_ISSUE'))).toMatchObject({ create: false, set: { billingIssue: true } })
    expect(planRevenueCatEvent(event('PRODUCT_CHANGE', { new_product_id: 'premium_yearly' }))).toMatchObject({ create: false, set: { pendingProductId: 'premium_yearly' } })
    expect(planRevenueCatEvent(event('TRANSFER', { transferred_from: [userId.toHexString()], transferred_to: ['$RCAnonymousID:x'] }))).toMatchObject({ kind: 'ignore' })
    expect(planRevenueCatEvent(event('SUBSCRIBER_ALIAS'))).toMatchObject({ kind: 'ignore', reason: 'alias' })
    expect(planRevenueCatEvent(event('INITIAL_PURCHASE', { store: 'STRIPE' }))).toMatchObject({ kind: 'ignore' })
    expect(planRevenueCatEvent(event('INITIAL_PURCHASE', { app_user_id: '$RCAnonymousID:x', aliases: [], original_app_user_id: null }))).toMatchObject({ kind: 'ignore', reason: 'no_account_id' })
    expect(planRevenueCatEvent(event('TEST'))).toMatchObject({ kind: 'ignore' })
  })

  it('keeps store rows away from Stripe code', () => {
    expect(subscriptionSource({ stripeSubscriptionId: 'rc_play_store_1', source: 'play_store' })).toBe('play_store')
    expect(subscriptionSource({ stripeSubscriptionId: 'manual_grant_1' })).toBe('manual_grant')
    expect(isStripeSubscription({ stripeSubscriptionId: 'sub_123' })).toBe(true)
    expect(isStripeSubscription({ stripeSubscriptionId: 'rc_app_store_1' })).toBe(false)
    expect(NOT_STRIPE_ID.test('rc_app_store_1') && NOT_STRIPE_ID.test('manual_grant_1') && !NOT_STRIPE_ID.test('sub_1')).toBe(true)
  })
})

describe('RevenueCat webhook → subscriptions mirror', () => {
  it('grants Premium like a Stripe subscription, through the whole lifecycle', async () => {
    expect(await applyRevenueCatEvent(db, event('INITIAL_PURCHASE'), { now })).toEqual({ outcome: 'applied' })
    const created = await row()
    expect(created).toMatchObject({ userId, status: 'active', source: 'app_store', subscriptionType: 'monthly', stripeCustomerId: 'revenuecat', cancelAtPeriodEnd: false })
    expect(created?.currentPeriodEnd?.getTime()).toBe(T0 + 30 * DAY)

    vi.useFakeTimers({ now: T0 + DAY, toFake: ['Date'] })
    try {
      expect(await getEntitlements(userId)).toMatchObject({ subscription: true, subscriptionType: 'monthly', premium: true, manualGrant: false })

      await applyRevenueCatEvent(db, event('CANCELLATION'), { now })
      expect(await row()).toMatchObject({ status: 'active', cancelAtPeriodEnd: true })
      expect((await getEntitlements(userId)).premium).toBe(true)

      await applyRevenueCatEvent(db, event('UNCANCELLATION'), { now })
      expect(await row()).toMatchObject({ status: 'active', cancelAtPeriodEnd: false })

      await applyRevenueCatEvent(db, event('RENEWAL', { purchased_at_ms: T0 + 30 * DAY, expiration_at_ms: T0 + 60 * DAY }), { now })
      expect((await row())?.currentPeriodEnd?.getTime()).toBe(T0 + 60 * DAY)

      await applyRevenueCatEvent(db, event('EXPIRATION', { expiration_at_ms: T0 + 60 * DAY }), { now })
      expect(await row()).toMatchObject({ status: 'canceled' })
      expect(await getEntitlements(userId)).toMatchObject({ subscription: false, premium: false })
    } finally {
      vi.useRealTimers()
    }
    expect(await db.collection('subscriptions').countDocuments()).toBe(1)
  })

  it('maps a yearly trial to a trial of the yearly tier', async () => {
    await applyRevenueCatEvent(db, event('INITIAL_PURCHASE', { product_id: 'premium_yearly', period_type: 'TRIAL', expiration_at_ms: T0 + 7 * DAY }), { now })
    vi.useFakeTimers({ now: T0 + DAY, toFake: ['Date'] })
    try {
      expect(await getEntitlements(userId)).toMatchObject({ subscription: true, subscriptionType: 'trial', premium: true })
    } finally {
      vi.useRealTimers()
    }
  })

  it('is idempotent by event id', async () => {
    const purchase = event('INITIAL_PURCHASE')
    expect((await applyRevenueCatEvent(db, purchase, { now })).outcome).toBe('applied')
    expect((await applyRevenueCatEvent(db, purchase, { now })).outcome).toBe('duplicate')
    expect(await db.collection('subscriptions').countDocuments()).toBe(1)
    expect(await db.collection('revenuecatEvents').countDocuments()).toBe(1)
  })

  it('skips an event older than the newest one applied (late redelivery)', async () => {
    const early = event('CANCELLATION')
    const later = event('RENEWAL', { expiration_at_ms: T0 + 60 * DAY })
    await applyRevenueCatEvent(db, later, { now })
    expect((await applyRevenueCatEvent(db, early, { now })).outcome).toBe('stale')
    expect(await row()).toMatchObject({ cancelAtPeriodEnd: false })
  })

  it('ignores events for unknown accounts and updates-only events without a row (answered ok)', async () => {
    expect((await applyRevenueCatEvent(db, event('INITIAL_PURCHASE', { app_user_id: new ObjectId().toHexString(), aliases: [], original_app_user_id: null }), { now })).outcome).toBe('ignored')
    expect((await applyRevenueCatEvent(db, event('BILLING_ISSUE'), { now })).outcome).toBe('ignored')
    expect(await db.collection('subscriptions').countDocuments()).toBe(0)
  })

  it('keeps access through a billing issue (grace period) and never marks the row past_due', async () => {
    await applyRevenueCatEvent(db, event('INITIAL_PURCHASE'), { now })
    await applyRevenueCatEvent(db, event('BILLING_ISSUE', { expiration_at_ms: T0 + 46 * DAY }), { now })
    expect(await row()).toMatchObject({ status: 'active', billingIssue: true })
    expect((await row())?.currentPeriodEnd?.getTime()).toBe(T0 + 46 * DAY)
  })

  it('moves the store rows on TRANSFER', async () => {
    const other = new ObjectId()
    await db.collection('users').insertOne({ _id: other, email: 'other@example.com' })
    await applyRevenueCatEvent(db, event('INITIAL_PURCHASE'), { now })
    await applyRevenueCatEvent(db, event('TRANSFER', { transferred_from: [userId.toHexString()], transferred_to: [other.toHexString()] }), { now })
    expect((await row())?.userId.toHexString()).toBe(other.toHexString())
  })

  it('removes the ledger entry when applying fails, so the retry works', async () => {
    const broken = event('INITIAL_PURCHASE')
    const failing = { ...db, collection: (name: string) => (name === 'subscriptions' ? { findOne: () => Promise.reject(new Error('db down')) } : db.collection(name)) } as unknown as Db
    await expect(applyRevenueCatEvent(failing, broken, { now })).rejects.toThrow('db down')
    expect(await db.collection('revenuecatEvents').countDocuments({ _id: broken.id as never })).toBe(0)
    expect((await applyRevenueCatEvent(db, broken, { now })).outcome).toBe('applied')
  })
})
