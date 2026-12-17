import { z } from 'zod'
import { requireAppUser } from '@/features/app/bearer'
import { markSeen } from '@/features/personal/server'
import { errorResponse } from '@/server/auth/guards'
import { assertNotCrossSite, noStore, readJson } from '@/server/http'

const Body = z.object({ types: z.array(z.enum(['weeklyImpulse', 'monthlyMessage'])).min(1).max(2) })

/** POST /api/app/v1/personal/seen (bearer) { types } → { ok: true }: marks this week's impulse / month's message as seen. */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const user = await requireAppUser(request)
    const { types } = Body.parse(await readJson(request))
    await markSeen(user._id, types)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
