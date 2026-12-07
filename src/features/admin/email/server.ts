import 'server-only'
import { passwordLinkPath } from '@/server/auth/linkToken'
import { ObjectId, type Db } from 'mongodb'
import { getDb } from '@/db/client'
import type { EmailLog, SmtpSettings } from '@/db/schemas/system'
import type { User } from '@/db/schemas/users'
import { conversionEmail, paymentFailedEmail } from '@/features/billing/emails'
import { loadCards } from '@/features/cards/server'
import { contactEmail } from '@/features/contact/contact'
import { withJobLock } from '@/features/jobs/cron'
import { annualReadingEmail, monthlyMessageEmail, newMoonEmail, weeklyImpulseEmail } from '@/features/jobs/emails'
import { sendMonthlyMessageEmails, sendWeeklyImpulseEmails } from '@/features/jobs/mailJobs'
import { AiError, generatePersonalContent } from '@/features/personal/server'
import type { Locale } from '@/routes/locales'
import { absoluteUrl } from '@/seo/site'
import { HttpError } from '@/server/auth/guards'
import { verificationEmail } from '@/server/auth/emails'
import { getResetEmailContent } from '@/server/auth/resetEmail'
import { sendMail } from '@/server/mailer'
import { hasEncryptionKey } from '../crypto'
import { AdminError } from '../server/action'
import { ADMIN_TZ, zurichMonthStart } from './dates'
import { EMAIL_LOG_PAGE_SIZE, buildLogMongoFilter, type EmailLogFilters } from './logQuery'
import { previewInputSchema, type PreviewInput } from './previews'
import { smtpTestEmail, toPublicSmtp, type SmtpState } from './smtp'
import { STATS_WINDOW_DAYS, computeEmailStats, type EmailBucket, type EmailStats } from './stats'
import { DEFAULT_MONTHLY_SAMPLE, DEFAULT_WEEKLY_SAMPLE, type MonthlyMailData, type WeeklyMailData } from './templates'

const logs = (db: Db) => db.collection<EmailLog>('emailLogs')

/* ------------------------------------------------------------------ stats */

/** v1 useEmailStats: emailLogs of the last 30 days, grouped by Zurich day, type and status. */
export async function loadEmailStats(now = new Date()): Promise<EmailStats> {
  const db = await getDb()
  const since = new Date(now.getTime() - (STATS_WINDOW_DAYS + 1) * 86_400_000)
  const rows = await logs(db)
    .aggregate<{ _id: { day: string; type: string; status: EmailBucket['status'] }; count: number }>([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: ADMIN_TZ } },
            type: '$type',
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
    ])
    .toArray()
  return computeEmailStats(
    rows.map((r) => ({ ...r._id, count: r.count })),
    now,
  )
}

/* -------------------------------------------------------------------- log */

export interface EmailLogRow {
  id: string
  type: EmailLog['type']
  recipient: string
  userId: string | null
  status: EmailLog['status']
  error: string | null
  createdAt: Date
}

export interface EmailLogPage {
  rows: EmailLogRow[]
  total: number
  summary: { total: number; sent: number; failed: number; skipped: number; thisMonth: number }
}

/** v1 useEmailLog: one page (newest first) + the four unfiltered summary counts. */
export async function loadEmailLogPage(filters: EmailLogFilters, now = new Date()): Promise<EmailLogPage> {
  const col = logs(await getDb())
  const filter = buildLogMongoFilter(filters)
  const [docs, total, all, sent, failed, skipped, thisMonth] = await Promise.all([
    col
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((filters.page - 1) * EMAIL_LOG_PAGE_SIZE)
      .limit(EMAIL_LOG_PAGE_SIZE)
      .toArray(),
    col.countDocuments(filter),
    col.estimatedDocumentCount(),
    col.countDocuments({ status: 'sent' }),
    col.countDocuments({ status: 'failed' }),
    col.countDocuments({ status: 'skipped' }),
    col.countDocuments({ createdAt: { $gte: zurichMonthStart(now) } }),
  ])
  return {
    rows: docs.map((d) => ({
      id: d._id.toHexString(),
      type: d.type,
      recipient: d.recipient,
      userId: d.userId ? d.userId.toHexString() : null,
      status: d.status,
      error: d.error,
      createdAt: d.createdAt,
    })),
    total,
    summary: { total: all, sent, failed, skipped, thisMonth },
  }
}

/* ------------------------------------------------------------------- smtp */

