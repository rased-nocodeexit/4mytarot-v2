import 'server-only'
import { after } from 'next/server'
import type { User } from '@/db/schemas/users'
import type { Locale } from '@/routes/locales'
import { clientIpHash, rateLimit } from '@/server/rateLimit'
import { sendPasswordResetEmail } from './emails'
import { hashPassword } from './password'
import { destroyAllSessions } from './session'
import { consumeToken, issueToken } from './tokens'
import { findUserByEmail, usersCol } from './users'

/**
 * Password reset request (v1 send-password-reset), shared by the website and the apps: the
 * mail links to the website's reset page (opened by the app instead where it is installed,
 * see resetMailPath), where the new password is set. The caller always answers ok;
 * throttled per IP and per address.
 */
export async function requestPasswordReset(email: string, locale: Locale): Promise<void> {
  const okIp = await rateLimit(`forgot-ip:${await clientIpHash()}`, 10, 3600)
  const okMail = await rateLimit(`forgot:${email.toLowerCase()}`, 3, 3600)
  const user = okIp && okMail ? await findUserByEmail(email) : null
  if (!user || user.isBlocked) return
  // Sent after the answer: a known address must not take longer to answer than an unknown one.
  after(async () => {
    try {
      const { token } = await issueToken(user._id, 'reset_password')
      await sendPasswordResetEmail(user, locale, token)
    } catch (error) {
      console.error('[auth:forgot] reset mail failed', error)
    }
  })
}

/**
 * Sets the new password of a reset link (v1 reset-password), shared by the website (cookie
 * session) and the apps (bearer session): consumes the single-use token, stores the new hash,
 * counts the working link as proof of the address and ends every session of the account. The
 * caller signs in. Null when the token is unknown, used or expired (or the account is gone).
 */
export async function resetPasswordWithToken(token: string, password: string): Promise<User | null> {
  const userId = await consumeToken(token, 'reset_password')
  if (!userId) return null
  const users = await usersCol()
  const user = await users.findOne({ _id: userId })
  if (!user) return null
  const emailVerified = user.emailVerified ?? new Date()
  const changes = { passwordHash: await hashPassword(password), passwordAlgo: 'scrypt' as const, emailVerified, updatedAt: new Date() }
  await users.updateOne({ _id: userId }, { $set: changes })
  await destroyAllSessions(userId)
  // The account as it is now: callers report hasPassword from it (a social-only account has one now).
  return { ...user, ...changes }
}
