/** Stripe-backed subscriptions, one-off purchases and coupons (v1 tables of the same names). */
import { z } from 'zod'
import { legacyId, money, objectId, timestamps } from './common'

export const subscriptionSchema = z.object({
  _id: objectId,
  legacyId,
  userId: objectId,
  stripeSubscriptionId: z.string(),
  stripeCustomerId: z.string(),
  stripePriceId: z.string(),
  stripeProductId: z.string(),
  /** trial | monthly | yearly (product → tier map lives in features/billing). */
  subscriptionType: z.string(),
  status: z.string(),
  currentPeriodStart: z.date().nullable(),
  currentPeriodEnd: z.date().nullable(),
  cancelAtPeriodEnd: z.boolean(),
  /**
   * Absent on Stripe rows and admin grants (told apart by the id prefix, src/features/billing/sources.ts).
   * App purchases mirrored from RevenueCat carry their store and the fields below.
   */
  source: z.enum(['stripe', 'manual_grant', 'app_store', 'play_store']).optional(),
  /** Store rows: the store's product id (stripeProductId holds the matching Stripe tier product). */
  storeProductId: z.string().optional(),
  /** Store rows: PRODUCTION or SANDBOX (TestFlight, App Review, test tracks). */
  storeEnvironment: z.string().optional(),
  /** Store rows: the product the subscriber switches to at the next renewal. */
  pendingProductId: z.string().nullable().optional(),
  /** Store rows: the store could not charge; access runs on in the store's grace period. */
  billingIssue: z.boolean().optional(),
  /** Store rows: time of the newest RevenueCat event applied (older, late deliveries are skipped). */
  lastEventAt: z.date().optional(),
  ...timestamps,
})

export const purchaseSchema = z.object({
  _id: objectId,
  legacyId,
  userId: objectId,
  price: money,
  status: z.string(),
  stripeCheckoutSessionId: z.string().nullable(),
  stripePaymentIntentId: z.string().nullable(),
  stripePriceId: z.string(),
  stripeProductId: z.string(),
  /** A single premium reading is consumed once; null = still available. */
  usedAt: z.date().nullable(),
  ...timestamps,
})

export const couponSchema = z
  .object({
    _id: objectId,
    legacyId,
    code: z.string().min(2).max(40).toUpperCase(),
    discountPercent: z.number().int().min(1).max(100).nullable(),
    discountAmount: money.nullable(),
    maxUses: z.number().int().positive().nullable(),
    /** Uses per account (open and paid checkouts); null/absent = no limit (v1 had none). */
    maxUsesPerUser: z.number().int().positive().nullable().optional(),
    /** Incremented atomically with $inc on redemption. */
    currentUses: z.number().int().min(0),
    validFrom: z.date().nullable(),
    validUntil: z.date().nullable(),
    isActive: z.boolean(),
    partnerId: objectId.nullable(),
    createdBy: objectId.nullable(),
    ...timestamps,
  })
  .refine((c) => (c.discountPercent === null) !== (c.discountAmount === null), {
    message: 'A coupon has either a percent or an amount discount',
  })

export const couponRedemptionSchema = z.object({
  _id: objectId,
  legacyId,
  couponId: objectId,
  /** v1 ledger rows carry no user (keyed by coupon + checkout session). */
  userId: objectId.nullable(),
  stripeCheckoutSessionId: z.string().nullable(),
  createdAt: z.date(),
})

export type Subscription = z.infer<typeof subscriptionSchema>
export type Purchase = z.infer<typeof purchaseSchema>
export type Coupon = z.infer<typeof couponSchema>
export type CouponRedemption = z.infer<typeof couponRedemptionSchema>