export async function loadSmtpState(): Promise<SmtpState> {
  const doc = await (await getDb()).collection<SmtpSettings>('settings').findOne({ _id: 'smtp' })
  // Stored settings win (v1 order); the environment is only the fallback when none are stored.
  const stored = Boolean(doc?.host && doc.username && doc.passwordEncrypted)
  return { settings: toPublicSmtp(doc), envOverride: !stored && Boolean(process.env.SMTP_HOST), encryptionKey: hasEncryptionKey() }
}

/** Neither env nor stored settings: every mail is logged as "skipped". */
export const smtpUnconfigured = (s: SmtpState) => !s.envOverride && !s.settings.host

export interface SendOutcome {
  status: 'sent' | 'failed' | 'skipped'
  error: string | null
}

const outcome = (res: { status: SendOutcome['status']; error?: string }): SendOutcome => ({
  status: res.status,
  error: res.error ?? (res.status === 'skipped' ? 'smtp_not_configured' : null),
})

export async function sendSmtpTestMail(to: string, adminId: ObjectId): Promise<SendOutcome> {
  const mail = smtpTestEmail(new Date())
  return outcome(await sendMail({ type: 'smtp_test', to, subject: mail.subject, html: mail.html, userId: adminId }))
}

/* --------------------------------------------------------------- previews */

const zurichMonthIndex = (now: Date) => Number(new Intl.DateTimeFormat('en-US', { timeZone: ADMIN_TZ, month: 'numeric' }).format(now)) - 1

/** The weekly mail exactly as the v2 job builds it (jobs/mailJobs sendWeeklyImpulseEmails). */
async function weeklyMail(locale: Locale, d: WeeklyMailData) {
  const cards = await loadCards(locale)
  return weeklyImpulseEmail(locale, d.displayName, { cardName: cards.name(d.cardId), reversed: d.reversed, message: d.message, advice: d.advice || null })
}

/** The monthly mail exactly as the v2 job builds it (jobs/mailJobs sendMonthlyMessageEmails). */
async function monthlyMail(locale: Locale, d: MonthlyMailData, monthIndex: number) {
  const cards = await loadCards(locale)
  return monthlyMessageEmail(locale, d.displayName, {
    monthIndex,
    focus: { cardName: cards.name(d.focusCardId), reversed: d.focusReversed, advice: d.focusAdvice || null },
    challenge: { cardName: cards.name(d.challengeCardId), reversed: d.challengeReversed, advice: d.challengeAdvice || null },
    message: d.message,
  })
}

/** Sample year theme (German fallback text of the v1/v2 annual-reading generator). */
const ANNUAL_SAMPLE_THEME = '{year} bietet dir die Chance, tiefer in deine innere Weisheit einzutauchen.'

/** Renders one preview with the real v2 builder of that mail. */
export async function renderPreview(raw: PreviewInput): Promise<{ subject: string; html: string }> {
  const input = previewInputSchema.parse(raw)
  const { locale } = input
  const name = input.displayName.trim() || null
  const now = new Date()
  switch (input.template) {
    case 'weekly': {
      const d = input.weekly ?? DEFAULT_WEEKLY_SAMPLE
      return weeklyMail(locale, { ...d, displayName: d.displayName?.trim() || null })
    }
    case 'monthly': {
      const d = input.monthly ?? DEFAULT_MONTHLY_SAMPLE
      return monthlyMail(locale, { ...d, displayName: d.displayName?.trim() || null }, zurichMonthIndex(now))
    }
    case 'new_moon':
      return newMoonEmail(locale)
    case 'annual_reading': {
      // The reading is generated for the coming year from December on.
      const year = now.getUTCFullYear() + (zurichMonthIndex(now) === 11 ? 1 : 0)
      return annualReadingEmail(locale, year, name, ANNUAL_SAMPLE_THEME.replace('{year}', String(year)))
    }
    case 'trial_conversion':
      return conversionEmail(locale, name)
    case 'payment_failed':
      return paymentFailedEmail(locale, name, 'https://billing.stripe.com/p/session/preview')
    case 'password_reset': {
      const link = absoluteUrl(passwordLinkPath('reset', 'preview-token', locale))
      return getResetEmailContent(locale, link)
    }
    case 'email_verification': {
      const mail = verificationEmail(locale, 'preview-token', '123456')
      return { subject: mail.subject, html: mail.html }
    }
    case 'contact_form': {
      const mail = contactEmail({
        name: name ?? 'Maria Muster',
        email: 'maria@example.com',
        subject: 'Frage zu meiner Legung',
        message: 'Hallo,\nich habe eine Frage zu meiner letzten Legung. Könnt ihr mir weiterhelfen?\n\nLiebe Grüsse\nMaria',
        language: locale,
        website: '',
      })
      return { subject: mail.subject, html: mail.html }
    }
    case 'smtp_test':
      return smtpTestEmail(now)
  }
}

