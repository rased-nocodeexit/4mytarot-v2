/** Affiliate programme (spec: v1 docs/AFFILIATE_SYSTEM.md). */
import { z } from 'zod'
import { legacyId, locale, money, objectId, timestamps } from './common'

export const partnerSchema = z.object({
  _id: objectId,
  legacyId,
  userId: objectId.nullable(),
  status: z.enum(['pending', 'approved', 'rejected', 'paused']),
  firstName: z.string(),
  lastName: z.string(),
  company: z.string().nullable(),
  email: z.email().toLowerCase(),
  address: z.string(),
  country: z.string(),
  socialMediaLink: z.string().nullable(),
  /** Payout details: encrypted at rest. */
  iban: z.string().nullable(),
  paypalEmail: z.string().nullable(),
  trackingSlug: z.string().nullable(),
  discountCode: z.string().nullable(),
  couponId: objectId.nullable(),
  adminNotes: z.string().nullable(),
  /** Language for partner e-mails (set at signup). */
  preferredLanguage: locale.nullable(),
  termsAcceptedAt: z.date(),
  taxConfirmationAt: z.date(),
  approvedAt: z.date().nullable(),
  rejectedAt: z.date().nullable(),
  pausedAt: z.date().nullable(),
  ...timestamps,
})

export const partnerReferralSchema = z.object({
  _id: objectId,
  legacyId,
  partnerId: objectId,
  customerUserId: objectId,
  customerEmail: z.string().nullable(),
  couponId: objectId.nullable(),
  discountCode: z.string().nullable(),
  createdAt: z.date(),
})

export const commissionSchema = z.object({
  _id: objectId,
  legacyId,
  partnerId: objectId,
  referralId: objectId.nullable(),
  customerUserId: objectId.nullable(),
  customerEmail: z.string().nullable(),
  type: z.string(),
  status: z.enum(['pending', 'released', 'settled', 'reversed']),
  grossPayment: money,
  /** gross × 0.95 × 0.5, one-time (v1 rule). */
  commission: money,
  paymentDate: z.date(),
  /** Payment date + 20 days. */
  releaseDate: z.date(),
  statementId: objectId.nullable(),
  stripe: z.object({
    chargeId: z.string().nullable(),
    invoiceId: z.string().nullable(),
    paymentIntentId: z.string().nullable(),
    reference: z.string().nullable(),
  }),
  ...timestamps,
})

export const commissionStatementSchema = z.object({
  _id: objectId,
  legacyId,
  partnerId: objectId,
  /** YYYY-MM, settled on the 25th. */
  period: z.string().regex(/^\d{4}-\d{2}$/),
  creditNoteNumber: z.string(),
  conversionCount: z.number().int().nonnegative(),
  total: money,
  status: z.string(),
  pdfStorageKey: z.string().nullable(),
  payoutDate: z.date().nullable(),
  paymentReference: z.string().nullable(),
  ...timestamps,
})

export type Partner = z.infer<typeof partnerSchema>
export type PartnerReferral = z.infer<typeof partnerReferralSchema>
export type Commission = z.infer<typeof commissionSchema>
export type CommissionStatement = z.infer<typeof commissionStatementSchema>
