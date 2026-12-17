import { z } from 'zod'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { hashPassword, PASSWORD_MIN, verifyPassword } from '@/server/auth/password'
import { restartSessions } from '@/server/auth/session'
import { usersCol } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

const Body = z.object({ currentPassword: z.string().min(1).max(200), newPassword: z.string().min(PASSWORD_MIN).max(200) })

/** POST { currentPassword, newPassword } → { ok: true }; signs out all other sessions. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = Body.parse(await readJson(request))
    if (!(await rateLimit(`pw-change:${user._id.toHexString()}`, 10, 900))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const ok = user.passwordHash && user.passwordAlgo ? await verifyPassword(body.currentPassword, user.passwordHash, user.passwordAlgo) : false
    if (!ok) return Response.json({ error: 'invalid_password' }, { status: 400, headers: noStore })
    await (await usersCol()).updateOne(
      { _id: user._id },
      { $set: { passwordHash: await hashPassword(body.newPassword), passwordAlgo: 'scrypt', updatedAt: new Date() } },
    )
    // Web: fresh cookie session; app: keeps its bearer session (all other sessions end either way).
    await restartSessions(user._id)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
