import { z } from 'zod'
import { errorResponse } from '@/server/auth/guards'
import { passwordLogin } from '@/server/auth/passwordLogin'
import { createSession } from '@/server/auth/session'
import { publicUser } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

const Body = z.object({ email: z.email().max(254), password: z.string().min(1).max(200) })

/** Website sign-in (cookie session). Limits and checks: src/server/auth/passwordLogin.ts. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    const result = await passwordLogin(body.email, body.password)
    if (!result.ok) return Response.json({ error: result.error }, { status: result.status, headers: noStore })
    await createSession(result.user._id)
    return Response.json({ ok: true, user: publicUser(result.user) }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
