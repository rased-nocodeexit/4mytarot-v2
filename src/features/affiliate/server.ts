import 'server-only'
import { ObjectId, type Db } from 'mongodb'
import { getDb } from '@/db/client'
import type { Coupon } from '@/db/schemas/commerce'
import type { Commission, CommissionStatement, PartnerReferral } from '@/db/schemas/partners'
import type { EmailLog } from '@/db/schemas/system'
import { DEFAULT_EMAIL_OPT_INS, type User } from '@/db/schemas/users'
import type { PartnerRegisterRequest } from '@/features/partner/signup'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { SITE_URL, absoluteUrl } from '@/seo/site'
import { issueToken } from '@/server/auth/tokens'
import { sendMail } from '@/server/mailer'
import { getFile, putFile } from '@/server/storage'
import { PARTNER_DISCOUNT_PERCENT, baseCodeFor, centsToEur, maskEmail, slugifyCode, type CommissionStatus, type CommissionType } from './calc'
import { approvedEmail, partnerLang, pausedEmail, reactivatedEmail, receivedEmail, rejectedEmail, type PartnerEmail } from './emails'
import type { PartnerDoc } from './ledger'
import { maskIban, revealPayout, sealPayout } from './payout'
import { passwordLinkPath } from '@/server/auth/linkToken'
import { generateCreditNote, releaseCommissions, runSettlement, type PdfStore } from './settlement'

/**
 * Partner programme server helpers: the public registration, the partner portal and the
 * admin actions (v1 partner-register, partner-portal, admin-partner-actions and the
 * AdminPartners page logic). Money values are integer EUR cents; dates are Date objects
 * (serialisable for server → client props).
 */

const db = () => getDb()
const partners = (d: Db) => d.collection<PartnerDoc>('partners')
const store: PdfStore = (key, pdf) => putFile('commission-notes', key, pdf, 'application/pdf')

export class PartnerError extends Error {
  constructor(
    readonly code: string,
    readonly status = 400,
  ) {
    super(code)
    this.name = 'PartnerError'
  }
}

// ── Views ───────────────────────────────────────────────────────────────────

export interface PartnerView {
  id: string
  userId: string | null
  status: PartnerDoc['status']
  firstName: string
  lastName: string
  company: string | null
  email: string
  address: string
  country: string
  socialMediaLink: string | null
  /** Decrypted — only ever sent to the partner themselves or an admin. */
  iban: string | null
  paypalEmail: string | null
  discountCode: string | null
  trackingSlug: string | null
  preferredLanguage: Locale
  adminNotes: string | null
  createdAt: Date
  approvedAt: Date | null
  rejectedAt: Date | null
  pausedAt: Date | null
}

export function partnerView(p: PartnerDoc): PartnerView {
  return {
    id: p._id.toHexString(),
    userId: p.userId?.toHexString() ?? null,
    status: p.status,
    firstName: p.firstName,
    lastName: p.lastName,
    company: p.company,
    email: p.email,
    address: p.address,
    country: p.country,
    socialMediaLink: p.socialMediaLink,
    iban: revealPayout(p.iban),
    paypalEmail: revealPayout(p.paypalEmail),
    discountCode: p.discountCode,
    trackingSlug: p.trackingSlug,
    preferredLanguage: partnerLang(p.preferredLanguage),
    adminNotes: p.adminNotes,
    createdAt: p.createdAt,
    approvedAt: p.approvedAt,
    rejectedAt: p.rejectedAt,
    pausedAt: p.pausedAt,
  }
}

export interface CommissionView {
  id: string
  referralId: string | null
  customerUserId: string | null
  /** Masked (v1 maskEmail) — partners never see full customer addresses. */
  customer: string
  type: CommissionType | string
  status: CommissionStatus | string
  gross: number
  commission: number
  paymentDate: Date
  releaseDate: Date
  statementId: string | null
}

const commissionView = (c: Commission): CommissionView => ({
  id: c._id.toHexString(),
  referralId: c.referralId?.toHexString() ?? null,
  customerUserId: c.customerUserId?.toHexString() ?? null,
  customer: maskEmail(c.customerEmail),
  type: c.type,
  status: c.status,
  gross: c.grossPayment.amount,
  commission: c.commission.amount,
  paymentDate: c.paymentDate,
  releaseDate: c.releaseDate,
  statementId: c.statementId?.toHexString() ?? null,
})

