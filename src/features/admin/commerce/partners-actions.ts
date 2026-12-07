'use server'

import { randomInt } from 'node:crypto'
import { ObjectId, type Db } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { Coupon } from '@/db/schemas/commerce'
import type { Commission, CommissionStatement, Partner, PartnerReferral } from '@/db/schemas/partners'
import { DEFAULT_EMAIL_OPT_INS, type User } from '@/db/schemas/users'
import { PARTNER_DISCOUNT_PERCENT, baseCodeFor, slugifyCode } from '@/features/affiliate/calc'
import { buildCreditNotePdf } from '@/features/affiliate/creditNote'
import { absoluteUrl, SITE_URL } from '@/seo/site'
import { issueToken } from '@/server/auth/tokens'
import { sendMail } from '@/server/mailer'
import { putFile } from '@/server/storage'
import { AdminError, adminAction, zObjectId } from '../server/action'
import { approvedEmail, normalizeLang, pausedEmail, reactivatedEmail, rejectedEmail, type PartnerEmail } from './partnerEmails'
import { COMMISSION_MANUAL_STATUSES, canChangeCommissionStatus } from './partners-logic'
import { PayoutKeyMissingError, normaliseIban, revealPayout, sealPayout } from './payout'
import { passwordLinkPath } from '@/server/auth/linkToken'
import { nextRoles } from './users-logic'

/**
 * Port of v1 admin-partner-actions (approve / reject / pause / reactivate / update /
 * change_code) and the statement "mark as paid" of AdminPartners.tsx, plus v2 additions:
 * commission status, admin notes, payout reveal (audited), credit-note PDF (re)build.
 */

type PartnerDoc = Partner & { preferredLanguage?: string | null }

const partnersCol = (db: Db) => db.collection<PartnerDoc>('partners')

async function loadPartner(db: Db, id: string): Promise<PartnerDoc> {
  const partner = await partnersCol(db).findOne({ _id: new ObjectId(id) })
  if (!partner) throw new AdminError('partner_not_found')
  return partner
}

/** v1 generateUniqueCode: FIRSTNAME20, then FIRSTNAME20NN, then a time suffix. */
async function generateUniqueCode(db: Db, firstName: string): Promise<string> {
  const base = baseCodeFor(firstName)
  const coupons = db.collection<Coupon>('coupons')
  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = attempt === 0 ? base : `${base}${randomInt(10, 99)}`
    if (!(await coupons.findOne({ code: candidate }, { projection: { _id: 1 } }))) return candidate
  }
  return `${base}${Date.now().toString().slice(-5)}`
}

/** Sends a partner status mail (logged in emailLogs by sendMail). Never fails the action. */
type PartnerMailType = 'partner_approval' | 'partner_rejected' | 'partner_paused' | 'partner_reactivated'

async function notifyPartner(
  partner: PartnerDoc,
  mail: PartnerEmail,
  userId: ObjectId | null,
  type: PartnerMailType,
): Promise<'sent' | 'failed' | 'skipped'> {
  try {
    const res = await sendMail({ type, to: partner.email, subject: mail.subject, html: mail.html, userId })
    return res.status
  } catch (error) {
    console.error('[admin:partners] notify failed', error)
    return 'failed'
  }
}

async function setCouponActive(db: Db, couponId: ObjectId | null, isActive: boolean) {
  if (couponId) await db.collection<Coupon>('coupons').updateOne({ _id: couponId }, { $set: { isActive, updatedAt: new Date() } })
}

/**
 * Points the partner's coupon at `code` (creating it with the 20 % partner discount when
 * missing). Throws code_taken when another partner's / a campaign coupon owns the code.
 */
async function assignCode(db: Db, partner: PartnerDoc, code: string, active: boolean, adminId: ObjectId): Promise<ObjectId> {
  const coupons = db.collection<Coupon>('coupons')
  const now = new Date()
  const taken = await coupons.findOne({ code }, { projection: { partnerId: 1 } })
  if (taken && !taken.partnerId?.equals(partner._id)) throw new AdminError('code_taken')
  if (taken && (!partner.couponId || !taken._id.equals(partner.couponId))) {
    // The partner already owns a coupon with this code: adopt it.
    await coupons.updateOne({ _id: taken._id }, { $set: { isActive: active, updatedAt: now } })
    return taken._id
  }
  if (partner.couponId) {
    const res = await coupons.updateOne({ _id: partner.couponId }, { $set: { code, isActive: active, updatedAt: now } })
    if (res.matchedCount > 0) return partner.couponId
  }
  const _id = new ObjectId()
  await coupons.insertOne({
    _id,
    code,
    discountPercent: PARTNER_DISCOUNT_PERCENT,
    discountAmount: null,
    maxUses: null,
    currentUses: 0,
    validFrom: null,
    validUntil: null,
    isActive: active,
    partnerId: partner._id,
    createdBy: adminId,
    createdAt: now,
    updatedAt: now,
  })
  return _id
}

