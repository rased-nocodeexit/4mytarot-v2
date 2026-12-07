import { z } from 'zod'
import { errorResponse } from '@/server/auth/guards'
import { PASSWORD_MIN, hashPassword } from '@/server/auth/password'
import { createSession, destroyAllSessions } from '@/server/auth/session'
import { clearLinkToken, readLinkToken } from '@/server/auth/linkToken'
import { consumeToken } from '@/server/auth/tokens'
import { usersCol } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

/** The token comes from the link cookie (src/server/auth/linkToken.ts); a body token is still accepted. */
const Body = z.object({ token: z.string().min(20).max(200).optional(), password: z.string().min(PASSWORD_MIN).max(200) })

/** Sets the new password, signs out every other session, signs in here. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    const token = body.token ?? (await readLinkToken())
    const userId = token ? await consumeToken(token, 'reset_password') : null
    if (!userId) return Response.json({ error: 'invalid_token' }, { status: 400, headers: noStore })
    const users = await usersCol()
    const user = await users.findOne({ _id: userId })
    if (!user) return Response.json({ error: 'invalid_token' }, { status: 400, headers: noStore })
    await users.updateOne(
      { _id: userId },
      {
        $set: {
          passwordHash: await hashPassword(body.password),
          passwordAlgo: 'scrypt',
          // A working reset link also proves the address.
          emailVerified: user.emailVerified ?? new Date(),
          updatedAt: new Date(),
        },
      },
    )
    await destroyAllSessions(userId)
    await clearLinkToken()
    await createSession(userId)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
