import { DailyDrawBody, getStreak, getTodaysDraw, recordDailyDraw } from '@/features/journal/server'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/**
 * GET → { streak: Streak, day: 'YYYY-MM-DD', today: { cardId, reversed } | null } of the signed-in
 * user: `today` is the card already drawn this Zurich day (website or app), so the app can show
 * it instead of drawing again.
 */
export async function GET() {
  try {
    const user = await requireUser()
    const [streak, today] = await Promise.all([getStreak(user._id), getTodaysDraw(user._id)])
    return Response.json({ streak, day: today.day, today: today.card }, { headers: noStore })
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