export interface ReferralView {
  id: string
  customerUserId: string
  customer: string
  discountCode: string | null
  createdAt: Date
  /** A non-reversed commission points back at this referral (v1 "Provisioniert"). */
  converted: boolean
}

export interface StatementView {
  id: string
  partnerId: string
  period: string
  creditNoteNumber: string
  conversionCount: number
  total: number
  status: string
  hasPdf: boolean
  payoutDate: Date | null
  paymentReference: string | null
  createdAt: Date
}

const statementView = (s: CommissionStatement): StatementView => ({
  id: s._id.toHexString(),
  partnerId: s.partnerId.toHexString(),
  period: s.period,
  creditNoteNumber: s.creditNoteNumber,
  conversionCount: s.conversionCount,
  total: s.total.amount,
  status: s.status,
  hasPdf: Boolean(s.pdfStorageKey),
  payoutDate: s.payoutDate,
  paymentReference: s.paymentReference,
  createdAt: s.createdAt,
})

export interface PartnerStats {
  trials: number
  monthly: number
  annual: number
  upgrades: number
  /** Everything earned but not yet paid: unsettled commissions + open credit notes (cents). */
  pending: number
  paidOut: number
  lifetime: number
}

/** v1 usePartnerStats. */
export function computePartnerStats(commissions: Pick<CommissionView, 'type' | 'status' | 'commission'>[], statements: Pick<StatementView, 'status' | 'total'>[]): PartnerStats {
  const live = commissions.filter((c) => c.status !== 'reversed')
  const countOf = (type: string) => live.filter((c) => c.type === type).length
  const sumStatements = (status: string) => statements.filter((s) => s.status === status).reduce((sum, s) => sum + s.total, 0)
  const unsettled = commissions.filter((c) => c.status === 'pending' || c.status === 'released').reduce((sum, c) => sum + c.commission, 0)
  return {
    trials: countOf('trial'),
    monthly: countOf('monthly'),
    annual: countOf('annual'),
    upgrades: countOf('upgrade'),
    pending: unsettled + sumStatements('open'),
    paidOut: sumStatements('paid'),
    lifetime: live.reduce((sum, c) => sum + c.commission, 0),
  }
}

/** Commission booked per month over the trailing 12 months, oldest first (v1 useMonthlyCommissions). */
export function monthlyCommissions(commissions: Pick<CommissionView, 'status' | 'paymentDate' | 'commission'>[], now = new Date()): { month: string; value: number }[] {
  const totals = new Map<string, number>()
  for (const c of commissions) {
    if (c.status === 'reversed') continue
    const key = c.paymentDate.toISOString().slice(0, 7)
    totals.set(key, (totals.get(key) ?? 0) + c.commission)
  }
  const out: { month: string; value: number }[] = []
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1))
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
    out.push({ month: key, value: totals.get(key) ?? 0 })
  }
  return out
}

// ── Partner portal ──────────────────────────────────────────────────────────

export interface PartnerPortalData {
  partner: PartnerView | null
  /** coupons.currentUses — how often the code was entered at checkout. */
  redemptions: number
  discountPercent: number | null
  /** EUR (not cents), for the share-kit phrase. */
  discountAmount: number | null
  referrals: ReferralView[]
  commissions: CommissionView[]
  statements: StatementView[]
}

export async function getPartnerByUserId(userId: ObjectId): Promise<PartnerDoc | null> {
  return partners(await db()).findOne({ userId })
}

