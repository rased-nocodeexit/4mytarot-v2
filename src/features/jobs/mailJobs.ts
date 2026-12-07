import 'server-only'
import { ObjectId, type Db } from 'mongodb'
import type { Subscription } from '@/db/schemas/commerce'
import type { EmailLog } from '@/db/schemas/system'
import type { User } from '@/db/schemas/users'
import { loadCards } from '@/features/cards/server'
import { generatePersonalContent } from '@/features/personal/server'
import { monthKey, monthStartKey, weekStartKey } from '@/features/personal/period'
import { sendMail } from '@/server/mailer'
import { canContinue, DELAY_BETWEEN_EMAILS_MS, mailLedger, newCounters, sleep } from './batch'
import { mailLocale, monthlyMessageEmail, newMoonEmail, weeklyImpulseEmail } from './emails'
import { isNewMoonDay, newMoonWindowStart, nextNewMoon } from './moon'

/**
 * Scheduled subscriber mails (ports of v1 send-weekly-impulse-emails,
 * send-monthly-message-emails, send-new-moon-emails). Each run sends a small batch to
 * opted-in recipients not yet mailed in the period (emailLogs ledger, 3 failures retire an
 * address), generating the personal text for anyone who has not opened it yet.
 */

const log = (job: string, msg: string, details?: unknown) => console.log(`[${job}] ${msg}${details ? ` - ${JSON.stringify(details)}` : ''}`)

/** Users with an active/trialing subscription (incl. admin manual grants) and the opt-in. */
async function optedInSubscribers(db: Db, optIn: 'weeklyImpulse' | 'monthlyMessage', now: Date): Promise<User[]> {
  const subs = await db
    .collection<Subscription>('subscriptions')
    .find({ status: { $in: ['active', 'trialing'] }, $or: [{ currentPeriodEnd: null }, { currentPeriodEnd: { $gt: now } }] }, { projection: { userId: 1 } })
    .toArray()
  const ids = [...new Map(subs.map((s) => [s.userId.toHexString(), s.userId])).values()]
  if (ids.length === 0) return []
  // Deterministic order: the queue is drained a few recipients per run.
  return db
    .collection<User>('users')
    .find({ _id: { $in: ids }, isBlocked: false, [`emailOptIns.${optIn}`]: true })
    .sort({ _id: 1 })
    .toArray()
}

type Data = Record<string, unknown>
const s = (v: unknown) => (typeof v === 'string' ? v : '')
const n = (v: unknown) => (typeof v === 'number' ? v : Number(v))

async function runPersonalMail(
  db: Db,
  job: 'weekly_impulse' | 'monthly_message',
  now: Date,
  build: (user: User, data: Data) => Promise<{ subject: string; html: string }>,
) {
  const optIn = job === 'weekly_impulse' ? 'weeklyImpulse' : 'monthlyMessage'
  const type = job === 'weekly_impulse' ? 'weeklyImpulse' : 'monthlyMessage'
  const since = new Date(`${job === 'weekly_impulse' ? weekStartKey(now) : monthStartKey(now)}T00:00:00Z`)
  const recipients = await optedInSubscribers(db, optIn, now)
  if (recipients.length === 0) return { sent: 0, remaining: 0, total: 0 }
  const ledger = await mailLedger(db, job, since)
  const pending = recipients.filter((u) => u.email && ledger.isPending(u._id))
  const counters = newCounters()
  let generated = 0
  let skipped = false

  for (const user of pending) {
    if (!canContinue(counters)) break
    const locale = mailLocale(user.preferredLanguage)
    try {
      // Stored if the user opened it this period, generated (once) otherwise.
      const doc = await generatePersonalContent(user._id, type, locale)
      if (doc.createdAt.getTime() >= counters.startedAt) generated++
      const mail = await build(user, doc.data)
      const res = await sendMail({ type: job, to: user.email, subject: mail.subject, html: mail.html, userId: user._id })
      if (res.status === 'sent') counters.sent++
      else if (res.status === 'failed') counters.errors++
      else {
        skipped = true // SMTP not configured: stop, nothing would go out
        break
      }
      await sleep(DELAY_BETWEEN_EMAILS_MS)
    } catch (error) {
      // Logged as a failure so a user whose text can never be generated is retired too.
      log(job.toUpperCase(), 'Error processing user', { userId: user._id.toHexString(), error: String(error) })
      await sendMailFailure(db, job, user, String(error))
      counters.errors++
    }
  }
  return { sent: counters.sent, generated, errors: counters.errors, smtpMissing: skipped, remaining: Math.max(pending.length - counters.sent, 0), total: recipients.length }
}

