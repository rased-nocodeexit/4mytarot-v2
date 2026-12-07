/**
 * Discount codes (v1 validate-coupon, create-checkout's coupon checks and the
 * increment_coupon_use / coupon_redemptions ledger).
 *
 * Redemptions are reserved when the checkout session is created and confirmed by the
 * webhook; an expired session gives its reservation back. The ledger is keyed on
 * (coupon, checkout session) so redeliveries never move the counter twice, and
 * `currentUses` is only ever changed with an atomic $inc whose filter enforces maxUses.
 */
import { ObjectId, type Db } from 'mongodb'
import type { Coupon, CouponRedemption } from '@/db/schemas/commerce'
import { centsToEur } from '@/features/affiliate/calc'

export type CouponFailure = 'missing' | 'not_found' | 'inactive' | 'not_yet_valid' | 'expired' | 'exhausted'

export type CouponCheck =
  | { valid: true; coupon: Coupon; discountType: 'percent' | 'amount'; discountValue: number }
  | { valid: false; reason: CouponFailure }

/** v1 validate-coupon messages (German, as v1 returned them). */
export const COUPON_MESSAGES: Record<CouponFailure | 'error', string> = {
  missing: 'Kein Rabattcode angegeben',
  not_found: 'Ungültiger Rabattcode',
  inactive: 'Dieser Rabattcode ist nicht mehr aktiv',
  not_yet_valid: 'Dieser Rabattcode ist noch nicht gültig',
  expired: 'Dieser Rabattcode ist abgelaufen',
  exhausted: 'Dieser Rabattcode wurde bereits zu oft verwendet',
  error: 'Fehler bei der Validierung',
}

export const normaliseCouponCode = (code: string) => code.trim().toUpperCase()

/** Pure validity check of a coupon document (v1 order: active → from → until → max uses). */
export function evaluateCoupon(coupon: Coupon | null, now: Date): CouponCheck {
  if (!coupon) return { valid: false, reason: 'not_found' }
  if (!coupon.isActive) return { valid: false, reason: 'inactive' }
  if (coupon.validFrom && now < coupon.validFrom) return { valid: false, reason: 'not_yet_valid' }
  if (coupon.validUntil && now > coupon.validUntil) return { valid: false, reason: 'expired' }
  if (coupon.maxUses !== null && coupon.currentUses >= coupon.maxUses) return { valid: false, reason: 'exhausted' }
  const percent = coupon.discountPercent
  return percent
    ? { valid: true, coupon, discountType: 'percent', discountValue: percent }
    : { valid: true, coupon, discountType: 'amount', discountValue: centsToEur(coupon.discountAmount?.amount ?? 0) }
}

/** The public validate response (shape of src/features/pricing/api.ts CouponResult). */
export function couponResponse(check: CouponCheck) {
  if (!check.valid) return { valid: false as const, reason: check.reason, message: COUPON_MESSAGES[check.reason] }
  return {
    valid: true as const,
    code: check.coupon.code,
    discountType: check.discountType,
    discountValue: check.discountValue,
    couponId: check.coupon._id.toHexString(),
    message: check.discountType === 'percent' ? `${check.discountValue}% Rabatt angewendet` : `${check.discountValue.toFixed(2)}€ Rabatt angewendet`,
  }
}

export async function findCouponByCode(db: Db, code: string): Promise<Coupon | null> {
  const normalised = normaliseCouponCode(code)
  if (!normalised) return null
  return db.collection<Coupon>('coupons').findOne({ code: normalised })
}

export async function checkCouponCode(db: Db, code: string | null | undefined, now = new Date()): Promise<CouponCheck> {
  if (!code || typeof code !== 'string' || !code.trim()) return { valid: false, reason: 'missing' }
  return evaluateCoupon(await findCouponByCode(db, code), now)
}

/** Coupon id from Stripe metadata: a v2 ObjectId, or a v1 UUID (legacyId). */
export async function resolveCouponId(db: Db, raw: string | null | undefined): Promise<ObjectId | null> {
  if (!raw) return null
  const coupons = db.collection<Coupon>('coupons')
  if (/^[a-f0-9]{24}$/i.test(raw)) {
    const found = await coupons.findOne({ _id: new ObjectId(raw) }, { projection: { _id: 1 } })
    if (found) return found._id
  }
  const legacy = await coupons.findOne({ legacyId: raw }, { projection: { _id: 1 } })
  return legacy?._id ?? null
}

/**
 * Claims (coupon, session) and counts the use, atomically capped by maxUses
 * (v1 increment_coupon_use). Returns the new use count, the unchanged count on a
 * redelivery, or null when the cap is reached (nothing counted).
 */
export async function claimCouponUse(db: Db, couponId: ObjectId, sessionId: string, userId: ObjectId | null): Promise<number | null> {
  const ledger = db.collection<CouponRedemption>('couponRedemptions')
  const claim = await ledger.updateOne(
    { couponId, stripeCheckoutSessionId: sessionId },
    { $setOnInsert: { _id: new ObjectId(), couponId, stripeCheckoutSessionId: sessionId, userId: userId ?? new ObjectId('000000000000000000000000'), createdAt: new Date() } },
    { upsert: true },
  )
  const coupons = db.collection<Coupon>('coupons')
  if (claim.upsertedCount === 0) {
    const coupon = await coupons.findOne({ _id: couponId }, { projection: { currentUses: 1 } })
    return coupon?.currentUses ?? null
  }
  const updated = await coupons.findOneAndUpdate(
    { _id: couponId, $or: [{ maxUses: null }, { $expr: { $lt: [{ $ifNull: ['$currentUses', 0] }, '$maxUses'] } }] },
    { $inc: { currentUses: 1 }, $set: { updatedAt: new Date() } },
    { returnDocument: 'after' },
  )
  return updated ? updated.currentUses : null
}

/**
 * How often this account holds the coupon: open (reserved) and paid checkouts; expired
 * sessions give their row back (releaseCouponReservation), so they do not count.
 */
export async function userCouponUses(db: Db, couponId: ObjectId, userId: ObjectId): Promise<number> {
  return db.collection<CouponRedemption>('couponRedemptions').countDocuments({ couponId, userId })
}

/** Drops a ledger claim without touching the counter (failed reservation). */
export async function dropCouponClaim(db: Db, couponId: ObjectId, sessionId: string): Promise<void> {
  await db.collection<CouponRedemption>('couponRedemptions').deleteOne({ couponId, stripeCheckoutSessionId: sessionId })
}

/**
 * Gives back the reservation of an expired checkout session. The ledger row is deleted
 * first and the counter only decremented when a row actually disappeared, so a
 * redelivery cannot add uses (crashing in between leaves the counter high — the safe side).
 */
export async function releaseCouponReservation(db: Db, couponId: ObjectId, sessionId: string): Promise<boolean> {
  const res = await db.collection<CouponRedemption>('couponRedemptions').deleteOne({ couponId, stripeCheckoutSessionId: sessionId })
  if (res.deletedCount === 0) return false
  await db
    .collection<Coupon>('coupons')
    .updateOne({ _id: couponId, currentUses: { $gt: 0 } }, { $inc: { currentUses: -1 }, $set: { updatedAt: new Date() } })
  return true
}
