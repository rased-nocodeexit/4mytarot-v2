/**
 * Commission release (daily) and the monthly settlement run on the 25th (ports of v1
 * release-affiliate-commissions and run-affiliate-settlement). The db and the PDF store
 * are injected, so both run against mongodb-memory-server in tests.
 */
import { ObjectId, type Db } from 'mongodb'
import type { Commission, CommissionStatement } from '@/db/schemas/partners'
import type { Counter } from '@/db/schemas/system'
import { MIN_PAYOUT_CENTS, formatCreditNoteNumber, settlementWindow } from './calc'
import { buildCreditNotePdf } from './creditNote'
import type { PartnerDoc } from './ledger'
import { revealPayout } from './payout'

export type PdfStore = (key: string, pdf: Buffer) => Promise<void>

/** pending → released once the 20-day refund window has passed. Idempotent. */
export async function releaseCommissions(db: Db, now = new Date()): Promise<{ released: number }> {
  const res = await db
    .collection<Commission>('commissions')
    .updateMany({ status: 'pending', releaseDate: { $lte: now } }, { $set: { status: 'released', updatedAt: now } })
  return { released: res.modifiedCount }
}

/** Sequential credit-note number from an atomic counter document (v1 sequence). */
export async function nextCreditNoteNumber(db: Db, now = new Date()): Promise<string> {
  const counter = await db
    .collection<Counter>('counters')
    .findOneAndUpdate({ _id: 'creditNote' }, { $inc: { value: 1 } }, { upsert: true, returnDocument: 'after' })
  return formatCreditNoteNumber(now.getUTCFullYear(), counter?.value ?? 1)
}

async function stamp(db: Db, ids: ObjectId[], statementId: ObjectId): Promise<number> {
  const res = await db
    .collection<Commission>('commissions')
    // Same status filter as the selection: a commission reversed by a refund in between is
    // not settled (the run then undoes the statement and the next run redoes it).
    .updateMany(
      { _id: { $in: ids }, statementId: null, status: { $in: ['pending', 'released'] } },
      { $set: { statementId, status: 'settled', updatedAt: new Date() } },
    )
  return res.modifiedCount
}

/** Recomputes a statement's total/count from what is actually attached to it. */
async function refreshTotals(db: Db, statementId: ObjectId): Promise<void> {
  const rows = await db.collection<Commission>('commissions').find({ statementId }, { projection: { commission: 1 } }).toArray()
  await db.collection<CommissionStatement>('commissionStatements').updateOne(
    { _id: statementId },
    { $set: { 'total.amount': rows.reduce((s, c) => s + c.commission.amount, 0), conversionCount: rows.length, updatedAt: new Date() } },
  )
}

export const creditNoteKey = (partnerId: ObjectId, creditNoteNumber: string) => `${partnerId.toHexString()}/${creditNoteNumber}.pdf`

/** Builds and stores the PDF of a statement; returns the storage key. */
export async function generateCreditNote(db: Db, statementId: ObjectId, store: PdfStore): Promise<string | null> {
  const statement = await db.collection<CommissionStatement>('commissionStatements').findOne({ _id: statementId })
  if (!statement) return null
  const partner = await db.collection<PartnerDoc>('partners').findOne({ _id: statement.partnerId })
  if (!partner) return null
  const items = await db.collection<Commission>('commissions').find({ statementId }).sort({ paymentDate: 1 }).toArray()
  const pdf = buildCreditNotePdf(
    {
      firstName: partner.firstName,
      lastName: partner.lastName,
      company: partner.company,
      address: partner.address,
      country: partner.country,
      email: partner.email,
      iban: revealPayout(partner.iban),
      paypalEmail: revealPayout(partner.paypalEmail),
      discountCode: partner.discountCode,
    },
    { period: statement.period, creditNoteNumber: statement.creditNoteNumber, total: statement.total.amount, conversionCount: statement.conversionCount, issuedAt: statement.createdAt },
    items.map((c) => ({ type: c.type, paymentDate: c.paymentDate, gross: c.grossPayment.amount, commission: c.commission.amount })),
  )
  const key = creditNoteKey(partner._id, statement.creditNoteNumber)
  await store(key, pdf)
  await db.collection<CommissionStatement>('commissionStatements').updateOne({ _id: statementId }, { $set: { pdfStorageKey: key, updatedAt: new Date() } })
  return key
}

