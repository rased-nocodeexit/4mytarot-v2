/**
 * Batch limits shared by every scheduled mail job (v1 values). The SMTP account allows
 * ~80 mails an hour, so each run sends a small batch and cron re-runs every 5 minutes on
 * the send day; `emailLogs` is the idempotency ledger, so overlapping runs never
 * double-send and a crashed run resumes where it stopped.
 */
import type { Db, ObjectId } from 'mongodb'
import type { EmailLog } from '@/db/schemas/system'

/** ~6 mails per 5-minute run ≈ 72/hour, just under the SMTP allowance. */
export const MAX_EMAILS_PER_RUN = 6
/** Successes + failures, so dead mailboxes cannot eat a whole run. */
export const MAX_ATTEMPTS_PER_RUN = MAX_EMAILS_PER_RUN * 2
/** After this many failures in the same period an address is retired. */
export const MAX_FAILED_ATTEMPTS = 3
export const DELAY_BETWEEN_EMAILS_MS = Number(process.env.JOB_MAIL_DELAY_MS ?? 2000)
/** Stop well before a proxy/curl timeout so the run always reports cleanly. */
export const SOFT_DEADLINE_MS = 60_000

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Users already mailed (sent) and failure counts for `type` since `since`. */
export async function mailLedger(db: Db, type: EmailLog['type'], since: Date) {
  const rows = await db
    .collection<EmailLog>('emailLogs')
    .find({ type, status: { $in: ['sent', 'failed'] }, createdAt: { $gte: since } }, { projection: { userId: 1, status: 1 } })
    .toArray()
  const sent = new Set<string>()
  const failures = new Map<string, number>()
  for (const row of rows) {
    if (!row.userId) continue
    const id = row.userId.toHexString()
    if (row.status === 'sent') sent.add(id)
    else failures.set(id, (failures.get(id) ?? 0) + 1)
  }
  return {
    sent,
    failures,
    isPending: (userId: ObjectId) => !sent.has(userId.toHexString()) && (failures.get(userId.toHexString()) ?? 0) < MAX_FAILED_ATTEMPTS,
  }
}

export interface BatchCounters {
  sent: number
  errors: number
  startedAt: number
}

export const newCounters = (): BatchCounters => ({ sent: 0, errors: 0, startedAt: Date.now() })

/** True while the run may still try another recipient. */
export function canContinue(c: BatchCounters, maxSent = MAX_EMAILS_PER_RUN): boolean {
  return c.sent < maxSent && c.sent + c.errors < MAX_ATTEMPTS_PER_RUN && Date.now() - c.startedAt <= SOFT_DEADLINE_MS
}