/** Everything the partner portal shows (v1 usePartnerData). */
export async function getPartnerPortalData(userId: ObjectId): Promise<PartnerPortalData> {
  const d = await db()
  const partner = await partners(d).findOne({ userId })
  if (!partner) return { partner: null, redemptions: 0, discountPercent: null, discountAmount: null, referrals: [], commissions: [], statements: [] }
  const [coupon, referrals, commissions, statements] = await Promise.all([
    d.collection<Coupon>('coupons').findOne({ partnerId: partner._id }),
    d.collection<PartnerReferral>('partnerReferrals').find({ partnerId: partner._id }).sort({ createdAt: -1 }).toArray(),
    d.collection<Commission>('commissions').find({ partnerId: partner._id }).sort({ paymentDate: -1 }).toArray(),
    d.collection<CommissionStatement>('commissionStatements').find({ partnerId: partner._id }).sort({ period: -1 }).toArray(),
  ])
  const commissioned = new Set<string>()
  for (const c of commissions) {
    if (c.status === 'reversed') continue
    if (c.customerUserId) commissioned.add(c.customerUserId.toHexString())
    if (c.referralId) commissioned.add(c.referralId.toHexString())
  }
  return {
    partner: partnerView(partner),
    redemptions: coupon?.currentUses ?? 0,
    discountPercent: coupon?.discountPercent ?? null,
    discountAmount: coupon?.discountAmount ? centsToEur(coupon.discountAmount.amount) : null,
    referrals: referrals.map((r) => ({
      id: r._id.toHexString(),
      customerUserId: r.customerUserId.toHexString(),
      customer: maskEmail(r.customerEmail),
      discountCode: r.discountCode,
      createdAt: r.createdAt,
      converted: commissioned.has(r.customerUserId.toHexString()) || commissioned.has(r._id.toHexString()),
    })),
    commissions: commissions.map(commissionView),
    statements: statements.map(statementView),
  }
}

/** Searches referrals on the raw customer e-mail or code (v1 portal search), returns masked rows. */
export async function searchPartnerReferrals(userId: ObjectId, query: string): Promise<ReferralView[] | null> {
  const data = await getPartnerPortalData(userId)
  if (!data.partner) return null
  const needle = query.trim().toLowerCase()
  if (!needle) return data.referrals
  const raw = await (await db())
    .collection<PartnerReferral>('partnerReferrals')
    .find({ partnerId: new ObjectId(data.partner.id) }, { projection: { customerEmail: 1, discountCode: 1 } })
    .toArray()
  // E-mails only on an exact match: a substring search would let a partner rebuild the
  // masked customer addresses one character at a time. Codes may match partly.
  const hits = new Set(
    raw
      .filter((r) => (r.customerEmail ?? '').toLowerCase() === needle || (r.discountCode ?? '').toLowerCase().includes(needle))
      .map((r) => r._id.toHexString()),
  )
  return data.referrals.filter((r) => hits.has(r.id))
}

export interface PartnerProfilePatch {
  firstName?: string
  lastName?: string
  company?: string | null
  address?: string
  country?: string
  iban?: string | null
  paypalEmail?: string | null
  socialMediaLink?: string | null
}

const EDITABLE: (keyof PartnerProfilePatch)[] = ['firstName', 'lastName', 'company', 'address', 'country', 'iban', 'paypalEmail', 'socialMediaLink']

function patchToSet(patch: PartnerProfilePatch & { adminNotes?: string | null }, extra: string[] = []): Record<string, unknown> {
  const set: Record<string, unknown> = {}
  for (const key of [...EDITABLE, ...extra] as (keyof typeof patch)[]) {
    if (!(key in patch)) continue
    const raw = patch[key]
    const value = typeof raw === 'string' ? (raw.trim() === '' ? null : raw.trim()) : (raw ?? null)
    if (key === 'iban') set.iban = sealPayout(typeof value === 'string' ? value.replace(/\s+/g, '') : null)
    // Payout data is encrypted at rest on every path, like the admin does.
    else if (key === 'paypalEmail') set.paypalEmail = sealPayout(typeof value === 'string' ? value.toLowerCase() : null)
    else set[key] = value
  }
  // Required columns must not become null.
  for (const key of ['firstName', 'lastName', 'address', 'country']) if (key in set && set[key] === null) delete set[key]
  return set
}

