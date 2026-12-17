import { z } from 'zod'
import { appError, appSignedIn } from '@/server/auth/appAuth'
import { errorResponse } from '@/server/auth/guards'
import { passwordLogin } from '@/server/auth/passwordLogin'
import { assertNotCrossSite, readJson } from '@/server/http'

const Body = z.object({ email: z.email().max(254), password: z.string().min(1).max(200) })

/**
 * POST /api/app/v1/auth/login { email, password } → { token, user } (docs/app/API.md).
 * Same limits, timing defence and errors as the website login (src/server/auth/passwordLogin.ts).
 */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const body = Body.parse(await readJson(request))
    const result = await passwordLogin(body.email, body.password)
    if (!result.ok) return appError(result.status, result.error)
    return appSignedIn(result.user)
  } catch (error) {
    return errorResponse(error)
  }
}
