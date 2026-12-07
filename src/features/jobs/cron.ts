import 'server-only'
import { timingSafeEqual } from 'node:crypto'
import { ObjectId, type Db } from 'mongodb'
import { requireAdmin } from '@/features/admin/server/guard'
import { assertSameOrigin } from '@/server/http'

/**
 * Scheduled-job plumbing: authorisation (Authorization: Bearer CRON_SECRET from the
 * Coolify scheduled task, or a signed-in admin from the admin panel — like v1's
 * x-cron-secret / is_admin gate), a per-job lock so overlapping ticks never run the same
 * job twice at once, and a run log in `jobRuns`.
 */
export async function isCronAuthorised(request: Request): Promise<boolean> {
  const secret = process.env.CRON_SECRET?.trim() ?? ''
  const header = request.headers.get('authorization') ?? ''
  const provided = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  // Length check first: an unset secret must never authorise an empty header.
  if (secret.length > 0 && provided.length === secret.length && timingSafeEqual(Buffer.from(provided), Buffer.from(secret))) return true
  try {
    assertSameOrigin(request)
  } catch {
    return false
  }
  // The admin panel path needs the same as every admin action: role and two-factor check.
  try {
    await requireAdmin()
    return true
  } catch {
    return false
  }
}

interface JobLock {
  _id: string
  lockedUntil: Date
  runId: ObjectId
}

interface JobRun {
  _id: ObjectId
  job: string
  startedAt: Date
  finishedAt: Date | null
  ok: boolean | null
  result: unknown
  error: string | null
}

/** Runs `fn` under a lock (default 10 min). Returns null when another run holds the lock. */
export async function withJobLock<T>(db: Db, job: string, fn: () => Promise<T>, ttlMs = 10 * 60_000): Promise<{ result: T } | null> {
  const locks = db.collection<JobLock>('jobLocks')
  const runs = db.collection<JobRun>('jobRuns')
  const now = new Date()
  const runId = new ObjectId()
  try {
    await locks.updateOne({ _id: job, lockedUntil: { $lt: now } }, { $set: { lockedUntil: new Date(now.getTime() + ttlMs), runId } }, { upsert: true })
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return null
    throw error
  }
  await runs.insertOne({ _id: runId, job, startedAt: now, finishedAt: null, ok: null, result: null, error: null })
  try {
    const result = await fn()
    await runs.updateOne({ _id: runId }, { $set: { finishedAt: new Date(), ok: true, result: JSON.parse(JSON.stringify(result ?? null)) } })
    return { result }
  } catch (error) {
    await runs.updateOne({ _id: runId }, { $set: { finishedAt: new Date(), ok: false, error: String(error).slice(0, 1000) } })
    throw error
  } finally {
    await locks.deleteOne({ _id: job, runId })
  }
}
