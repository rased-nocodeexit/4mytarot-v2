import { newContentState } from '@/features/personal/server'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { noStore } from '@/server/http'

/** GET → { hasNewWeeklyImpulse, hasNewMonthlyMessage, hasAnyNew } (current week/month content not yet seen). */
export async function GET() {
  try {
    const user = await requireUser()
    return Response.json(await newContentState(user._id), { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
