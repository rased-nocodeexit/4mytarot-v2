import { MongoClient, ObjectId, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { INDEXES, ensureIndexes } from './collections'
import { couponSchema } from './schemas/commerce'
import { userSchema, type User } from './schemas/users'

let server: MongoMemoryServer
let client: MongoClient
let db: Db

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('test')
  await ensureIndexes(db)
}, 120_000)

afterAll(async () => {
  await client?.close()
  await server?.stop()
})

function user(overrides: Partial<User> = {}): User {
  const now = new Date()
  return {
    _id: new ObjectId(),
    email: `${new ObjectId().toHexString()}@example.com`,
    emailVerified: null,
    passwordHash: null,
    passwordAlgo: null,
    roles: ['user'],
    isBlocked: false,
    displayName: null,
    preferredLanguage: 'de',
    ageVerified: false,
    birth: { date: null, time: null, place: null },
    signOverrides: { sun: null, moon: null, rising: null },
    emailOptIns: { weeklyImpulse: false, monthlyMessage: false, lunarEvents: false, annualReading: false },
    weeklyImpulseTheme: null,
    stripeCustomerId: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

describe('indexes', () => {
  it('creates every declared index', async () => {
    for (const [name, specs] of Object.entries(INDEXES)) {
      if (specs.length === 0) continue
      const existing = await db.collection(name).indexes()
      // +1 for the default _id index
      expect(existing.length, name).toBe(specs.length + 1)
    }
  })

  it('allows many documents without a legacy id or optional unique value', async () => {
    const users = db.collection<User>('users')
    await users.insertMany([user(), user()])
    const partners = db.collection('partners')
    await partners.insertMany([
      { email: 'a@example.com', discountCode: null },
      { email: 'b@example.com', discountCode: null },
    ])
  })

  it('rejects a duplicate value once it is set', async () => {
    const partners = db.collection('partners')
    await partners.insertOne({ email: 'c@example.com', discountCode: 'MOND20' })
    await expect(partners.insertOne({ email: 'd@example.com', discountCode: 'MOND20' })).rejects.toThrow(/duplicate key/)
    await expect(db.collection<User>('users').insertOne(user({ email: 'c@example.com' }))).resolves.toBeTruthy()
    await expect(db.collection<User>('users').insertOne(user({ email: 'c@example.com' }))).rejects.toThrow(/duplicate key/)
  })

  it('keeps one personal text per user, type, period and language', async () => {
    const doc = { userId: new ObjectId(), type: 'dailyHoroscope', periodKey: '2026-11-29', lang: 'de' }
    await db.collection('personalContent').insertOne({ ...doc })
    await expect(db.collection('personalContent').insertOne({ ...doc })).rejects.toThrow(/duplicate key/)
  })
})

describe('schemas', () => {
  it('accepts a complete user and normalises the email', () => {
    const parsed = userSchema.parse(user({ email: 'Someone@Example.COM' }))
    expect(parsed.email).toBe('someone@example.com')
  })

  it('rejects a coupon with both or neither discount', () => {
    const base = {
      _id: new ObjectId(),
      code: 'mond20',
      maxUses: null,
      currentUses: 0,
      validFrom: null,
      validUntil: null,
      isActive: true,
      partnerId: null,
      createdBy: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    expect(couponSchema.safeParse({ ...base, discountPercent: 20, discountAmount: null }).data?.code).toBe('MOND20')
    expect(couponSchema.safeParse({ ...base, discountPercent: null, discountAmount: null }).success).toBe(false)
    expect(
      couponSchema.safeParse({ ...base, discountPercent: 20, discountAmount: { amount: 500, currency: 'eur' } }).success,
    ).toBe(false)
  })
})