/** The partner's account: linked user, else the customer with that e-mail, else a new one. */
async function ensurePartnerUser(db: Db, partner: PartnerDoc, lang: ReturnType<typeof normalizeLang>): Promise<ObjectId> {
  const users = db.collection<User>('users')
  let user = partner.userId ? await users.findOne({ _id: partner.userId }) : null
  user ??= await users.findOne({ email: partner.email.toLowerCase() })
  const now = new Date()
  if (!user) {
    user = {
      _id: new ObjectId(),
      email: partner.email.toLowerCase(),
      // v1 createUser({ email_confirm: true }): the approval mail proves the address.
      emailVerified: now,
      passwordHash: null,
      passwordAlgo: null,
      roles: ['user', 'partner'],
      isBlocked: false,
      displayName: null,
      preferredLanguage: lang,
      ageVerified: false,
      birth: { date: null, time: null, place: null },
      signOverrides: { sun: null, moon: null, rising: null },
      emailOptIns: { ...DEFAULT_EMAIL_OPT_INS },
      weeklyImpulseTheme: null,
      stripeCustomerId: null,
      createdAt: now,
      updatedAt: now,
    }
    await users.insertOne(user)
    return user._id
  }
  await users.updateOne({ _id: user._id }, { $set: { roles: nextRoles(user.roles, 'partner', true), updatedAt: now } })
  return user._id
}

export const approvePartner = adminAction(
  'partners.approve',
  z.object({ partnerId: zObjectId, code: z.string().trim().max(40).optional() }),
  async ({ partnerId, code: rawCode }, ctx) => {
    ctx.audit(`partner:${partnerId}`)
    const db = await getDb()
    const partner = await loadPartner(db, partnerId)
    if (partner.status !== 'pending' && partner.status !== 'rejected') throw new AdminError('invalid_status')
    if (!partner.iban && !partner.paypalEmail) throw new AdminError('payout_method_required')
    const lang = normalizeLang(partner.preferredLanguage ?? ctx.locale)
    const requested = rawCode ? slugifyCode(rawCode) : null
    if (rawCode && !requested) throw new AdminError('code_required')
    const code = requested ?? partner.discountCode ?? (await generateUniqueCode(db, partner.firstName))

    const couponId = await assignCode(db, partner, code, true, ctx.user._id)
    const userId = await ensurePartnerUser(db, partner, lang)
    const now = new Date()
    await partnersCol(db).updateOne(
      { _id: partner._id },
      { $set: { status: 'approved', approvedAt: now, userId, couponId, discountCode: code, trackingSlug: code, updatedAt: now } },
    )

    // Set-password link to the partner portal's own page: a one-hour token (v1 used a GoTrue recovery link).
    const { token } = await issueToken(userId, 'reset_password')
    const link = absoluteUrl(passwordLinkPath('partner', token, lang))
    const emailStatus = await notifyPartner(partner, approvedEmail(lang, partner.firstName, code, link, SITE_URL), userId, 'partner_approval')
    return { code, emailStatus }
  },
)

export const rejectPartner = adminAction('partners.reject', z.object({ partnerId: zObjectId }), async ({ partnerId }, ctx) => {
  ctx.audit(`partner:${partnerId}`)
  const db = await getDb()
  const partner = await loadPartner(db, partnerId)
  if (partner.status === 'rejected') throw new AdminError('invalid_status')
  const now = new Date()
  await partnersCol(db).updateOne({ _id: partner._id }, { $set: { status: 'rejected', rejectedAt: now, updatedAt: now } })
  await setCouponActive(db, partner.couponId, false)
  // Offboarding takes the portal role back (pause deliberately keeps it, as in v1).
  if (partner.userId) {
    const users = db.collection<User>('users')
    const user = await users.findOne({ _id: partner.userId }, { projection: { roles: 1 } })
    if (user) await users.updateOne({ _id: user._id }, { $set: { roles: nextRoles(user.roles, 'partner', false), updatedAt: now } })
  }
  const emailStatus = await notifyPartner(partner, rejectedEmail(partner.preferredLanguage, partner.firstName), partner.userId, 'partner_rejected')
  return { emailStatus }
})

export const pausePartner = adminAction('partners.pause', z.object({ partnerId: zObjectId }), async ({ partnerId }, ctx) => {
  ctx.audit(`partner:${partnerId}`)
  const db = await getDb()
  const partner = await loadPartner(db, partnerId)
  if (partner.status !== 'approved') throw new AdminError('invalid_status')
  const now = new Date()
  await partnersCol(db).updateOne({ _id: partner._id }, { $set: { status: 'paused', pausedAt: now, updatedAt: now } })
  await setCouponActive(db, partner.couponId, false)
  const emailStatus = await notifyPartner(partner, pausedEmail(partner.preferredLanguage, partner.firstName), partner.userId, 'partner_paused')
  return { emailStatus }
})

