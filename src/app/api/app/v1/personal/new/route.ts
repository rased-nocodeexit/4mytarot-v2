import { requireAppUser } from '@/features/app/bearer'
import { newContentState } from '@/features/personal/server'
import { errorResponse } from '@/server/auth/guards'
import { noStore } from '@/server/http'

/** GET /api/app/v1/personal/new (bearer) → { hasNewWeeklyImpulse, hasNewMonthlyMessage, hasAnyNew }. */
export async function GET(request: Request) {
  try {
    const user = await requireAppUser(request)
    return Response.json(await newContentState(user._id), { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