/* --------------------------------------------- trial conversion test send */

/** Accepts a v2 user id, a v1 user UUID (legacyId) or an e-mail address. */
export async function findUserByRef(ref: string): Promise<User | null> {
  const users = (await getDb()).collection<User>('users')
  const value = ref.trim()
  if (/^[a-f0-9]{24}$/i.test(value)) return users.findOne({ _id: new ObjectId(value) })
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) return users.findOne({ legacyId: value.toLowerCase() })
  if (value.includes('@')) return users.findOne({ email: value.toLowerCase() })
  return null
}

/** Latest log entry of a type for a user since `since` (to report the send outcome). */
export async function latestLogOutcome(userId: ObjectId, type: EmailLog['type'], since: Date): Promise<SendOutcome | null> {
  const doc = await logs(await getDb()).findOne({ userId, type, createdAt: { $gte: since } }, { sort: { createdAt: -1 } })
  return doc ? { status: doc.status, error: doc.error } : null
}

/* ------------------------------------ weekly / monthly test send (forceEmail) */

export type PeriodicKind = 'weekly' | 'monthly'

export interface PeriodicTestResult extends SendOutcome {
  isNew: boolean
  email: string
}

const num = (v: unknown) => (typeof v === 'number' ? v : Number(v) || 0)
const str = (v: unknown) => (typeof v === 'string' ? v : '')

/**
 * v1 generate-weekly-impulse / generate-monthly-message with { forceEmail: true } for the
 * signed-in admin: this period's stored content (or generated and stored once by the
 * personal-content service), mailed to the admin regardless of the notification setting,
 * with the same builder as the scheduled job.
 */
export async function runPeriodicTest(kind: PeriodicKind, adminId: ObjectId): Promise<PeriodicTestResult> {
  const user = await (await getDb()).collection<User>('users').findOne({ _id: adminId })
  if (!user?.email) throw new AdminError('not_found')
  const locale = user.preferredLanguage
  const started = Date.now()
  let doc
  try {
    doc = await generatePersonalContent(user._id, kind === 'weekly' ? 'weeklyImpulse' : 'monthlyMessage', locale)
  } catch (error) {
    if (error instanceof AiError) throw new AdminError(error.code === 'AI_UNAVAILABLE' ? 'ai_unavailable' : 'ai_failed')
    if (error instanceof HttpError) throw new AdminError(error.message)
    throw error
  }
  const data = doc.data as Record<string, unknown>
  const mail =
    kind === 'weekly'
      ? await weeklyMail(locale, {
          displayName: user.displayName,
          cardId: num(data.card_id),
          reversed: data.card_reversed === true,
          message: str(data.message),
          advice: str(data.advice),
        })
      : await monthlyMail(
          locale,
          {
            displayName: user.displayName,
            focusCardId: num(data.focus_card_id),
            focusReversed: data.focus_card_reversed === true,
            challengeCardId: num(data.challenge_card_id),
            challengeReversed: data.challenge_card_reversed === true,
            message: str(data.message),
            focusAdvice: str(data.focus_advice),
            challengeAdvice: str(data.challenge_advice),
          },
          zurichMonthIndex(new Date()),
        )
  const res = await sendMail({
    type: kind === 'weekly' ? 'weekly_impulse' : 'monthly_message',
    to: user.email,
    subject: mail.subject,
    html: mail.html,
    userId: user._id,
  })
  return { ...outcome(res), isNew: doc.createdAt.getTime() >= started, email: user.email }
}

/* ------------------------- v1 send-weekly-impulse-emails / send-monthly-message-emails */

export interface BatchResult {
  sent: number
  errors: number
  total: number
  remaining: number
  generated: number
  smtpMissing: boolean
}

const JOB_NAME: Record<PeriodicKind, string> = { weekly: 'send-weekly-impulse-emails', monthly: 'send-monthly-message-emails' }

/** One batch run of the scheduled job, under the same lock as the cron tick. */
export async function runBatch(kind: PeriodicKind): Promise<BatchResult> {
  const db = await getDb()
  const run = await withJobLock(db, JOB_NAME[kind], () => (kind === 'weekly' ? sendWeeklyImpulseEmails(db) : sendMonthlyMessageEmails(db)))
  if (!run) throw new AdminError('job_running')
  const r = run.result as Partial<BatchResult>
  return {
    sent: r.sent ?? 0,
    errors: r.errors ?? 0,
    total: r.total ?? 0,
    remaining: r.remaining ?? 0,
    generated: r.generated ?? 0,
    smtpMissing: r.smtpMissing === true,
  }
}