export const reactivatePartner = adminAction('partners.reactivate', z.object({ partnerId: zObjectId }), async ({ partnerId }, ctx) => {
  ctx.audit(`partner:${partnerId}`)
  const db = await getDb()
  const partner = await loadPartner(db, partnerId)
  if (partner.status !== 'paused') throw new AdminError('invalid_status')
  const now = new Date()
  await partnersCol(db).updateOne({ _id: partner._id }, { $set: { status: 'approved', pausedAt: null, updatedAt: now } })
  await setCouponActive(db, partner.couponId, true)
  const emailStatus = await notifyPartner(
    partner,
    reactivatedEmail(partner.preferredLanguage, partner.firstName, partner.discountCode ?? null, SITE_URL),
    partner.userId,
    'partner_reactivated',
  )
  return { emailStatus }
})

export const changePartnerCode = adminAction(
  'partners.changeCode',
  z.object({ partnerId: zObjectId, code: z.string().trim().min(1).max(40) }),
  async ({ partnerId, code: raw }, ctx) => {
    ctx.audit(`partner:${partnerId}`)
    const code = slugifyCode(raw)
    if (!code) throw new AdminError('code_required')
    const db = await getDb()
    const partner = await loadPartner(db, partnerId)
    const couponId = await assignCode(db, partner, code, partner.status === 'approved', ctx.user._id)
    await partnersCol(db).updateOne({ _id: partner._id }, { $set: { couponId, discountCode: code, trackingSlug: code, updatedAt: new Date() } })
    return { code }
  },
)

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))

export const updatePartner = adminAction(
  'partners.update',
  z.object({
    partnerId: zObjectId,
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    company: optionalText(200),
    address: z.string().trim().max(500),
    country: z.string().trim().max(100),
    socialMediaLink: optionalText(500),
    adminNotes: optionalText(5000),
    /** undefined = leave the stored (encrypted) value untouched. */
    iban: z.string().trim().max(64).optional(),
    paypalEmail: z.union([z.literal(''), z.email().max(200)]).optional(),
  }),
  async ({ partnerId, iban, paypalEmail, ...fields }, ctx) => {
    ctx.audit(`partner:${partnerId}`)
    const db = await getDb()
    const partner = await loadPartner(db, partnerId)
    const set: Partial<Partner> = { ...fields, updatedAt: new Date() }
    try {
      if (iban !== undefined) {
        const next = iban ? normaliseIban(iban) : null
        if ((revealPayout(partner.iban).value ?? null) !== next) set.iban = sealPayout(next)
      }
      if (paypalEmail !== undefined) {
        const next = paypalEmail ? paypalEmail.toLowerCase() : null
        if ((revealPayout(partner.paypalEmail).value ?? null) !== next) set.paypalEmail = sealPayout(next)
      }
    } catch (error) {
      if (error instanceof PayoutKeyMissingError) throw new AdminError('encryption_key_missing')
      throw error
    }
    const nextIban = set.iban !== undefined ? set.iban : partner.iban
    const nextPaypal = set.paypalEmail !== undefined ? set.paypalEmail : partner.paypalEmail
    if (partner.status === 'approved' && !nextIban && !nextPaypal) throw new AdminError('payout_method_required')
    await partnersCol(db).updateOne({ _id: partner._id }, { $set: set })
    return null
  },
)

export const savePartnerNotes = adminAction(
  'partners.notes',
  z.object({ partnerId: zObjectId, adminNotes: optionalText(5000) }),
  async ({ partnerId, adminNotes }, ctx) => {
    ctx.audit(`partner:${partnerId}`)
    const res = await partnersCol(await getDb()).updateOne({ _id: new ObjectId(partnerId) }, { $set: { adminNotes, updatedAt: new Date() } })
    if (res.matchedCount === 0) throw new AdminError('partner_not_found')
    return null
  },
)

/** Full IBAN / PayPal for the edit dialog. Audited: payout details are personal data. */
export const revealPartnerPayout = adminAction('partners.revealPayout', z.object({ partnerId: zObjectId }), async ({ partnerId }, ctx) => {
  ctx.audit(`partner:${partnerId}`, { fields: ['iban', 'paypalEmail'] })
  const partner = await loadPartner(await getDb(), partnerId)
  const iban = revealPayout(partner.iban)
  const paypal = revealPayout(partner.paypalEmail)
  return { iban: iban.value, paypalEmail: paypal.value, unreadable: Boolean(iban.error || paypal.error) }
})

