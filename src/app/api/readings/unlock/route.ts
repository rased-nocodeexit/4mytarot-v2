import { UnlockBody, unlockReading } from '@/features/reading/unlock'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/**
 * POST UnlockInput → UnlockResult: the access of one drawn reading, decided on the server
 * (uses a single-reading credit on the first request for that reading), plus its paid texts.
 * Errors: 401 · 400 bad input · 409 reading_changed / unlock_pending · 429 rate_limited.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = UnlockBody.parse(await readJson(request))
    if (!(await rateLimit(`reading-unlock:${user._id.toHexString()}`, 120, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    return Response.json(await unlockReading(user._id, body), { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
