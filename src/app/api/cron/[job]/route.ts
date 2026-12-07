import { z } from 'zod'
import { getDb } from '@/db/client'
import { StripeUnavailableError } from '@/features/billing/ports'
import { isCronAuthorised, withJobLock } from '@/features/jobs/cron'
import { JOBS } from '@/features/jobs/registry'
import { noStore } from '@/server/http'

const Input = z.object({
  dryRun: z.boolean().optional(),
  urls: z.array(z.url().max(2000)).max(10_000).optional(),
  sinceHours: z.number().positive().max(24 * 31).optional(),
})

/**
 * POST /api/cron/<job> with `Authorization: Bearer $CRON_SECRET` (or as a signed-in admin).
 * Jobs: see src/features/jobs/registry.ts and docs/OPERATIONS.md. Idempotent; a job that is
 * still running answers 409 { locked: true }.
 */
export async function POST(request: Request, ctx: RouteContext<'/api/cron/[job]'>) {
  const { job } = await ctx.params
  const run = Object.hasOwn(JOBS, job) ? JOBS[job] : undefined
  // No job list for anonymous callers (docs/OPERATIONS.md has it).
  if (!run) return Response.json({ error: 'unknown_job' }, { status: 404, headers: noStore })
  if (!(await isCronAuthorised(request))) return Response.json({ error: 'unauthorized' }, { status: 401, headers: noStore })

  const raw = await request.text()
  let input: z.infer<typeof Input> = {}
  if (raw.trim()) {
    let json: unknown
    try {
      json = JSON.parse(raw)
    } catch {
      return Response.json({ error: 'invalid_json' }, { status: 400, headers: noStore })
    }
    const parsed = Input.safeParse(json)
    if (!parsed.success) return Response.json({ error: 'invalid_input', issues: parsed.error.issues }, { status: 400, headers: noStore })
    input = parsed.data
  }

  const started = Date.now()
  try {
    const outcome = await withJobLock(await getDb(), job, () => run(input))
    if (!outcome) return Response.json({ job, locked: true }, { status: 409, headers: noStore })
    return Response.json({ job, ok: true, ms: Date.now() - started, result: outcome.result }, { headers: noStore })
  } catch (error) {
    if (error instanceof StripeUnavailableError) return Response.json({ job, error: 'stripe_not_configured' }, { status: 503, headers: noStore })
    console.error(`[CRON] ${job} failed`, error)
    return Response.json({ job, error: 'job_failed' }, { status: 500, headers: noStore })
  }
}
