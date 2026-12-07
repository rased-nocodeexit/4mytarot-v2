/**
 * E-mail statistics of the admin e-mail test page (port of v1 hooks/useEmailStats).
 * The server aggregates emailLogs of the last 30 days into (day, type, status) buckets;
 * this pure function turns them into the v1 numbers.
 */
import { lastDayKeys } from './dates'

export interface EmailBucket {
  /** Zurich day key "YYYY-MM-DD". */
  day: string
  type: string
  status: 'sent' | 'failed' | 'skipped'
  count: number
}

export interface DayStat {
  date: string
  sent: number
  failed: number
}

export interface EmailStats {
  totalSent: number
  totalFailed: number
  /** v2 only: logged without SMTP configuration. */
  totalSkipped: number
  weeklyImpulseSent: number
  weeklyImpulseFailed: number
  monthlyMessageSent: number
  monthlyMessageFailed: number
  last7Days: DayStat[]
  last30Days: DayStat[]
  byType: { type: string; sent: number; failed: number }[]
}

export const STATS_WINDOW_DAYS = 30

export function computeEmailStats(buckets: EmailBucket[], now: Date): EmailStats {
  const sum = (pred: (b: EmailBucket) => boolean) => buckets.filter(pred).reduce((n, b) => n + b.count, 0)
  const series = (days: number): DayStat[] =>
    lastDayKeys(now, days).map((date) => ({
      date,
      sent: sum((b) => b.day === date && b.status === 'sent'),
      failed: sum((b) => b.day === date && b.status === 'failed'),
    }))

  const weeklyImpulseSent = sum((b) => b.type === 'weekly_impulse' && b.status === 'sent')
  const weeklyImpulseFailed = sum((b) => b.type === 'weekly_impulse' && b.status === 'failed')
  const monthlyMessageSent = sum((b) => b.type === 'monthly_message' && b.status === 'sent')
  const monthlyMessageFailed = sum((b) => b.type === 'monthly_message' && b.status === 'failed')

  return {
    totalSent: sum((b) => b.status === 'sent'),
    totalFailed: sum((b) => b.status === 'failed'),
    totalSkipped: sum((b) => b.status === 'skipped'),
    weeklyImpulseSent,
    weeklyImpulseFailed,
    monthlyMessageSent,
    monthlyMessageFailed,
    last7Days: series(7),
    last30Days: series(STATS_WINDOW_DAYS),
    byType: [
      { type: 'weekly_impulse', sent: weeklyImpulseSent, failed: weeklyImpulseFailed },
      { type: 'monthly_message', sent: monthlyMessageSent, failed: monthlyMessageFailed },
    ],
  }
}

/** v1 chart tick: "29.11". */
export function chartDayLabel(dayKey: string): string {
  const [, m, d] = dayKey.split('-').map(Number)
  return `${d}.${m}`
}