/** v1 partner-portal update_profile: own editable fields; a rejected ex-partner may not edit. */
export async function updatePartnerProfile(userId: ObjectId, patch: PartnerProfilePatch): Promise<PartnerView> {
  const d = await db()
  const partner = await partners(d).findOne({ userId })
  if (!partner) throw new PartnerError('not_a_partner', 403)
  if (partner.status === 'rejected') throw new PartnerError('not_active', 403)
  const set = patchToSet(patch)
  if (Object.keys(set).length === 0) throw new PartnerError('no_updates')
  const updated = await partners(d).findOneAndUpdate({ _id: partner._id }, { $set: { ...set, updatedAt: new Date() } }, { returnDocument: 'after' })
  return partnerView(updated!)
}

/** The caller's own credit-note PDF (ownership-checked; v1 minted a signed URL). */
export async function getPartnerStatementPdf(userId: ObjectId, statementId: ObjectId): Promise<{ filename: string; pdf: Buffer } | null> {
  const d = await db()
  const partner = await partners(d).findOne({ userId }, { projection: { _id: 1 } })
  if (!partner) return null
  const statement = await d.collection<CommissionStatement>('commissionStatements').findOne({ _id: statementId, partnerId: partner._id })
  if (!statement?.pdfStorageKey) return null
  const pdf = await getFile('commission-notes', statement.pdfStorageKey)
  return pdf ? { filename: `${statement.creditNoteNumber}.pdf`, pdf } : null
}

// ── Registration ────────────────────────────────────────────────────────────

/**
 * v1 partner-register: creates a 'pending' partner (no account yet) and sends the
 * "application received" mail. Errors: already_registered, email_exists (409).
 */
export async function registerPartner(input: PartnerRegisterRequest, requestIpHash?: string | null): Promise<{ id: string }> {
  const d = await db()
  const email = input.email.trim().toLowerCase()
  if (await partners(d).findOne({ email }, { projection: { _id: 1 } })) throw new PartnerError('already_registered', 409)
  // On approval an account is provisioned for this e-mail; an existing account would collide.
  if (await d.collection<User>('users').findOne({ email }, { projection: { _id: 1 } })) throw new PartnerError('email_exists', 409)
  const now = new Date()
  const doc: PartnerDoc = {
    _id: new ObjectId(),
    userId: null,
    status: 'pending',
    firstName: input.firstName,
    lastName: input.lastName,
    company: input.company,
    email,
    address: input.address,
    country: input.country,
    socialMediaLink: input.socialMediaLink,
    iban: sealPayout(input.iban),
    paypalEmail: sealPayout(input.paypalEmail),
    trackingSlug: null,
    discountCode: null,
    couponId: null,
    adminNotes: null,
    termsAcceptedAt: now,
    taxConfirmationAt: now,
    approvedAt: null,
    rejectedAt: null,
    pausedAt: null,
    preferredLanguage: input.locale,
    createdAt: now,
    updatedAt: now,
  }
  try {
    await partners(d).insertOne(doc)
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new PartnerError('already_registered', 409)
    throw error
  }
  const mail = receivedEmail(input.locale, input.firstName)
  await sendMail({ type: 'partner_received', to: email, subject: mail.subject, html: mail.html, requestIpHash: requestIpHash ?? null }).catch((e) =>
    console.error('[PARTNER-REGISTER] confirmation email failed', String(e)),
  )
  return { id: doc._id.toHexString() }
}

// ── Admin actions (v1 admin-partner-actions) ────────────────────────────────

type PartnerMailType = EmailLog['type']

async function notify(partner: PartnerDoc, type: PartnerMailType, mail: PartnerEmail): Promise<boolean> {
  try {
    const res = await sendMail({ type, to: partner.email, subject: mail.subject, html: mail.html, userId: partner.userId })
    return res.status === 'sent'
  } catch (error) {
    console.error('[PARTNER] notify failed', type, String(error))
    return false
  }
}

async function requirePartner(partnerId: ObjectId): Promise<PartnerDoc> {
  const partner = await partners(await db()).findOne({ _id: partnerId })
  if (!partner) throw new PartnerError('partner_not_found', 404)
  return partner
}

