/**
 * Operational history: e-mail log (every type the app sends, sent / failed / skipped),
 * admin audit trail and cron job runs — so the admin e-mail page, audit view and job
 * overview have something to show. The contact form stores no message body, only its
 * e-mail log entry (type contact_form).
 */
import { createHash } from 'node:crypto'
import type { ObjectId } from 'mongodb'
import { emailLogSchema, type EmailLog } from '../../src/db/schemas/system'
import type { Collections } from '../../src/db/collections'
import type { CommissionStatement, Partner } from '../../src/db/schemas/partners'
import type { Coupon } from '../../src/db/schemas/commerce'
import type { BlogPost } from '../../src/db/schemas/content'
import { isoWeekKey, weekStart } from '../../src/features/personal/period'
import { commerce } from './commerce'
import { user, type SeedContext } from './context'
import { DAY, HOUR, addMonths, ago, demoId, insertValidated } from './lib'
import { cutoffs } from './partners'

const ipHash = (seed: string) => createHash('sha256').update(`demo-ip:${seed}`).digest('hex')
const CONTACT_RECIPIENT = 'kontakt@4mytarot.com'

export async function seedSystem(ctx: SeedContext): Promise<void> {
  const { db, now } = ctx
  const logs: EmailLog[] = []
  const log = (key: string, type: EmailLog['type'], recipient: string, userId: ObjectId | null, at: Date, status: EmailLog['status'] = 'sent', error: string | null = null, requestIpHash: string | null = null) => {
    if (at > now) return
    logs.push({ _id: demoId(`email:${key}`, at), type, recipient, userId, status, error, requestIpHash, createdAt: at })
  }

  // Verification mail at sign-up for every account (the unverified one got a reminder too).
  for (const [key, u] of ctx.users) log(`verify:${key}`, 'email_verification', u.email, u._id, new Date(u.createdAt.getTime() + 30_000))
  const unverified = user(ctx, 'unverified')
  log('verify:unverified:resend', 'email_verification', unverified.email, unverified._id, new Date(unverified.createdAt.getTime() + 6 * HOUR))

  // Weekly impulse mails (Monday mornings) to the opted-in accounts.
  const premium = user(ctx, 'premium')
  const admin = user(ctx, 'admin')
  for (let k = 0; k < 8; k++) {
    const monday = new Date(weekStart(now).getTime() - k * 7 * DAY + 6 * HOUR)
    const week = isoWeekKey(monday)
    log(`weekly:${week}:premium`, 'weekly_impulse', premium.email, premium._id, monday)
    if (k < 4) log(`weekly:${week}:admin`, 'weekly_impulse', admin.email, admin._id, new Date(monday.getTime() + 40_000))
    if (k === 2) log(`weekly:${week}:x01`, 'weekly_impulse', user(ctx, 'extra01').email, user(ctx, 'extra01')._id, new Date(monday.getTime() + 80_000), 'failed', '550 5.1.1 Mailbox unavailable')
  }
  // Monthly messages (1st of the month) and the annual reading (2 January).
  for (let k = 0; k < 5; k++) {
    const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - k, 1, 7))
    log(`monthly:${k}:premium`, 'monthly_message', premium.email, premium._id, first)
    if (k < 3) log(`monthly:${k}:admin`, 'monthly_message', admin.email, admin._id, new Date(first.getTime() + 60_000))
  }
  log('annual:premium', 'annual_reading', premium.email, premium._id, new Date(Date.UTC(now.getUTCFullYear(), 0, 2, 9, 0, 5)))
  // New-moon reminders (lunar opt-in), every ~29.5 days.
  for (let k = 0; k < 5; k++) {
    const at = ago(now, 9 + k * 29.53, 0)
    log(`newmoon:${k}:premium`, 'new_moon_reminder', premium.email, premium._id, at)
    if (k < 3) log(`newmoon:${k}:credits`, 'new_moon_reminder', user(ctx, 'credits').email, user(ctx, 'credits')._id, new Date(at.getTime() + 30_000))
  }

  // Account mails.
  const free = user(ctx, 'free')
  log('reset:free', 'password_reset', free.email, free._id, ago(now, 15, 4))
  log('reset:blocked', 'password_reset', user(ctx, 'blocked').email, user(ctx, 'blocked')._id, ago(now, 50, 2))
  log('payment-failed:x07', 'payment_failed', user(ctx, 'extra07').email, user(ctx, 'extra07')._id, ago(now, 1, 9))
  log('trial-conversion:x13', 'trial_conversion', user(ctx, 'extra13').email, user(ctx, 'extra13')._id, new Date(user(ctx, 'extra13').createdAt.getTime() + 7 * DAY + HOUR))
  log('trial-conversion-test', 'trial_conversion_test', admin.email, admin._id, ago(now, 20, 3))

  // Contact form (no account; hashed IP for throttling).
  log('contact:1', 'contact_form', CONTACT_RECIPIENT, null, ago(now, 3, 6), 'sent', null, ipHash('a'))
  log('contact:2', 'contact_form', CONTACT_RECIPIENT, null, ago(now, 12, 2), 'sent', null, ipHash('b'))
  log('contact:3', 'contact_form', CONTACT_RECIPIENT, null, ago(now, 26, 8), 'skipped', null, ipHash('c'))
  log('contact:4', 'contact_form', CONTACT_RECIPIENT, null, ago(now, 47, 1), 'sent', null, ipHash('a'))

  // Partner programme mails.
  const partners = await db.collection<Partner>('partners').find({ email: /@4mytarot\.test$/ }).toArray()
  for (const p of partners) {
    log(`partner-received:${p.email}`, 'partner_received', p.email, p.userId, new Date(p.createdAt.getTime() + 20_000))
    if (p.status === 'approved' && p.approvedAt) log(`partner-approval:${p.email}`, 'partner_approval', p.email, p.userId, new Date(p.approvedAt.getTime() + 15_000))
    if (p.status === 'rejected' && p.rejectedAt) log(`partner-rejected:${p.email}`, 'partner_rejected', p.email, null, new Date(p.rejectedAt.getTime() + 15_000))
  }

  // SMTP / monitoring.
  log('smtp-test:1', 'smtp_test', admin.email, admin._id, ago(now, 60, 5), 'failed', 'Connection timeout (smtp.example.com:587)')
  log('smtp-test:2', 'smtp_test', admin.email, admin._id, ago(now, 60, 4, 50))
  log('sitemap-alert', 'sitemap_health_alert', admin.email, null, ago(now, 23, 11), 'skipped')

  await insertValidated(db, 'emailLogs', emailLogSchema, logs)

  // ---- Admin audit ---------------------------------------------------------------------
  type Audit = Collections['adminAudit']
  const audits: Audit[] = []
  const audit = (key: string, at: Date, action: string, target: string | null, details: Record<string, unknown> | null, ok = true, error: string | null = null) => {
    if (at > now) return
    audits.push({ _id: demoId(`audit:${key}`, at), at, actorId: admin._id, actorEmail: admin.email, action, target, ok, error, details, ipHash: ipHash('admin') })
  }
  const luna = partners.find((p) => p.status === 'approved')!
  const rejected = partners.find((p) => p.status === 'rejected')
  audit('approve', luna.approvedAt!, 'partners.approve', `partner:${luna._id.toHexString()}`, { partnerId: luna._id.toHexString(), code: null })
  if (rejected) audit('reject', rejected.rejectedAt!, 'partners.reject', `partner:${rejected._id.toHexString()}`, { partnerId: rejected._id.toHexString() })
  const statements = await db.collection<CommissionStatement>('commissionStatements').find({ partnerId: luna._id }).sort({ createdAt: 1 }).toArray()
  for (const s of statements.filter((x) => x.status === 'paid')) {
    audit(`paid:${s.creditNoteNumber}`, s.payoutDate!, 'partners.statementPaid', `partner:${luna._id.toHexString()}`, { statementId: s._id.toHexString(), reference: s.paymentReference })
  }
  const blocked = user(ctx, 'blocked')
  audit('block', ago(now, 52, 1), 'users.setBlocked', `user:${blocked._id.toHexString()}`, { userId: blocked._id.toHexString(), blocked: true })
  const credits = user(ctx, 'credits')
  audit('grant-credit', ago(now, 5, 1), 'users.grantPremium', `user:${credits._id.toHexString()}`, { userId: credits._id.toHexString() })
  audit('grant-sub', ago(now, 180), 'users.grantSubscription', `user:${admin._id.toHexString()}`, { userId: admin._id.toHexString(), tier: 'yearly' })
  for (const c of commerce.coupons.filter((x: Coupon) => !x.partnerId)) {
    audit(`coupon:${c.code}`, c.createdAt, 'coupons.save', `coupon:${c._id.toHexString()}`, { code: c.code, discountPercent: c.discountPercent, maxUses: c.maxUses })
  }
  const summer = commerce.coupons.find((c) => c.code === 'SOMMER25')
  if (summer) audit('coupon:summer:off', ago(now, 89), 'coupons.setActive', `coupon:${summer._id.toHexString()}`, { id: summer._id.toHexString(), isActive: false })
  const posts = await db.collection<BlogPost>('blogPosts').find({ createdBy: admin._id }).toArray()
  for (const p of posts) {
    audit(`blog:create:${p.slug}`, p.createdAt, 'blog.create', `blog:${p._id.toHexString()}`, { slug: p.slug })
    if (p.publishedAt) audit(`blog:publish:${p.slug}`, p.publishedAt, 'content.setPublished', `blog:${p._id.toHexString()}`, { kind: 'blog', id: p._id.toHexString(), isPublished: true })
  }
  audit('smtp-test', ago(now, 60, 5), 'email.smtp.test', null, { to: admin.email }, false, 'smtp_failed')
  audit('smtp-test-ok', ago(now, 60, 4, 50), 'email.smtp.test', null, { to: admin.email })
  audit('trial-test', ago(now, 20, 3), 'email.trialConversionTest', null, { to: admin.email })
  await insertValidated(db, 'adminAudit', null, audits)

  // ---- Job runs --------------------------------------------------------------------------
  type Run = Collections['jobRuns'] & { result: unknown; error: string | null }
  const runs: Run[] = []
  const run = (key: string, job: string, startedAt: Date, ok: boolean, result: unknown, error: string | null = null, seconds = 3) => {
    if (startedAt > now) return
    runs.push({ _id: demoId(`job:${key}`, startedAt), job, startedAt, finishedAt: new Date(startedAt.getTime() + seconds * 1000), ok, result: ok ? result : null, error })
  }
  for (let k = 0; k < 4; k++) {
    const monday = new Date(weekStart(now).getTime() - k * 7 * DAY + 6 * HOUR)
    run(`weekly:${k}`, 'send-weekly-impulse-emails', monday, true, { sent: 2, generated: k === 0 ? 1 : 0, errors: 0, smtpMissing: 0, remaining: 0, total: 2 }, null, 14)
  }
  run('monthly:0', 'send-monthly-message-emails', new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 7)), true, { sent: 2, generated: 0, errors: 0, smtpMissing: 0, remaining: 0, total: 2 }, null, 9)
  for (let k = 0; k < 3; k++) run(`release:${k}`, 'release-affiliate-commissions', ago(now, k, 1), true, { released: k === 1 ? 1 : 0 }, null, 1)
  const { s1, s2 } = cutoffs(now)
  for (const s of statements) {
    const cutoff = s.creditNoteNumber === statements[0]?.creditNoteNumber ? s1 : s2
    run(`settle:${s.period}`, 'run-affiliate-settlement', new Date(cutoff.getTime() + 2 * HOUR), true, [
      { partnerId: luna._id.toHexString(), total: s.total.amount, count: s.conversionCount, action: 'settled', statementId: s._id.toHexString(), creditNoteNumber: s.creditNoteNumber, pdfStorageKey: null },
    ])
  }
  run('trials:0', 'convert-trial-subscriptions', ago(now, 0, 3), true, { dryRun: false, total: 1, converted: 0, invoicesRecorded: 0, revenueRecoveredEur: 0, emailsSent: 0, errors: 0, details: [] }, null, 4)
  run('payment-failed:0', 'send-payment-failed-emails', ago(now, 1, 9), true, { sent: 1, skipped: 0, errors: 0 })
  run('newmoon:0', 'send-new-moon-emails', ago(now, 9), true, { success: true, sent: 2, failed: 0, pending: 0 })
  run('sitemap:0', 'sitemap-health-check', ago(now, 23, 11), false, null, 'Error: sitemap-de.xml: HTTP 503', 12)
  run('sitemap:1', 'sitemap-health-check', ago(now, 16, 11), true, { status: 'ok', checked: 7, errors: 0 }, null, 11)
  run('previous-month', 'send-monthly-message-emails', addMonths(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 7)), -1), true, { sent: 2, generated: 1, errors: 0, smtpMissing: 0, remaining: 0, total: 2 }, null, 21)
  await insertValidated(db, 'jobRuns', null, runs)
}
