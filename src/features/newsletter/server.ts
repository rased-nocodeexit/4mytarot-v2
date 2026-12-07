import 'server-only'
import { ObjectId, type Db } from 'mongodb'
import { z } from 'zod'
import type { NewsletterSubscriber } from '@/db/schemas/newsletter'
import type { EmailLog } from '@/db/schemas/system'
import type { User } from '@/db/schemas/users'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import { isLocale, LOCALES, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { sendMail } from '@/server/mailer'
import { CONSENT_VERSION } from './copy'
import { confirmEmail } from './mails'
import { hashToken, isMemberToken, isToken, memberTokenSecret, newToken, verifyMemberToken } from './tokens'

/**
 * Double opt-in for the free daily horoscope by e-mail. Every function takes the Db so the
 * tests run against an in-memory MongoDB.
 *
 * Abuse limits (the endpoint must not become a mail cannon or an address oracle):
 * 5 sign-ups per IP and hour (route), at most one confirmation mail per address every
 * 10 minutes and 3 per day, and at most 30 confirmation mails per hour in total. While an
 * address is throttled nothing changes, so the link in the last mail keeps working.
 */
export const CONFIRM_TTL_MS = 7 * 86_400_000
export const SUBSCRIBES_PER_IP_PER_HOUR = 5
const CONFIRM_MIN_INTERVAL_MS = 10 * 60_000
const CONFIRM_MAILS_PER_ADDRESS_PER_DAY = 3
const CONFIRM_MAILS_PER_HOUR = 30

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  sign: z.enum(WESTERN_SIGNS),
  locale: z.enum(LOCALES),
  consent: z.literal(true),
  website: z.string().max(500).optional().default(''),
  source: z.enum(['daily', 'overview']).optional().default('overview'),
})
export type SubscribeInput = z.infer<typeof subscribeSchema>

const subscribers = (db: Db) => db.collection<NewsletterSubscriber>('newsletterSubscribers')

/** True when another confirmation mail may go to `email` now. */
async function mayMailConfirmation(db: Db, email: string, now: Date): Promise<boolean> {
  const logs = db.collection<EmailLog>('emailLogs')
  const [recent, lastHour] = await Promise.all([
    logs
      .find({ type: 'newsletter_confirm', recipient: email, createdAt: { $gte: new Date(now.getTime() - 86_400_000) } }, { projection: { createdAt: 1 } })
      .toArray(),
    logs.countDocuments({ type: 'newsletter_confirm', createdAt: { $gte: new Date(now.getTime() - 3_600_000) } }),
  ])
  if (lastHour >= CONFIRM_MAILS_PER_HOUR || recent.length >= CONFIRM_MAILS_PER_ADDRESS_PER_DAY) return false
  return !recent.some((r) => now.getTime() - r.createdAt.getTime() < CONFIRM_MIN_INTERVAL_MS)
}

export interface ConfirmationToSend {
  email: string
  locale: Locale
  sign: WesternSign
  token: string
}

/**
 * Records the sign-up and returns the confirmation mail to send, or null (already confirmed,
 * throttled, or a concurrent duplicate). The caller answers the same in every case.
 */
export async function subscribe(
  db: Db,
  input: Omit<SubscribeInput, 'website' | 'consent'>,
  ipHash: string,
  now = new Date(),
): Promise<ConfirmationToSend | null> {
  const col = subscribers(db)
  const existing = await col.findOne({ email: input.email }, { projection: { status: 1 } })
  if (existing?.status === 'confirmed') return null
  if (!(await mayMailConfirmation(db, input.email, now))) return null

  const token = newToken()
  const fields = {
    sign: input.sign,
    locale: input.locale,
    status: 'pending' as const,
    confirmTokenHash: hashToken(token),
    confirmExpiresAt: new Date(now.getTime() + CONFIRM_TTL_MS),
    consent: { at: now, ipHash, textVersion: CONSENT_VERSION, source: input.source },
    updatedAt: now,
    confirmedAt: null,
    unsubscribedAt: null,
  }
  if (existing) {
    const res = await col.updateOne({ _id: existing._id, status: { $ne: 'confirmed' } }, { $set: fields })
    if (res.modifiedCount === 0) return null
  } else {
    try {
      await col.insertOne({ _id: new ObjectId(), email: input.email, unsubscribeToken: newToken(), createdAt: now, ...fields })
    } catch (error) {
      if ((error as { code?: number }).code === 11000) return null
      throw error
    }
  }
  return { email: input.email, locale: input.locale, sign: input.sign, token }
}

export async function sendConfirmation(c: ConfirmationToSend, signName: string) {
  const mail = confirmEmail(c.locale, signName, c.token)
  return sendMail({ type: 'newsletter_confirm', to: c.email, subject: mail.subject, html: mail.html, text: mail.text })
}