async function uniqueCode(d: Db, firstName: string): Promise<string> {
  const base = baseCodeFor(firstName)
  const coupons = d.collection<Coupon>('coupons')
  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = attempt === 0 ? base : `${base}${Math.floor(10 + Math.random() * 89)}`
    if (!(await coupons.findOne({ code: candidate }, { projection: { _id: 1 } }))) return candidate
  }
  return `${base}${Date.now().toString().slice(-5)}`
}

/** URL of the partner set-password page with a fresh one-time token (1 h, like v1's recovery link). */
async function setPasswordLink(userId: ObjectId, locale: Locale, siteUrl: string): Promise<string> {
  const { token } = await issueToken(userId, 'reset_password')
  return `${siteUrl.replace(/\/$/, '')}${passwordLinkPath('partner', token, locale)}`
}

/**
 * Approve: creates/activates the 20 % coupon (optional admin-chosen code), creates or
 * reuses the account for the partner's e-mail, grants the 'partner' role and mails the
 * code, the tracking link and a set-password link. Error codes: payout_method_required,
 * code_taken (409).
 */
export async function approvePartner(partnerId: ObjectId, opts: { adminId: ObjectId; code?: string | null; siteUrl?: string }): Promise<{ code: string; emailSent: boolean }> {
  const d = await db()
  const partner = await requirePartner(partnerId)
  if (!partner.iban && !partner.paypalEmail) throw new PartnerError('payout_method_required')
  const lang = partnerLang(partner.preferredLanguage)
  const siteUrl = opts.siteUrl ?? SITE_URL
  const coupons = d.collection<Coupon>('coupons')
  const now = new Date()

  let code = partner.discountCode
  const requested = opts.code ? slugifyCode(opts.code) : null
  if (requested) {
    const taken = await coupons.findOne({ code: requested }, { projection: { partnerId: 1 } })
    if (taken && !taken.partnerId?.equals(partnerId)) throw new PartnerError('code_taken', 409)
    code = requested
  }
  if (!code) code = await uniqueCode(d, partner.firstName)

  let couponId = partner.couponId
  if (couponId) {
    await coupons.updateOne({ _id: couponId }, { $set: { code, isActive: true, updatedAt: now } })
  } else {
    couponId = new ObjectId()
    await coupons.insertOne({
      _id: couponId,
      code,
      discountPercent: PARTNER_DISCOUNT_PERCENT,
      discountAmount: null,
      maxUses: null,
      currentUses: 0,
      validFrom: null,
      validUntil: null,
      isActive: true,
      partnerId,
      createdBy: opts.adminId,
      createdAt: now,
      updatedAt: now,
    })
  }

  const users = d.collection<User>('users')
  let userId = partner.userId
  if (!userId) {
    const existing = await users.findOne({ email: partner.email }, { projection: { _id: 1 } })
    if (existing) userId = existing._id
    else {
      userId = new ObjectId()
      await users.insertOne({
        _id: userId,
        email: partner.email,
        emailVerified: now,
        passwordHash: null,
        passwordAlgo: null,
        roles: ['user', 'partner'],
        isBlocked: false,
        displayName: partner.firstName,
        preferredLanguage: lang,
        ageVerified: false,
        birth: { date: null, time: null, place: null },
        signOverrides: { sun: null, moon: null, rising: null },
        emailOptIns: { ...DEFAULT_EMAIL_OPT_INS },
        weeklyImpulseTheme: null,
        stripeCustomerId: null,
        createdAt: now,
        updatedAt: now,
      })
    }
  }
  await users.updateOne({ _id: userId }, { $addToSet: { roles: 'partner' }, $set: { updatedAt: now } })
  await partners(d).updateOne(
    { _id: partnerId },
    { $set: { status: 'approved', approvedAt: now, userId, couponId, discountCode: code, trackingSlug: code, updatedAt: now } },
  )

  const link = await setPasswordLink(userId, lang, siteUrl)
  const mail = approvedEmail(lang, partner.firstName, code, link, siteUrl)
  const emailSent = await notify({ ...partner, userId }, 'partner_approval', mail)
  return { code, emailSent }
}

