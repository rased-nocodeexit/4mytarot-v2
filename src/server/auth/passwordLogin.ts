import 'server-only'
import type { User } from '@/db/schemas/users'
import { clientIpHash, rateCount, rateLimit } from '@/server/rateLimit'
import { hashPassword, verifyPassword } from './password'
import { findUserByEmail, usersCol } from './users'

/**
 * E-mail + password sign-in, shared by the website (cookie session) and the apps (bearer
 * token): the same rate limits, the same timing defence, the same bcrypt upgrade. The caller
 * only decides which kind of session to start.
 */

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

export type PasswordLoginResult =
  | { ok: true; user: User }
  | { ok: false; status: 401 | 403 | 429; error: 'invalid_credentials' | 'blocked' | 'email_not_verified' | 'rate_limited' }

export async function passwordLogin(rawEmail: string, password: string): Promise<PasswordLoginResult> {
  const email = rawEmail.toLowerCase()
  const ip = await clientIpHash()
  const limited = { ok: false, status: 429, error: 'rate_limited' } as const
  // Every attempt counts per IP. Per address only failures count, and mostly per
  // address + IP, so nobody can lock an account by sending wrong passwords for it.
  if (!(await rateLimit(`login:${ip}`, 30, WINDOW))) return limited
  const [pairFails, emailFails] = await Promise.all([rateCount(`login-fail:${email}:${ip}`, WINDOW), rateCount(`login-fail:${email}`, WINDOW)])
  if (pairFails >= FAILS_PER_EMAIL_IP || emailFails >= FAILS_PER_EMAIL) return limited

  const user = await findUserByEmail(email)
  const valid =
    user?.passwordHash && user.passwordAlgo
      ? await verifyPassword(password, user.passwordHash, user.passwordAlgo)
      : (await verifyPassword(password, await dummy(), 'scrypt'), false)
  if (!user || !valid) {
    await Promise.all([rateLimit(`login-fail:${email}:${ip}`, FAILS_PER_EMAIL_IP, WINDOW), rateLimit(`login-fail:${email}`, FAILS_PER_EMAIL, WINDOW)])
    return { ok: false, status: 401, error: 'invalid_credentials' }
  }
  if (user.isBlocked) return { ok: false, status: 403, error: 'blocked' }
  if (!user.emailVerified) return { ok: false, status: 403, error: 'email_not_verified' }
  // Migrated v1 accounts carry a bcrypt hash: upgrade it on the first successful login.
  if (user.passwordAlgo === 'bcrypt') {
    await (await usersCol()).updateOne(
      { _id: user._id },
      { $set: { passwordHash: await hashPassword(password), passwordAlgo: 'scrypt', updatedAt: new Date() } },
    )
  }
  return { ok: true, user }
}
