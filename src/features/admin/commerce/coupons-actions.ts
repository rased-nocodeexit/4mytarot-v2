'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { Coupon, CouponRedemption } from '@/db/schemas/commerce'
import type { Partner } from '@/db/schemas/partners'
import type { User } from '@/db/schemas/users'
import { AdminError, adminAction, zObjectId } from '../server/action'
import { couponFields, couponFormSchema } from './coupons-logic'

/** Port of v1 AdminCoupons (coupons insert / update / delete) + partner code sync. */
const col = async () => (await getDb()).collection<Coupon>('coupons')

export const saveCoupon = adminAction(
  'coupons.save',
  couponFormSchema,
  async (form, ctx) => {
    const id = form.id
    const db = await getDb()
    const coupons = await col()
    const fields = couponFields(form)
    const partnerId = form.partnerId ? new ObjectId(form.partnerId) : null
    if (partnerId && !(await db.collection<Partner>('partners').findOne({ _id: partnerId }, { projection: { _id: 1 } }))) {
      throw new AdminError('invalid_input', { partnerId: ['partner_not_found'] })
    }
    const clash = await coupons.findOne({ code: fields.code, ...(id ? { _id: { $ne: new ObjectId(id) } } : {}) }, { projection: { _id: 1 } })
    if (clash) throw new AdminError('invalid_input', { code: ['code_taken'] })
    const now = new Date()

    if (id) {
      const _id = new ObjectId(id)
      const before = await coupons.findOne({ _id })
      if (!before) throw new AdminError('not_found')
      ctx.audit(`coupon:${id}`, { ...fields, partnerId: form.partnerId })
      await coupons.updateOne({ _id }, { $set: { ...fields, partnerId, updatedAt: now } })
      await syncPartnerLink(before, { _id, code: fields.code, partnerId })
      return { id }
    }
    const _id = new ObjectId()
    ctx.audit(`coupon:${_id.toHexString()}`, { ...fields, partnerId: form.partnerId })
    await coupons.insertOne({ _id, ...fields, currentUses: 0, partnerId, createdBy: ctx.user._id, createdAt: now, updatedAt: now })
    await syncPartnerLink(null, { _id, code: fields.code, partnerId })
    return { id: _id.toHexString() }
  },
)

/**
 * Keeps partners.couponId / discountCode / trackingSlug in step with the coupon (the
 * partner page and the commission attribution read the coupon through the partner).
 */
async function syncPartnerLink(before: Coupon | null, after: { _id: ObjectId; code: string; partnerId: ObjectId | null }) {
  const partners = (await getDb()).collection<Partner>('partners')
  const now = new Date()
  if (before?.partnerId && (!after.partnerId || !before.partnerId.equals(after.partnerId))) {
    await partners.updateOne({ _id: before.partnerId, couponId: after._id }, { $set: { couponId: null, updatedAt: now } })
  }
  if (after.partnerId) {
    // Only when this is (or becomes) the partner's own code; extra campaign codes leave it alone.
    await partners.updateOne(
      { _id: after.partnerId, $or: [{ couponId: null }, { couponId: after._id }] },
      { $set: { couponId: after._id, discountCode: after.code, trackingSlug: after.code, updatedAt: now } },
    )
  }
}

export const setCouponActive = adminAction(
  'coupons.setActive',
  z.object({ id: zObjectId, isActive: z.boolean() }),
  async ({ id, isActive }, ctx) => {
    ctx.audit(`coupon:${id}`)
    const res = await (await col()).updateOne({ _id: new ObjectId(id) }, { $set: { isActive, updatedAt: new Date() } })
    if (res.matchedCount === 0) throw new AdminError('not_found')
    return null
  },
)

export const deleteCoupon = adminAction('coupons.delete', z.object({ id: zObjectId }), async ({ id }, ctx) => {
  const _id = new ObjectId(id)
  const db = await getDb()
  const coupon = await (await col()).findOne({ _id })
  if (!coupon) throw new AdminError('not_found')
  ctx.audit(`coupon:${id}`, { code: coupon.code, partnerId: coupon.partnerId?.toHexString() ?? null })
  await (await col()).deleteOne({ _id })
  await db.collection<CouponRedemption>('couponRedemptions').deleteMany({ couponId: _id })
  // v1 FK partners.coupon_id → the partner keeps its code text; a new code re-creates the coupon.
  await db.collection<Partner>('partners').updateMany({ couponId: _id }, { $set: { couponId: null, updatedAt: new Date() } })
  return null
})

export interface RedemptionRow {
  id: string
  createdAt: Date
  userEmail: string | null
  checkoutSessionId: string | null
}

/** Ledger rows of one coupon (newest first, max 500). */
export const getCouponRedemptions = adminAction(
  'coupons.redemptions',
  z.object({ id: zObjectId }),
  async ({ id }): Promise<RedemptionRow[]> => {
    const db = await getDb()
    const rows = await db
      .collection<CouponRedemption>('couponRedemptions')
      .find({ couponId: new ObjectId(id) })
      .sort({ createdAt: -1 })
      .limit(500)
      .toArray()
    const userIds = rows.map((r) => r.userId).filter((u): u is ObjectId => Boolean(u))
    const users = await db
      .collection<User>('users')
      .find({ _id: { $in: userIds } }, { projection: { email: 1 } })
      .toArray()
    const emails = new Map(users.map((u) => [u._id.toHexString(), u.email]))
    return rows.map((r) => ({
      id: r._id.toHexString(),
      createdAt: r.createdAt,
      userEmail: r.userId ? (emails.get(r.userId.toHexString()) ?? null) : null,
      checkoutSessionId: r.stripeCheckoutSessionId,
    }))
  },
  { audit: false },
)
