import { z } from 'zod'
import { getDb } from '@/db/client'
import type { User } from '@/db/schemas/users'
import type { PartnerDoc } from '@/features/affiliate/ledger'
import { errorResponse } from '@/server/auth/guards'
import { PASSWORD_MIN, hashPassword } from '@/server/auth/password'
import { createSession, destroyAllSessions } from '@/server/auth/session'
import { clearLinkToken } from '@/server/auth/linkToken'
import { consumeToken } from '@/server/auth/tokens'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const Body = z.object({ token: z.string().min(20).max(200), password: z.string().min(PASSWORD_MIN).max(200) })

/**
 * POST /api/partners/set-password { token, password } → { ok: true } | { error: 'invalid_token' }
 * The link from the approval mail (v1 PartnerSetPassword: recovery token + updatePassword).
 * Sets the password, confirms the e-mail, signs out other sessions and signs in here.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    if (!(await rateLimit(`partner-setpw:${await clientIpHash()}`, 10, 900))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const body = Body.parse(await readJson(request))
    const userId = await consumeToken(body.token, 'reset_password')
    if (!userId) return Response.json({ error: 'invalid_token' }, { status: 400, headers: noStore })
    const db = await getDb()
    const user = await db.collection<User>('users').findOne({ _id: userId })
    if (!user || user.isBlocked) return Response.json({ error: 'invalid_token' }, { status: 400, headers: noStore })
    const partner = await db.collection<PartnerDoc>('partners').findOne({ userId }, { projection: { status: 1 } })
    await db.collection<User>('users').updateOne(
      { _id: userId },
      {
        $set: { passwordHash: await hashPassword(body.password), passwordAlgo: 'scrypt', emailVerified: user.emailVerified ?? new Date(), updatedAt: new Date() },
        // An approved (or paused) partner always has the role; a rejected one never.
        ...(partner && partner.status !== 'rejected' && partner.status !== 'pending' ? { $addToSet: { roles: 'partner' as const } } : {}),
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