/** Sends a new set-password link to an approved partner (the token lives 1 hour). */
export async function resendPartnerSetPasswordLink(partnerId: ObjectId, siteUrl = SITE_URL): Promise<boolean> {
  const partner = await requirePartner(partnerId)
  if (partner.status !== 'approved' || !partner.userId || !partner.discountCode) throw new PartnerError('not_active')
  const lang = partnerLang(partner.preferredLanguage)
  const mail = approvedEmail(lang, partner.firstName, partner.discountCode, await setPasswordLink(partner.userId, lang, siteUrl), siteUrl)
  return notify(partner, 'partner_approval', mail)
}

/** Reject: deactivates the code and takes the partner role back. */
export async function rejectPartner(partnerId: ObjectId): Promise<void> {
  const d = await db()
  const partner = await requirePartner(partnerId)
  const now = new Date()
  await partners(d).updateOne({ _id: partnerId }, { $set: { status: 'rejected', rejectedAt: now, updatedAt: now } })
  if (partner.couponId) await d.collection<Coupon>('coupons').updateOne({ _id: partner.couponId }, { $set: { isActive: false, updatedAt: now } })
  if (partner.userId) await d.collection<User>('users').updateOne({ _id: partner.userId }, { $pull: { roles: 'partner' }, $set: { updatedAt: now } })
  await notify(partner, 'partner_rejected', rejectedEmail(partner.preferredLanguage, partner.firstName))
}

/** Pause: code inactive, no new attribution; the partner keeps portal access to what was earned. */
export async function pausePartner(partnerId: ObjectId): Promise<void> {
  const d = await db()
  const partner = await requirePartner(partnerId)
  const now = new Date()
  await partners(d).updateOne({ _id: partnerId }, { $set: { status: 'paused', pausedAt: now, updatedAt: now } })
  if (partner.couponId) await d.collection<Coupon>('coupons').updateOne({ _id: partner.couponId }, { $set: { isActive: false, updatedAt: now } })
  await notify(partner, 'partner_paused', pausedEmail(partner.preferredLanguage, partner.firstName))
}

export async function reactivatePartner(partnerId: ObjectId, siteUrl = SITE_URL): Promise<void> {
  const d = await db()
  const partner = await requirePartner(partnerId)
  const now = new Date()
  await partners(d).updateOne({ _id: partnerId }, { $set: { status: 'approved', pausedAt: null, updatedAt: now } })
  if (partner.couponId) await d.collection<Coupon>('coupons').updateOne({ _id: partner.couponId }, { $set: { isActive: true, updatedAt: now } })
  await notify(partner, 'partner_reactivated', reactivatedEmail(partner.preferredLanguage, partner.firstName, partner.discountCode, siteUrl))
}

/** Admin edit (v1 update): the editable fields plus admin notes. */
export async function updatePartner(partnerId: ObjectId, patch: PartnerProfilePatch & { adminNotes?: string | null }): Promise<PartnerView> {
  await requirePartner(partnerId)
  const set = patchToSet(patch, ['adminNotes'])
  if (Object.keys(set).length === 0) throw new PartnerError('no_updates')
  const updated = await partners(await db()).findOneAndUpdate({ _id: partnerId }, { $set: { ...set, updatedAt: new Date() } }, { returnDocument: 'after' })
  return partnerView(updated!)
}

/**
 * Change code: re-points the partner's coupon to the new code (referrals store the
 * partner, not the code, so future commissions go to the final code). Errors:
 * code_required, code_taken (409).
 */
export async function changePartnerCode(partnerId: ObjectId, rawCode: string, adminId: ObjectId | null = null): Promise<string> {
  const d = await db()
  const partner = await requirePartner(partnerId)
  const code = slugifyCode(rawCode ?? '')
  if (!code) throw new PartnerError('code_required')
  const coupons = d.collection<Coupon>('coupons')
  const taken = await coupons.findOne({ code }, { projection: { partnerId: 1 } })
  if (taken && !taken.partnerId?.equals(partnerId)) throw new PartnerError('code_taken', 409)
  const now = new Date()
  let couponId = partner.couponId
  if (couponId) await coupons.updateOne({ _id: couponId }, { $set: { code, updatedAt: now } })
  else {
    couponId = new ObjectId()
    await coupons.insertOne({
      _id: couponId,
      code,
      discountPercent: PARTNER_DISCOUNT_PERCENT,
      discountAmount: null,
      maxUses: null,
      currentUses: 0,
      validFrom: null,
      validUntil: null,
      isActive: partner.status === 'approved',
      partnerId,
      createdBy: adminId,
      createdAt: now,
      updatedAt: now,
    })
  }
  await partners(d).updateOne({ _id: partnerId }, { $set: { couponId, discountCode: code, trackingSlug: code, updatedAt: now } })
  return code
}

