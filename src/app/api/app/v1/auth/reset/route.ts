import { z } from 'zod'
import { appError, appSignedIn } from '@/server/auth/appAuth'
import { errorResponse } from '@/server/auth/guards'
import { PASSWORD_MIN } from '@/server/auth/password'
import { resetPasswordWithToken } from '@/server/auth/passwordReset'
import { assertNotCrossSite, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const Body = z.object({ token: z.string().min(20).max(200), password: z.string().min(PASSWORD_MIN).max(200) })

/**
 * POST /api/app/v1/auth/reset { token, password } → { token, user } (docs/app/API.md): the new
 * password of a reset mail's link, opened in the app (universal link to the reset page). Same
 * rules as the website's form (POST /api/auth/reset): single-use token from the mail, 8+
 * characters, every other session ends; then the app is signed in with a new bearer session.
 * The token only ever comes in the body (never a URL, never logged). 400 invalid_token for an
 * unknown, used or expired link; 429 rate_limited after 20 tries an hour from one address.
 */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    if (!(await rateLimit(`reset-ip:${await clientIpHash()}`, 20, 3600))) return appError(429, 'rate_limited')
    const body = Body.parse(await readJson(request))
    const user = await resetPasswordWithToken(body.token, body.password)
    if (!user) return appError(400, 'invalid_token')
    // The password is set; a blocked account still gets no session (as with every app sign-in).
    if (user.isBlocked) return appError(403, 'blocked')
    return appSignedIn(user)
  } catch (error) {
    return errorResponse(error)
  }
}
