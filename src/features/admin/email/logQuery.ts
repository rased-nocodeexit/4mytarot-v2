/**
 * Filters, paging and labels of the admin e-mail log (port of v1 hooks/useEmailLog).
 * Paging and filtering happen in MongoDB (the collection grows without bound); the
 * filter state lives in the URL (?type=&status=&from=&to=&q=&page=). Pure, tested.
 */
import type { EmailLog } from '@/db/schemas/system'
import { DAY_KEY_RE, nextDayKey, zurichMidnight } from './dates'

export const EMAIL_LOG_PAGE_SIZE = 20

/** Type-only import: the schema module pulls in the mongodb driver, this file runs in the browser. */
export type EmailType = EmailLog['type']
export const EMAIL_STATUSES = ['sent', 'failed', 'skipped'] as const
export type EmailStatus = (typeof EMAIL_STATUSES)[number]

/**
 * Display order of the type filter: the six v1 types first (v1 EMAIL_LOG_TYPES), then
 * the types v2 logs in addition. Must list every EMAIL_TYPES value (checked by the tests).
 */
export const EMAIL_LOG_TYPES: readonly EmailType[] = [
  'weekly_impulse',
  'monthly_message',
  'annual_reading',
  'trial_conversion',
  'payment_failed',
  'new_moon_reminder',
  'trial_conversion_test',
  'email_verification',
  'password_reset',
  'contact_form',
  'partner_approval',
  'partner_received',
  'partner_rejected',
  'partner_paused',
  'partner_reactivated',
  'partner_payout_changed',
  'sitemap_health_alert',
  'smtp_test',
  'daily_horoscope',
  'newsletter_confirm',
]

/** Translation key per type (v1 admin.emailLog.* where v1 had one). */
export const EMAIL_TYPE_LABEL_KEYS: Record<EmailType, string> = {
  weekly_impulse: 'admin.emailLog.typeWeeklyImpulse',
  monthly_message: 'admin.emailLog.typeMonthlyMessage',
  annual_reading: 'admin.emailLog.typeAnnualReading',
  trial_conversion: 'admin.emailLog.typeTrialConversion',
  payment_failed: 'admin.emailLog.typePaymentFailed',
  new_moon_reminder: 'admin.emailLog.typeNewMoon',
  trial_conversion_test: 'adminv2.email.type.trialConversionTest',
  email_verification: 'adminv2.email.type.emailVerification',
  password_reset: 'adminv2.email.type.passwordReset',
  contact_form: 'adminv2.email.type.contactForm',
  partner_approval: 'adminv2.email.type.partnerApproval',
  partner_received: 'adminv2.email.type.partnerReceived',
  partner_rejected: 'adminv2.email.type.partnerRejected',
  partner_paused: 'adminv2.email.type.partnerPaused',
  partner_reactivated: 'adminv2.email.type.partnerReactivated',
  partner_payout_changed: 'adminv2.email.type.partnerPayoutChanged',
  sitemap_health_alert: 'adminv2.email.type.sitemapHealthAlert',
  smtp_test: 'adminv2.email.type.smtpTest',
  daily_horoscope: 'adminv2.email.type.dailyHoroscope',
  newsletter_confirm: 'adminv2.email.type.newsletterConfirm',
}

export interface EmailLogFilters {
  type: EmailType | 'all'
  status: EmailStatus | 'all'
  /** Zurich day keys, inclusive; '' = open. */
  from: string
  to: string
  /** Recipient substring. */
  q: string
  page: number
}

export const DEFAULT_LOG_FILTERS: EmailLogFilters = { type: 'all', status: 'all', from: '', to: '', q: '', page: 1 }

type RawParams = Record<string, string | string[] | undefined>

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

/** URL search params → validated filters (unknown values fall back to the defaults). */
export function parseLogFilters(params: RawParams): EmailLogFilters {
  const type = first(params.type)
  const status = first(params.status)
  const from = first(params.from)
  const to = first(params.to)
  const page = Number.parseInt(first(params.page), 10)
  return {
    type: (EMAIL_LOG_TYPES as readonly string[]).includes(type) ? (type as EmailType) : 'all',
    status: (EMAIL_STATUSES as readonly string[]).includes(status) ? (status as EmailStatus) : 'all',
    from: DAY_KEY_RE.test(from) && zurichMidnight(from) ? from : '',
    to: DAY_KEY_RE.test(to) && zurichMidnight(to) ? to : '',
    q: first(params.q).trim().slice(0, 200),
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 100_000) : 1,
  }
}

/** Filters → query string (defaults omitted). */
export function logFiltersToSearch(f: EmailLogFilters): string {
  const p = new URLSearchParams()
  if (f.type !== 'all') p.set('type', f.type)
  if (f.status !== 'all') p.set('status', f.status)
  if (f.from) p.set('from', f.from)
  if (f.to) p.set('to', f.to)
  if (f.q.trim()) p.set('q', f.q.trim())
  if (f.page > 1) p.set('page', String(f.page))
  const s = p.toString()
  return s ? `?${s}` : ''
}

export function hasActiveLogFilters(f: EmailLogFilters): boolean {
  return f.type !== 'all' || f.status !== 'all' || f.from !== '' || f.to !== '' || f.q.trim() !== ''
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export interface EmailLogMongoFilter {
  type?: EmailType
  status?: EmailStatus
  recipient?: { $regex: string; $options: 'i' }
  createdAt?: { $gte?: Date; $lt?: Date }
}

/** Filters → MongoDB filter on emailLogs (date range in Zurich days, `to` inclusive). */
export function buildLogMongoFilter(f: EmailLogFilters): EmailLogMongoFilter {
  const out: EmailLogMongoFilter = {}
  if (f.type !== 'all') out.type = f.type
  if (f.status !== 'all') out.status = f.status
  if (f.q.trim()) out.recipient = { $regex: escapeRegex(f.q.trim()), $options: 'i' }
  let from = f.from
  let to = f.to
  if (from && to && from > to) [from, to] = [to, from]
  const gte = from ? zurichMidnight(from) : null
  const lt = to ? zurichMidnight(nextDayKey(to)) : null
  if (gte || lt) out.createdAt = { ...(gte ? { $gte: gte } : {}), ...(lt ? { $lt: lt } : {}) }
  return out
}

export function pageCountFor(total: number, pageSize = EMAIL_LOG_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / pageSize))
}

/** v1 buildPageList: compact page list with ellipses, 1 … 4 5 [6] 7 8 … 20. */
export function buildPageList(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: (number | 'ellipsis')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) pages.push('ellipsis')
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < total - 1) pages.push('ellipsis')
  pages.push(total)
  return pages
}

/** v1 delivery rate: sent / (sent + failed), rounded; null without attempts. */
export function deliveryRate(sent: number, failed: number): number | null {
  const attempted = sent + failed
  return attempted === 0 ? null : Math.round((sent / attempted) * 100)
}