// ── Admin overview, statements, payouts ─────────────────────────────────────

export interface PartnerAdminRow {
  partner: PartnerView
  /** "CH93 •••• 2957" or the PayPal address. */
  payoutMethod: string | null
  redemptions: number
  newCustomers: number
  trial: number
  monthly: number
  annual: number
  /** Unsettled commissions + open statements (cents). */
  pendingCommission: number
  paid: number
  lastPayout: Date | null
}

/** Every partner with the v1 AdminPartners metrics, newest first; optional status filter. */
export async function listPartnersWithStats(status?: PartnerDoc['status'] | 'all'): Promise<{ rows: PartnerAdminRow[]; totals: { total: number; pending: number; approved: number; pendingCommission: number; paidOut: number } }> {
  const d = await db()
  const [all, coupons, referrals, commissions, statements] = await Promise.all([
    partners(d).find({}).sort({ createdAt: -1 }).toArray(),
    d.collection<Coupon>('coupons').find({ partnerId: { $ne: null } }, { projection: { partnerId: 1, currentUses: 1 } }).toArray(),
    d.collection<PartnerReferral>('partnerReferrals').find({}, { projection: { partnerId: 1 } }).toArray(),
    d.collection<Commission>('commissions').find({}, { projection: { partnerId: 1, type: 1, status: 1, commission: 1 } }).toArray(),
    d.collection<CommissionStatement>('commissionStatements').find({}, { projection: { partnerId: 1, status: 1, total: 1, payoutDate: 1 } }).toArray(),
  ])
  const rows = all.map((p) => {
    const mine = <T extends { partnerId: ObjectId | null }>(list: T[]) => list.filter((x) => x.partnerId?.equals(p._id))
    const pc = mine(commissions)
    const ps = mine(statements)
    const paidStatements = ps.filter((s) => s.status === 'paid')
    const unsettled = pc.filter((c) => c.status === 'pending' || c.status === 'released').reduce((s, c) => s + c.commission.amount, 0)
    const open = ps.filter((s) => s.status === 'open').reduce((s, c) => s + c.total.amount, 0)
    const lastPayout = paidStatements.reduce<Date | null>((max, s) => (s.payoutDate && (!max || s.payoutDate > max) ? s.payoutDate : max), null)
    const view = partnerView(p)
    return {
      partner: view,
      payoutMethod: maskIban(view.iban) ?? view.paypalEmail,
      redemptions: mine(coupons).reduce((s, c) => s + (c.currentUses || 0), 0),
      newCustomers: mine(referrals).length,
      trial: pc.filter((c) => c.type === 'trial').length,
      monthly: pc.filter((c) => c.type === 'monthly').length,
      annual: pc.filter((c) => c.type === 'annual').length,
      pendingCommission: unsettled + open,
      paid: paidStatements.reduce((s, c) => s + c.total.amount, 0),
      lastPayout,
    }
  })
  return {
    rows: status && status !== 'all' ? rows.filter((r) => r.partner.status === status) : rows,
    totals: {
      total: all.length,
      pending: all.filter((p) => p.status === 'pending').length,
      approved: all.filter((p) => p.status === 'approved').length,
      pendingCommission: rows.reduce((s, r) => s + r.pendingCommission, 0),
      paidOut: rows.reduce((s, r) => s + r.paid, 0),
    },
  }
}

/** One partner with referrals, commissions and statements (admin detail view). */
export async function getPartnerDetail(partnerId: ObjectId): Promise<PartnerPortalData | null> {
  const partner = await partners(await db()).findOne({ _id: partnerId }, { projection: { userId: 1 } })
  if (!partner) return null
  if (partner.userId) return getPartnerPortalData(partner.userId)
  const view = partnerView((await requirePartner(partnerId))!)
  return { partner: view, redemptions: 0, discountPercent: null, discountAmount: null, referrals: [], commissions: [], statements: [] }
}