async function sendMailFailure(db: Db, type: 'weekly_impulse' | 'monthly_message', user: User, error: string) {
  await db.collection<EmailLog>('emailLogs').insertOne({
    _id: new ObjectId(),
    type,
    recipient: user.email,
    userId: user._id,
    status: 'failed',
    error: error.slice(0, 500),
    requestIpHash: null,
    createdAt: new Date(),
  })
}

export async function sendWeeklyImpulseEmails(db: Db, now = new Date()) {
  return runPersonalMail(db, 'weekly_impulse', now, async (user, data) => {
    const locale = mailLocale(user.preferredLanguage)
    const cards = await loadCards(locale)
    const cardId = n(data.card_id)
    return weeklyImpulseEmail(locale, user.displayName, {
      cardName: Number.isFinite(cardId) ? cards.name(cardId) : '',
      reversed: data.card_reversed === true,
      message: s(data.message),
      advice: s(data.advice) || null,
    })
  })
}

export async function sendMonthlyMessageEmails(db: Db, now = new Date()) {
  const monthIndex = Number(monthKey(now).slice(5, 7)) - 1
  return runPersonalMail(db, 'monthly_message', now, async (user, data) => {
    const locale = mailLocale(user.preferredLanguage)
    const cards = await loadCards(locale)
    const card = (id: unknown) => (Number.isFinite(n(id)) ? cards.name(n(id)) : '')
    return monthlyMessageEmail(locale, user.displayName, {
      monthIndex,
      focus: { cardName: card(data.focus_card_id), reversed: data.focus_card_reversed === true, advice: s(data.focus_advice) || null },
      challenge: { cardName: card(data.challenge_card_id), reversed: data.challenge_card_reversed === true, advice: s(data.challenge_advice) || null },
      message: s(data.message),
    })
  })
}

/** New-moon reminder to everyone with lunar-event mails enabled; a no-op outside the window. */
export async function sendNewMoonEmails(db: Db, now = new Date()) {
  if (!isNewMoonDay(now)) return { success: true, message: 'Not a new moon day', nextNewMoon: nextNewMoon(now).toISOString() }
  const users = await db
    .collection<User>('users')
    .find({ isBlocked: false, 'emailOptIns.lunarEvents': true, email: { $type: 'string' } })
    .sort({ _id: 1 })
    .toArray()
  // Ledger keyed on the lunar cycle (not the calendar day) so the window can straddle midnight.
  const ledger = await mailLedger(db, 'new_moon_reminder', newMoonWindowStart(now))
  const pending = users.filter((u) => !ledger.sent.has(u._id.toHexString()))
  const counters = newCounters()
  for (const user of pending) {
    if (!canContinue(counters) || counters.sent + counters.errors >= 6) break
    const mail = newMoonEmail(mailLocale(user.preferredLanguage))
    const res = await sendMail({ type: 'new_moon_reminder', to: user.email, subject: mail.subject, html: mail.html, userId: user._id })
    if (res.status === 'sent') counters.sent++
    else if (res.status === 'failed') counters.errors++
    else break
    await sleep(DELAY_BETWEEN_EMAILS_MS)
  }
  return { success: true, sent: counters.sent, failed: counters.errors, pending: Math.max(pending.length - counters.sent, 0) }
}
