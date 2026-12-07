import { z } from 'zod'
import { markSeen } from '@/features/personal/server'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

const Body = z.object({ types: z.array(z.enum(['weeklyImpulse', 'monthlyMessage'])).min(1).max(2) })

/** POST { types } → marks the current week's impulse / month's message as seen (seenAt). */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const { types } = Body.parse(await readJson(request))
    await markSeen(user._id, types)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
