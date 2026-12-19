import { z } from 'zod'
import { errorResponse } from '@/server/auth/guards'
import { PASSWORD_MIN } from '@/server/auth/password'
import { resetPasswordWithToken } from '@/server/auth/passwordReset'
import { createSession } from '@/server/auth/session'
import { clearLinkToken, readLinkToken } from '@/server/auth/linkToken'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

/** The token comes from the link cookie (src/server/auth/linkToken.ts); a body token is still accepted. */
const Body = z.object({ token: z.string().min(20).max(200).optional(), password: z.string().min(PASSWORD_MIN).max(200) })

/** Sets the new password, signs out every other session, signs in here. The app's twin: /api/app/v1/auth/reset. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    const token = body.token ?? (await readLinkToken())
    const user = token ? await resetPasswordWithToken(token, body.password) : null
    if (!user) return Response.json({ error: 'invalid_token' }, { status: 400, headers: noStore })
    await clearLinkToken()
    await createSession(user._id)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
