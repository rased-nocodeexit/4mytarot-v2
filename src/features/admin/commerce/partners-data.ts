import 'server-only'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { Coupon } from '@/db/schemas/commerce'
import type { Commission, CommissionStatement, Partner, PartnerReferral } from '@/db/schemas/partners'
import { aggregatePartner, maskPayout, type PartnerAggregate } from './partners-logic'
import { revealPayout } from './payout'

export interface PartnerRow extends PartnerAggregate {
  id: string
  firstName: string
  lastName: string
  name: string
  company: string | null
  email: string
  status: string
  discountCode: string | null
  couponId: string | null
  address: string
  country: string
  socialMediaLink: string | null
  /** Masked IBAN / PayPal for the table (full values only via the audited reveal action). */
  payoutMasked: string | null
  payoutKind: 'iban' | 'paypal' | null
  payoutSealed: boolean
  hasUser: boolean
  adminNotes: string | null
  preferredLanguage: string | null
  createdAt: Date
  approvedAt: Date | null
  rejectedAt: Date | null
  pausedAt: Date | null
}

export interface StatementRow {
  id: string
  partnerId: string
  partnerName: string
  period: string
  creditNoteNumber: string
  /** cents */
  total: number
  conversionCount: number
  status: string
  payoutDate: Date | null
  paymentReference: string | null
  hasPdf: boolean
  createdAt: Date
}

export interface CommissionRow {
  id: string
  partnerId: string
  partnerName: string
  customerEmail: string | null
  type: string
  status: string
  /** cents */
  gross: number
  /** cents */
  commission: number
  paymentDate: Date
  releaseDate: Date
  statementId: string | null
  reference: string | null
}

const fullName = (p: Pick<Partner, 'firstName' | 'lastName'>) => `${p.firstName} ${p.lastName}`.trim()

export async function loadPartnersPage(): Promise<{ partners: PartnerRow[]; statements: StatementRow[]; commissions: CommissionRow[] }> {
  const db = await getDb()
  const [partners, commissions, statements, coupons, referrals] = await Promise.all([
    db.collection<Partner & { preferredLanguage?: string | null }>('partners').find({}).sort({ createdAt: -1 }).toArray(),
    db.collection<Commission>('commissions').find({}).sort({ paymentDate: -1 }).toArray(),
    db.collection<CommissionStatement>('commissionStatements').find({}).sort({ createdAt: -1 }).toArray(),
    db
      .collection<Coupon>('coupons')
      .find({ partnerId: { $ne: null } }, { projection: { partnerId: 1, currentUses: 1 } })
      .toArray(),
    db
      .collection<PartnerReferral>('partnerReferrals')
      .aggregate<{ _id: ObjectId; n: number }>([{ $group: { _id: '$partnerId', n: { $sum: 1 } } }])
      .toArray(),
  ])

  const names = new Map(partners.map((p) => [p._id.toHexString(), fullName(p) || p.email]))
  const lite = {
    commissions: commissions.map((c) => ({ partnerId: c.partnerId.toHexString(), type: c.type, status: c.status, commission: c.commission.amount })),
    statements: statements.map((s) => ({ partnerId: s.partnerId.toHexString(), status: s.status, total: s.total.amount, payoutDate: s.payoutDate })),
    coupons: coupons.map((c) => ({ partnerId: c.partnerId?.toHexString() ?? null, currentUses: c.currentUses ?? 0 })),
    referralCounts: Object.fromEntries(referrals.map((r) => [String(r._id), r.n])),
  }

  return {
    partners: partners.map((p) => {
      const id = p._id.toHexString()
      const iban = revealPayout(p.iban)
      const paypal = revealPayout(p.paypalEmail)
      const sealed = Boolean(iban.error || paypal.error)
      const payoutKind = p.iban ? 'iban' : p.paypalEmail ? 'paypal' : null
      return {
        id,
        firstName: p.firstName,
        lastName: p.lastName,
        name: fullName(p),
        company: p.company,
        email: p.email,
        status: p.status,
        discountCode: p.discountCode,
        couponId: p.couponId?.toHexString() ?? null,
        address: p.address,
        country: p.country,
        socialMediaLink: p.socialMediaLink,
        payoutMasked: maskPayout(iban.value ?? paypal.value),
        payoutKind,
        payoutSealed: sealed,
        hasUser: Boolean(p.userId),
        adminNotes: p.adminNotes,
        preferredLanguage: p.preferredLanguage ?? null,
        createdAt: p.createdAt,
        approvedAt: p.approvedAt,
        rejectedAt: p.rejectedAt,
        pausedAt: p.pausedAt,
        ...aggregatePartner(id, lite),
      }
    }),
    statements: statements.map((s) => ({
      id: s._id.toHexString(),
      partnerId: s.partnerId.toHexString(),
      partnerName: names.get(s.partnerId.toHexString()) ?? '-',
      period: s.period,
      creditNoteNumber: s.creditNoteNumber,
      total: s.total.amount,
      conversionCount: s.conversionCount,
      status: s.status,
      payoutDate: s.payoutDate,
      paymentReference: s.paymentReference,
      hasPdf: Boolean(s.pdfStorageKey),
      createdAt: s.createdAt,
    })),
    commissions: commissions.map((c) => ({
      id: c._id.toHexString(),
      partnerId: c.partnerId.toHexString(),
      partnerName: names.get(c.partnerId.toHexString()) ?? '-',
      customerEmail: c.customerEmail,
      type: c.type,
      status: c.status,
      gross: c.grossPayment.amount,
      commission: c.commission.amount,
      paymentDate: c.paymentDate,
      releaseDate: c.releaseDate,
      statementId: c.statementId?.toHexString() ?? null,
      reference: c.stripe?.invoiceId ?? c.stripe?.paymentIntentId ?? c.stripe?.chargeId ?? c.stripe?.reference ?? null,
    })),
  }
}