export type LinkResult = { status: 'confirmed' | 'unsubscribed'; locale: Locale; sign: WesternSign | null } | { status: 'invalid' }

/**
 * Read-only check of a confirmation link (GET): "pending" means the link is valid and the
 * confirm page may be shown. Never changes anything, so mail scanners that open links
 * cannot confirm a subscription.
 */
export async function checkConfirmation(
  db: Db,
  token: unknown,
  now = new Date(),
): Promise<{ status: 'pending'; locale: Locale; sign: WesternSign } | { status: 'confirmed'; locale: Locale; sign: WesternSign } | { status: 'invalid' }> {
  if (!isToken(token)) return { status: 'invalid' }
  const doc = await subscribers(db).findOne({ confirmTokenHash: hashToken(token) }, { projection: { status: 1, locale: 1, sign: 1, confirmExpiresAt: 1 } })
  if (!doc) return { status: 'invalid' }
  if (doc.status === 'confirmed') return { status: 'confirmed', locale: doc.locale, sign: doc.sign }
  if (doc.status !== 'pending' || !doc.confirmExpiresAt || doc.confirmExpiresAt <= now) return { status: 'invalid' }
  return { status: 'pending', locale: doc.locale, sign: doc.sign }
}

/**
 * Confirms a subscription: only from the same-origin POST of the confirm page's button.
 * Idempotent: a second POST with a valid link answers "confirmed" again.
 */
export async function confirmSubscription(db: Db, token: unknown, now = new Date()): Promise<LinkResult> {
  const check = await checkConfirmation(db, token, now)
  if (check.status === 'invalid') return check
  if (check.status === 'confirmed') return { status: 'confirmed', locale: check.locale, sign: check.sign }
  const hash = hashToken(token as string)
  const col = subscribers(db)
  const res = await col.updateOne(
    { status: 'pending', confirmTokenHash: hash, confirmExpiresAt: { $gt: now } },
    { $set: { status: 'confirmed', confirmedAt: now, confirmExpiresAt: null, updatedAt: now } },
  )
  return res.modifiedCount === 1 ? { status: 'confirmed', locale: check.locale, sign: check.sign } : { status: 'invalid' }
}

/**
 * Unsubscribe link / RFC 8058 one-click POST: a subscriber token ends the subscription (the
 * row stays as proof of consent and withdrawal; the confirmation link stops working), a
 * member token switches emailOptIns.dailyHoroscope off. Idempotent.
 */
export async function unsubscribe(db: Db, token: unknown, now = new Date()): Promise<LinkResult> {
  if (isToken(token)) {
    const col = subscribers(db)
    const doc = await col.findOne({ unsubscribeToken: token })
    if (!doc) return { status: 'invalid' }
    if (doc.status !== 'unsubscribed') {
      await col.updateOne(
        { _id: doc._id },
        { $set: { status: 'unsubscribed', unsubscribedAt: now, confirmTokenHash: null, confirmExpiresAt: null, updatedAt: now } },
      )
    }
    return { status: 'unsubscribed', locale: doc.locale, sign: doc.sign }
  }
  if (isMemberToken(token)) {
    const userId = verifyMemberToken(token, memberTokenSecret())
    if (!userId) return { status: 'invalid' }
    const user = await db
      .collection<User>('users')
      .findOneAndUpdate(
        { _id: new ObjectId(userId) },
        { $set: { 'emailOptIns.dailyHoroscope': false, updatedAt: now } },
        { projection: { preferredLanguage: 1 } },
      )
    if (!user) return { status: 'invalid' }
    return { status: 'unsubscribed', locale: isLocale(user.preferredLanguage) ? user.preferredLanguage : 'de', sign: null }
  }
  return { status: 'invalid' }
}

/**
 * Where a link click lands: the subscriber's daily sign page (or the horoscope overview)
 * with ?newsletter=<status>; the sign-up island there shows the notice and drops the param.
 */
export function resultLocation(result: LinkResult, langParam: string | null): string {
  const notice = `?newsletter=${result.status}`
  if (result.status === 'invalid') return absoluteUrl(href(isLocale(langParam ?? '') ? (langParam as Locale) : 'de', { key: 'horoscopesOverview' })) + notice
  const path = result.sign ? href(result.locale, { key: 'dailyHoroscopeSign', sign: result.sign }) : href(result.locale, { key: 'horoscopesOverview' })
  return absoluteUrl(path) + notice
}

/** Headers of every link answer: never cached, never indexed, no token in a Referer. */
export const LINK_HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' }

/** Unconfirmed sign-ups whose link has expired are deleted (data minimisation). */
export async function purgeExpiredPending(db: Db, now = new Date()): Promise<number> {
  const res = await subscribers(db).deleteMany({ status: 'pending', confirmExpiresAt: { $lt: now } })
  return res.deletedCount
}