/** Statements, newest first, optionally of one partner / one status. */
export async function listStatements(filter: { partnerId?: ObjectId; status?: 'open' | 'paid' } = {}): Promise<StatementView[]> {
  const q: Record<string, unknown> = {}
  if (filter.partnerId) q.partnerId = filter.partnerId
  if (filter.status) q.status = filter.status
  const rows = await (await db()).collection<CommissionStatement>('commissionStatements').find(q).sort({ period: -1, createdAt: -1 }).toArray()
  return rows.map(statementView)
}

/** Records Toni's manual transfer (v1 "Als bezahlt markieren"). */
export async function markStatementPaid(statementId: ObjectId, opts: { paymentReference?: string | null; payoutDate?: Date } = {}): Promise<boolean> {
  const res = await (await db())
    .collection<CommissionStatement>('commissionStatements')
    .updateOne(
      { _id: statementId },
      { $set: { status: 'paid', payoutDate: opts.payoutDate ?? new Date(), paymentReference: opts.paymentReference?.trim() || null, updatedAt: new Date() } },
    )
  return res.matchedCount > 0
}

const csvCell = (v: string) => `"${(v ?? '').replace(/"/g, '""')}"`

/**
 * CSV payout export (v1): one row per OPEN statement — partner, IBAN or PayPal, payout
 * amount (EUR, 2 decimals), credit-note number. Returns null when nothing is open.
 */
export async function buildPayoutCsv(header: [string, string, string, string] = ['Partner', 'IBAN / PayPal', 'Betrag', 'Gutschrift-Nr.']): Promise<{ filename: string; csv: string } | null> {
  const d = await db()
  const open = await d.collection<CommissionStatement>('commissionStatements').find({ status: 'open' }).sort({ createdAt: 1 }).toArray()
  if (open.length === 0) return null
  const byId = new Map((await partners(d).find({ _id: { $in: open.map((s) => s.partnerId) } }).toArray()).map((p) => [p._id.toHexString(), p]))
  const rows = open.map((s) => {
    const p = byId.get(s.partnerId.toHexString())
    const name = p ? `${p.firstName} ${p.lastName}`.trim() : ''
    const method = (p && (revealPayout(p.iban) || revealPayout(p.paypalEmail))) || ''
    return [name, method, (s.total.amount / 100).toFixed(2), s.creditNoteNumber]
  })
  const csv = [header, ...rows].map((row) => row.map((cell) => csvCell(String(cell))).join(',')).join('\n')
  return { filename: `affiliate-payouts-${new Date().toISOString().split('T')[0]}.csv`, csv }
}

/** Re-renders and stores a statement's credit-note PDF (admin "PDF erzeugen"). */
export async function regenerateCreditNote(statementId: ObjectId): Promise<string | null> {
  return generateCreditNote(await db(), statementId, store)
}

/** Admin download of any credit note. */
export async function getCreditNotePdf(statementId: ObjectId): Promise<{ filename: string; pdf: Buffer } | null> {
  const statement = await (await db()).collection<CommissionStatement>('commissionStatements').findOne({ _id: statementId })
  if (!statement?.pdfStorageKey) return null
  const pdf = await getFile('commission-notes', statement.pdfStorageKey)
  return pdf ? { filename: `${statement.creditNoteNumber}.pdf`, pdf } : null
}

/** Runs the monthly settlement now (admin), optionally as a dry run. */
export async function runAffiliateSettlement(opts: { dryRun?: boolean; now?: Date } = {}) {
  return runSettlement(await db(), { ...opts, store })
}

export async function releaseDueCommissions(now = new Date()) {
  return releaseCommissions(await db(), now)
}

/** Absolute URL of the partner portal for a locale (mails, admin links). */
export const partnerDashboardUrl = (locale: Locale) => absoluteUrl(href(locale, { key: 'partnerArea', section: 'dashboard' }))
