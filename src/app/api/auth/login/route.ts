import { z } from 'zod'
import { errorResponse } from '@/server/auth/guards'
import { hashPassword, verifyPassword } from '@/server/auth/password'
import { createSession } from '@/server/auth/session'
import { findUserByEmail, publicUser, usersCol } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { clientIpHash, rateCount, rateLimit } from '@/server/rateLimit'

const Body = z.object({ email: z.email().max(254), password: z.string().min(1).max(200) })

const WINDOW = 900
/** Failed logins for one address from one IP before that pair waits 15 minutes. */
const FAILS_PER_EMAIL_IP = 10
/** Failed logins for one address from all IPs together (password spraying across IPs). */
const FAILS_PER_EMAIL = 50

/**
 * Unknown addresses and accounts without a password are checked against this hash, so the
 * answer takes as long as for a real account (no timing hint that an address exists).
 */
let dummyHash: Promise<string> | null = null
const dummy = () => (dummyHash ??= hashPassword('not-a-real-password-4mytarot'))

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    const email = body.email.toLowerCase()
    const ip = await clientIpHash()
    // Every attempt counts per IP. Per address only failures count, and mostly per
    // address + IP, so nobody can lock an account by sending wrong passwords for it.
    if (!(await rateLimit(`login:${ip}`, 30, WINDOW))) return limited()
    const [pairFails, emailFails] = await Promise.all([rateCount(`login-fail:${email}:${ip}`, WINDOW), rateCount(`login-fail:${email}`, WINDOW)])
    if (pairFails >= FAILS_PER_EMAIL_IP || emailFails >= FAILS_PER_EMAIL) return limited()

    const user = await findUserByEmail(email)
    const valid =
      user?.passwordHash && user.passwordAlgo
        ? await verifyPassword(body.password, user.passwordHash, user.passwordAlgo)
        : (await verifyPassword(body.password, await dummy(), 'scrypt'), false)
    if (!user || !valid) {
      await Promise.all([rateLimit(`login-fail:${email}:${ip}`, FAILS_PER_EMAIL_IP, WINDOW), rateLimit(`login-fail:${email}`, FAILS_PER_EMAIL, WINDOW)])
      return Response.json({ error: 'invalid_credentials' }, { status: 401, headers: noStore })
    }
    if (user.isBlocked) return Response.json({ error: 'blocked' }, { status: 403, headers: noStore })
    if (!user.emailVerified) return Response.json({ error: 'email_not_verified' }, { status: 403, headers: noStore })
    // Migrated v1 accounts carry a bcrypt hash: upgrade it on the first successful login.
    if (user.passwordAlgo === 'bcrypt') {
      await (await usersCol()).updateOne(
        { _id: user._id },
        { $set: { passwordHash: await hashPassword(body.password), passwordAlgo: 'scrypt', updatedAt: new Date() } },
      )
    }
    await createSession(user._id)
    return Response.json({ ok: true, user: publicUser(user) }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}

function limited() {
  return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
}
