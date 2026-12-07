import { MongoClient, ObjectId, type Db } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import type { Commission, CommissionStatement, Partner } from '@/db/schemas/partners'
import { computeCommissionCents } from './calc'
import { buildCreditNotePdf } from './creditNote'
import { nextCreditNoteNumber, releaseCommissions, runSettlement } from './settlement'

let server: MongoMemoryServer
let client: MongoClient
let db: Db

beforeAll(async () => {
  server = await MongoMemoryServer.create()
  client = await new MongoClient(server.getUri()).connect()
  db = client.db('settlement-test')
}, 120_000)
afterAll(async () => {
  await client?.close()
  await server?.stop()
})
beforeEach(async () => {
  for (const c of await db.collections()) await c.deleteMany({})
})

async function partner(): Promise<Partner> {
  const now = new Date()
  const p: Partner = {
    _id: new ObjectId(), userId: null, status: 'approved', firstName: 'Luna', lastName: 'Stern', company: null, email: 'luna@p.test', address: 'Weg 1', country: 'CH',
    socialMediaLink: null, iban: 'CH9300762011623852957', paypalEmail: null, trackingSlug: 'LUNA20', discountCode: 'LUNA20', couponId: null, adminNotes: null, preferredLanguage: null,
    termsAcceptedAt: now, taxConfirmationAt: now, approvedAt: now, rejectedAt: null, pausedAt: null, createdAt: now, updatedAt: now,
  }
  await db.collection<Partner>('partners').insertOne(p)
  return p
}

async function commission(partnerId: ObjectId, gross: number, releaseDate: string, status: Commission['status'] = 'pending', type = 'monthly') {
  const now = new Date()
  const c: Commission = {
    _id: new ObjectId(), partnerId, referralId: null, customerUserId: new ObjectId(), customerEmail: 'c@x.test', type, status,
    grossPayment: { amount: gross, currency: 'eur' }, commission: { amount: computeCommissionCents(gross), currency: 'eur' },
    paymentDate: new Date(new Date(releaseDate).getTime() - 20 * 86_400_000), releaseDate: new Date(releaseDate), statementId: null,
    stripe: { chargeId: null, invoiceId: null, paymentIntentId: null, reference: new ObjectId().toHexString() }, createdAt: now, updatedAt: now,
  }
  await db.collection<Commission>('commissions').insertOne(c)
  return c
}

describe('release', () => {
  it('flips due pending commissions only', async () => {
    const p = await partner()
    await commission(p._id, 990, '2026-07-01T00:00:00Z')
    await commission(p._id, 990, '2026-08-01T00:00:00Z')
    expect(await releaseCommissions(db, new Date('2026-07-10T06:20:00Z'))).toEqual({ released: 1 })
    expect(await releaseCommissions(db, new Date('2026-07-10T06:20:00Z'))).toEqual({ released: 0 })
  })
})

describe('monthly settlement', () => {
  it('settles ≥ €10 with a credit note and PDF, carries smaller totals, respects the cutoff, is idempotent', async () => {
    const big = await partner()
    const small = await partner()
    await commission(big._id, 7490, '2026-07-10T00:00:00Z', 'released', 'annual') // 35.58
    await commission(big._id, 990, '2026-07-24T23:59:00Z') // 4.70, still pending but due
    await commission(big._id, 990, '2026-07-25T03:00:00Z') // after the cutoff → next month
    await commission(small._id, 990, '2026-07-05T00:00:00Z', 'released') // 4.70 < 10 → carried over

    const stored = new Map<string, Buffer>()
    const run = () => runSettlement(db, { now: new Date('2026-07-25T07:00:00Z'), store: async (k, pdf) => void stored.set(k, pdf) })
    const first = await run()
    expect(first.period).toBe('2026-07')
    const settled = first.results.find((r) => r.partnerId === big._id.toHexString())!
    expect(settled).toMatchObject({ action: 'settled', total: 4028, count: 2, creditNoteNumber: 'KG-2026-000001' })
    expect(first.results.find((r) => r.partnerId === small._id.toHexString())).toMatchObject({ action: 'carried_over', total: 470 })

    const statement = await db.collection<CommissionStatement>('commissionStatements').findOne({ partnerId: big._id })
    expect(statement).toMatchObject({ status: 'open', conversionCount: 2, total: { amount: 4028, currency: 'eur' } })
    expect(stored.get(statement!.pdfStorageKey!)?.subarray(0, 4).toString()).toBe('%PDF')
    expect(await db.collection('commissions').countDocuments({ statementId: statement!._id, status: 'settled' })).toBe(2)

    const second = await run()
    expect(second.results.find((r) => r.partnerId === big._id.toHexString())).toBeUndefined() // nothing left before the cutoff
    expect(await db.collection('commissionStatements').countDocuments()).toBe(1)
  })

  it('dry run reports without writing', async () => {
    const p = await partner()
    await commission(p._id, 7490, '2026-07-10T00:00:00Z', 'released')
    const res = await runSettlement(db, { now: new Date('2026-07-25T07:00:00Z'), dryRun: true })
    expect(res.results[0]).toMatchObject({ action: 'would_settle', total: 3558 })
    expect(await db.collection('commissionStatements').countDocuments()).toBe(0)
  })

  it('negative refund adjustments net against the total', async () => {
    const p = await partner()
    await commission(p._id, 7490, '2026-07-10T00:00:00Z', 'released')
    await commission(p._id, -990, '2026-07-12T00:00:00Z', 'released', 'refund_adjustment')
    const res = await runSettlement(db, { now: new Date('2026-07-25T07:00:00Z') })
    expect(res.results[0]).toMatchObject({ action: 'settled', total: 3558 - 470 })
  })

  it('credit-note numbers are sequential', async () => {
    const now = new Date('2026-07-25T07:00:00Z')
    expect(await nextCreditNoteNumber(db, now)).toBe('KG-2026-000001')
    expect(await nextCreditNoteNumber(db, now)).toBe('KG-2026-000002')
  })
})

describe('credit-note PDF', () => {
  it('renders a valid PDF with the line items', () => {
    const pdf = buildCreditNotePdf(
      { firstName: 'Luna', lastName: 'Stern', email: 'l@p.test', iban: 'CH93', discountCode: 'LUNA20' },
      { period: '2026-07', creditNoteNumber: 'KG-2026-000007', total: 4028, conversionCount: 2 },
      [{ type: 'annual', paymentDate: new Date('2026-06-20'), gross: 7490, commission: 3558 }],
    )
    expect(pdf.subarray(0, 4).toString()).toBe('%PDF')
    expect(pdf.length).toBeGreaterThan(1000)
  })
})
