import { DailyDrawBody, getStreak, recordDailyDraw } from '@/features/journal/server'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/** GET → { streak: Streak } of the signed-in user. */
export async function GET() {
  try {
    const user = await requireUser()
    return Response.json({ streak: await getStreak(user._id) }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}

/** POST { cardId, reversed } → DailyDrawResult; one record per user and Zurich day (the first draw is kept). */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = DailyDrawBody.parse(await readJson(request))
    if (!(await rateLimit(`daily-draw:${user._id.toHexString()}`, 30, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    return Response.json(await recordDailyDraw(user._id, body), { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