export const markStatementPaid = adminAction(
  'partners.statementPaid',
  z.object({ statementId: zObjectId, reference: z.string().trim().max(200) }),
  async ({ statementId, reference }, ctx) => {
    ctx.audit(`statement:${statementId}`)
    const now = new Date()
    const res = await (await getDb())
      .collection<CommissionStatement>('commissionStatements')
      .updateOne({ _id: new ObjectId(statementId), status: 'open' }, { $set: { status: 'paid', payoutDate: now, paymentReference: reference || null, updatedAt: now } })
    if (res.matchedCount === 0) throw new AdminError('statement_not_open')
    return null
  },
)

export const setCommissionStatus = adminAction(
  'partners.commissionStatus',
  z.object({ commissionId: zObjectId, status: z.enum(COMMISSION_MANUAL_STATUSES) }),
  async ({ commissionId, status }, ctx) => {
    ctx.audit(`commission:${commissionId}`)
    const col = (await getDb()).collection<Commission>('commissions')
    const c = await col.findOne({ _id: new ObjectId(commissionId) }, { projection: { status: 1, statementId: 1 } })
    if (!c) throw new AdminError('not_found')
    if (!canChangeCommissionStatus({ status: c.status, statementId: c.statementId?.toHexString() ?? null })) throw new AdminError('commission_settled')
    await col.updateOne({ _id: c._id }, { $set: { status, updatedAt: new Date() } })
    return null
  },
)

/** Builds the credit-note PDF of a statement that has none and stores it (private bucket). */
export const buildStatementPdf = adminAction('partners.buildCreditNote', z.object({ statementId: zObjectId }), async ({ statementId }, ctx) => {
  ctx.audit(`statement:${statementId}`)
  const db = await getDb()
  const statements = db.collection<CommissionStatement>('commissionStatements')
  const statement = await statements.findOne({ _id: new ObjectId(statementId) })
  if (!statement) throw new AdminError('not_found')
  const partner = await partnersCol(db).findOne({ _id: statement.partnerId })
  if (!partner) throw new AdminError('partner_not_found')
  const items = await db.collection<Commission>('commissions').find({ statementId: statement._id }).sort({ paymentDate: 1 }).toArray()
  const pdf = buildCreditNotePdf(
    {
      firstName: partner.firstName,
      lastName: partner.lastName,
      company: partner.company,
      address: partner.address,
      country: partner.country,
      email: partner.email,
      iban: revealPayout(partner.iban).value,
      paypalEmail: revealPayout(partner.paypalEmail).value,
      discountCode: partner.discountCode,
    },
    { period: statement.period, creditNoteNumber: statement.creditNoteNumber, total: statement.total.amount, conversionCount: statement.conversionCount, issuedAt: statement.createdAt },
    items.map((c) => ({ type: c.type, paymentDate: c.paymentDate, gross: c.grossPayment.amount, commission: c.commission.amount })),
  )
  const key = statement.pdfStorageKey ?? `${partner._id.toHexString()}/${statement.creditNoteNumber}.pdf`
  await putFile('commission-notes', key, pdf, 'application/pdf')
  await statements.updateOne({ _id: statement._id }, { $set: { pdfStorageKey: key, updatedAt: new Date() } })
  return { key }
})

export interface PartnerDetails {
  address: string
  country: string
  socialMediaLink: string | null
  termsAcceptedAt: Date
  taxConfirmationAt: Date
  userEmail: string | null
  referrals: { id: string; customerEmail: string | null; discountCode: string | null; createdAt: Date }[]
}

/** Read-only partner detail: application data and referred customers. */
export const getPartnerDetails = adminAction(
  'partners.details',
  z.object({ partnerId: zObjectId }),
  async ({ partnerId }): Promise<PartnerDetails> => {
    const db = await getDb()
    const partner = await loadPartner(db, partnerId)
    const [referrals, user] = await Promise.all([
      db.collection<PartnerReferral>('partnerReferrals').find({ partnerId: partner._id }).sort({ createdAt: -1 }).limit(1000).toArray(),
      partner.userId ? db.collection<User>('users').findOne({ _id: partner.userId }, { projection: { email: 1 } }) : null,
    ])
    return {
      address: partner.address,
      country: partner.country,
      socialMediaLink: partner.socialMediaLink,
      termsAcceptedAt: partner.termsAcceptedAt,
      taxConfirmationAt: partner.taxConfirmationAt,
      userEmail: user?.email ?? null,
      referrals: referrals.map((r) => ({ id: r._id.toHexString(), customerEmail: r.customerEmail, discountCode: r.discountCode, createdAt: r.createdAt })),
    }
  },
  { audit: false },
)
