import { requireAppUser } from '@/features/app/bearer'
import { userSigns } from '@/features/personal/signs'
import { DEFAULT_EMAIL_OPT_INS } from '@/db/schemas/users'
import { errorResponse } from '@/server/auth/guards'
import { publicUser } from '@/server/auth/users'
import { noStore } from '@/server/http'

/**
 * GET /api/app/v1/account/settings (bearer) → the settings the website's profile page shows that
 * /api/me leaves out: e-mail opt-ins, the weekly impulse theme and the signs the personal texts use
 * (overrides, else calculated from the birth data). Change them with PATCH /api/me/profile.
 */
export async function GET(request: Request) {
  try {
    const user = await requireAppUser(request)
    return Response.json(
      {
        user: publicUser(user),
        emailOptIns: { ...DEFAULT_EMAIL_OPT_INS, ...user.emailOptIns },
        weeklyImpulseTheme: user.weeklyImpulseTheme ?? null,
        effectiveSigns: userSigns(user),
      },
      { headers: noStore },
    )
  } catch (error) {
    return errorResponse(error)
  }
}
