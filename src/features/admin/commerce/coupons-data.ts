import 'server-only'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { Coupon, CouponRedemption } from '@/db/schemas/commerce'
import type { Partner } from '@/db/schemas/partners'

export interface CouponRow {
  id: string
  code: string
  discountPercent: number | null
  /** cents */
  discountAmountCents: number | null
  validFrom: Date | null
  validUntil: Date | null
  maxUses: number | null
  /** Uses per account; null = no limit. */
  maxUsesPerUser: number | null
  currentUses: number
  /** couponRedemptions ledger rows (v2 ledger; v1 rows carried no user). */
  ledgerCount: number
  isActive: boolean
  partnerId: string | null
  partnerName: string | null
  createdAt: Date
}

export interface PartnerOption {
  id: string
  label: string
}

export async function loadCoupons(): Promise<{ coupons: CouponRow[]; partners: PartnerOption[] }> {
  const db = await getDb()
  const [coupons, ledger, partners] = await Promise.all([
    db.collection<Coupon>('coupons').find({}).sort({ createdAt: -1 }).toArray(),
    db
      .collection<CouponRedemption>('couponRedemptions')
      .aggregate<{ _id: ObjectId; n: number }>([{ $group: { _id: '$couponId', n: { $sum: 1 } } }])
      .toArray(),
    db
      .collection<Partner>('partners')
      .find({}, { projection: { firstName: 1, lastName: 1, email: 1, status: 1 } })
      .sort({ lastName: 1, firstName: 1 })
      .toArray(),
  ])
  const ledgerBy = new Map(ledger.map((l) => [String(l._id), l.n]))
  const partnerName = new Map(partners.map((p) => [p._id.toHexString(), `${p.firstName} ${p.lastName}`.trim() || p.email]))
  return {
    coupons: coupons.map((c) => ({
      id: c._id.toHexString(),
      code: c.code,
      discountPercent: c.discountPercent,
      discountAmountCents: c.discountAmount?.amount ?? null,
      validFrom: c.validFrom,
      validUntil: c.validUntil,
      maxUses: c.maxUses,
      maxUsesPerUser: c.maxUsesPerUser ?? null,
      currentUses: c.currentUses ?? 0,
      ledgerCount: ledgerBy.get(c._id.toHexString()) ?? 0,
      isActive: c.isActive,
      partnerId: c.partnerId?.toHexString() ?? null,
      partnerName: c.partnerId ? (partnerName.get(c.partnerId.toHexString()) ?? null) : null,
      createdAt: c.createdAt,
    })),
    partners: partners.map((p) => ({ id: p._id.toHexString(), label: `${partnerName.get(p._id.toHexString())} · ${p.email} (${p.status})` })),
  }
}