export interface SettlementResult {
  partnerId: string
  total: number
  count: number
  action: 'carried_over' | 'would_settle' | 'settled' | 'restamped_existing' | 'already_settled' | 'partner_missing' | 'stamp_failed' | 'statement_failed'
  statementId?: string
  creditNoteNumber?: string
  pdfStorageKey?: string | null
  error?: string
}

/**
 * Settles every commission due before the cutoff (start of the 25th) and not yet on a
 * statement — 'pending' rows past their release date count too, so the run does not depend
 * on the release job having run first. Per partner: total < €10 rolls over; otherwise a
 * statement (period YYYY-MM, credit-note number, status open) is created, the commissions
 * are stamped 'settled' (all or nothing) and the PDF is stored. Idempotent per
 * (partner, period); { dryRun } only reports.
 */
export async function runSettlement(db: Db, opts: { now?: Date; dryRun?: boolean; store?: PdfStore } = {}): Promise<{ period: string; dryRun: boolean; results: SettlementResult[] }> {
  const now = opts.now ?? new Date()
  const dryRun = opts.dryRun === true
  const { period, cutoff } = settlementWindow(now)
  const eligible = await db
    .collection<Commission>('commissions')
    .find({ status: { $in: ['pending', 'released'] }, statementId: null, releaseDate: { $lt: cutoff } })
    .toArray()

  const byPartner = new Map<string, Commission[]>()
  for (const c of eligible) {
    const key = c.partnerId.toHexString()
    byPartner.set(key, [...(byPartner.get(key) ?? []), c])
  }

  const statements = db.collection<CommissionStatement>('commissionStatements')
  const results: SettlementResult[] = []
  for (const [partnerKey, commissions] of byPartner) {
    const partnerId = new ObjectId(partnerKey)
    const total = commissions.reduce((s, c) => s + c.commission.amount, 0)
    const count = commissions.length
    const ids = commissions.map((c) => c._id)
    if (total < MIN_PAYOUT_CENTS) {
      results.push({ partnerId: partnerKey, total, count, action: 'carried_over' })
      continue
    }
    if (dryRun) {
      results.push({ partnerId: partnerKey, total, count, action: 'would_settle' })
      continue
    }

    const existing = await statements.findOne({ partnerId, period })
    if (existing) {
      // An earlier run created the statement but did not stamp everything: attach the rest.
      const stamped = await stamp(db, ids, existing._id)
      if (stamped > 0) await refreshTotals(db, existing._id)
      results.push({ partnerId: partnerKey, total, count, statementId: existing._id.toHexString(), action: stamped > 0 ? 'restamped_existing' : 'already_settled' })
      continue
    }

    const partner = await db.collection<PartnerDoc>('partners').findOne({ _id: partnerId }, { projection: { _id: 1 } })
    if (!partner) {
      results.push({ partnerId: partnerKey, total, count, action: 'partner_missing' })
      continue
    }

    const creditNoteNumber = await nextCreditNoteNumber(db, now)
    const statementId = new ObjectId()
    try {
      await statements.insertOne({
        _id: statementId,
        partnerId,
        period,
        creditNoteNumber,
        conversionCount: count,
        total: { amount: total, currency: 'eur' },
        status: 'open',
        pdfStorageKey: null,
        payoutDate: null,
        paymentReference: null,
        createdAt: now,
        updatedAt: now,
      })
    } catch (error) {
      results.push({ partnerId: partnerKey, total, count, action: 'statement_failed', error: String(error) })
      continue
    }

    const stamped = await stamp(db, ids, statementId)
    if (stamped !== ids.length) {
      // Not atomic in effect → undo and let the next run redo it.
      await db.collection<Commission>('commissions').updateMany({ statementId }, { $set: { statementId: null, status: 'released', updatedAt: new Date() } })
      await statements.deleteOne({ _id: statementId })
      results.push({ partnerId: partnerKey, total, count, action: 'stamp_failed', error: `stamped ${stamped}/${ids.length}` })
      continue
    }

    // A PDF failure must not undo the settlement: the data is authoritative, the PDF can be regenerated.
    let pdfStorageKey: string | null = null
    if (opts.store) {
      try {
        pdfStorageKey = await generateCreditNote(db, statementId, opts.store)
      } catch (error) {
        console.error('[SETTLEMENT] pdf generation failed', String(error))
      }
    }
    results.push({ partnerId: partnerKey, total, count, action: 'settled', statementId: statementId.toHexString(), creditNoteNumber, pdfStorageKey })
  }
  console.log(`[SETTLEMENT] period=${period} dryRun=${dryRun} partners=${results.length}`)
  return { period, dryRun, results }
}
