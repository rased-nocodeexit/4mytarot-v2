import 'server-only'
import { after } from 'next/server'
import type { Locale } from '@/routes/locales'
import { clientIpHash, rateLimit } from '@/server/rateLimit'
import { sendPasswordResetEmail } from './emails'
import { issueToken } from './tokens'
import { findUserByEmail } from './users'

/**
 * Password reset request (v1 send-password-reset), shared by the website and the apps: the
 * mail links to the website, where the new password is set. The caller always answers ok;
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
