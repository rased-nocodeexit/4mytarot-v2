import 'server-only'
import type { Db, ObjectId } from 'mongodb'
import type { NewsletterSubscriber } from '@/db/schemas/newsletter'
import type { EmailLog } from '@/db/schemas/system'
import type { User } from '@/db/schemas/users'
import { canContinue, DELAY_BETWEEN_EMAILS_MS, MAX_FAILED_ATTEMPTS, newCounters, sleep } from '@/features/jobs/batch'
import { mailLocale } from '@/features/jobs/emails'
import { dayKey } from '@/features/personal/period'
import { userSigns } from '@/features/personal/signs'
import type { WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { sendMail } from '@/server/mailer'
import { dailyMailContent, type DailyMailContent } from './content'
import { dailyHoroscopeEmail, newsletterApiUrl } from './mails'
import { purgeExpiredPending } from './server'
import { memberToken, memberTokenSecret } from './tokens'

/**
 * send-daily-horoscope-emails: today's horoscope to every confirmed subscriber and every
 * member with emailOptIns.dailyHoroscope (sun sign from the profile). Like the other mail
 * jobs it runs every 5 minutes in a window and sends at most 6 mails per tick (shared SMTP
 * allowance, src/features/jobs/batch.ts). emailLogs is the ledger, keyed by recipient
 * address so a member who also subscribed gets one mail: each address at most once per
 * Zurich day; 3 failures on a day retire it until the next day.
 */
export interface Recipient {
  email: string
  locale: Locale
  sign: WesternSign
  kind: 'member' | 'subscriber'
  userId: ObjectId | null
  /** Subscriber unsubscribe token (members get a signed token at send time). */
  unsubscribeToken: string | null
}

type LedgerRow = Pick<EmailLog, 'recipient' | 'status' | 'createdAt'>

/** Sent addresses and failure counts of `today` (Zurich day key) from emailLogs rows. */
export function dailyLedger(rows: LedgerRow[], today: string) {
  const sent = new Set<string>()
  const failures = new Map<string, number>()
  for (const row of rows) {
    if (dayKey(row.createdAt) !== today) continue
    const email = row.recipient.toLowerCase()
    if (row.status === 'sent') sent.add(email)
    else if (row.status === 'failed') failures.set(email, (failures.get(email) ?? 0) + 1)
  }
  return { sent, failures, isPending: (email: string) => !sent.has(email.toLowerCase()) && (failures.get(email.toLowerCase()) ?? 0) < MAX_FAILED_ATTEMPTS }
}

export function memberRecipients(users: Pick<User, '_id' | 'email' | 'preferredLanguage' | 'birth' | 'signOverrides'>[]): Recipient[] {
  const out: Recipient[] = []
  for (const u of users) {
    const sign = userSigns(u).sun
    if (!sign || !u.email) continue
    out.push({ email: u.email.toLowerCase(), locale: mailLocale(u.preferredLanguage), sign, kind: 'member', userId: u._id, unsubscribeToken: null })
  }
  return out
}

export const subscriberRecipients = (subs: Pick<NewsletterSubscriber, 'email' | 'locale' | 'sign' | 'unsubscribeToken'>[]): Recipient[] =>
  subs.map((s) => ({ email: s.email.toLowerCase(), locale: s.locale, sign: s.sign, kind: 'subscriber', userId: null, unsubscribeToken: s.unsubscribeToken }))

/** One entry per address (the member row wins over a newsletter row), minus today's ledger. */
export function selectRecipients(members: Recipient[], subscribers: Recipient[], isPending: (email: string) => boolean) {
  const byEmail = new Map<string, Recipient>()
  for (const r of [...members, ...subscribers]) if (!byEmail.has(r.email)) byEmail.set(r.email, r)
  const all = [...byEmail.values()]
  return { total: all.length, pending: all.filter((r) => isPending(r.email)) }
}

function unsubscribeLink(r: Recipient): { url: string; oneClick: boolean } {
  if (r.kind === 'subscriber' && r.unsubscribeToken) return { url: newsletterApiUrl('unsubscribe', r.unsubscribeToken, r.locale), oneClick: true }
  const secret = memberTokenSecret()
  if (r.userId && secret) return { url: newsletterApiUrl('unsubscribe', memberToken(r.userId.toHexString(), secret), r.locale), oneClick: true }
  return { url: `${absoluteUrl(href(r.locale, { key: 'profile' }))}#email`, oneClick: false }
}

export async function sendDailyHoroscopeEmails(db: Db, now = new Date()) {
  const today = dayKey(now)
  const purged = await purgeExpiredPending(db, now)
  const [users, subs, rows] = await Promise.all([
    db
      .collection<User>('users')
      .find(
        { isBlocked: false, 'emailOptIns.dailyHoroscope': true, email: { $type: 'string' } },
        { projection: { email: 1, preferredLanguage: 1, birth: 1, signOverrides: 1 } },
      )
      .sort({ _id: 1 })
      .toArray(),
    db
      .collection<NewsletterSubscriber>('newsletterSubscribers')
      .find({ status: 'confirmed' }, { projection: { email: 1, locale: 1, sign: 1, unsubscribeToken: 1 } })
      .sort({ _id: 1 })
      .toArray(),
    // 36 h back covers the whole Zurich day in any season; dailyLedger keeps only today's rows.
    db
      .collection<EmailLog>('emailLogs')
      .find(
        { type: 'daily_horoscope', status: { $in: ['sent', 'failed'] }, createdAt: { $gte: new Date(now.getTime() - 36 * 3_600_000) } },
        { projection: { recipient: 1, status: 1, createdAt: 1 } },
      )
      .toArray(),
  ])
  const ledger = dailyLedger(rows, today)
  const { total, pending } = selectRecipients(memberRecipients(users), subscriberRecipients(subs), ledger.isPending)

  const contents = new Map<string, Promise<DailyMailContent>>()
  const content = (locale: Locale, sign: WesternSign) => {
    const key = `${locale}:${sign}`
    if (!contents.has(key)) contents.set(key, dailyMailContent(locale, sign, today))
    return contents.get(key)!
  }

  const counters = newCounters()
  let stopped: string | null = null
  for (const r of pending) {
    if (!canContinue(counters)) break
    try {
      const mail = dailyHoroscopeEmail(r.locale, await content(r.locale, r.sign), { member: r.kind === 'member', unsubscribe: unsubscribeLink(r) })
      const res = await sendMail({ type: 'daily_horoscope', to: r.email, userId: r.userId, ...mail })
      if (res.status === 'sent') counters.sent++
      else if (res.status === 'failed') counters.errors++
      else {
        // Shared hourly limit reached or SMTP not configured: nothing more would go out this tick.
        stopped = res.error ?? 'smtp_not_configured'
        break
      }
      await sleep(DELAY_BETWEEN_EMAILS_MS)
    } catch (error) {
      console.log(`[DAILY_HOROSCOPE] Error for ${r.kind} - ${String(error)}`)
      counters.errors++
    }
  }
  return { day: today, sent: counters.sent, errors: counters.errors, stopped, remaining: Math.max(pending.length - counters.sent, 0), total, purged }
}
