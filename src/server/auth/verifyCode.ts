import 'server-only'
import type { User } from '@/db/schemas/users'
import { clientIpHash, rateLimit } from '@/server/rateLimit'
import { consumeCode, type ConsumedVerification } from './tokens'
import { findUserByEmail } from './users'

/**
 * The 6-digit code from the verification mail (v1 verifyOtp flow), shared by the website and
 * the apps. Each code allows 5 tries (tokens.ts); this also caps one IP across many addresses.
 * The caller completes the verification with its own sign-up binding (cookie or app token).
 */
export type VerifyCodeResult =
  | { ok: true; user: User; verification: ConsumedVerification }
  | { ok: false; status: 400 | 429; error: 'invalid_code' | 'rate_limited' }

export async function checkVerificationCode(email: string, code: string): Promise<VerifyCodeResult> {
  if (!(await rateLimit(`verify-code:${await clientIpHash()}`, 30, 3600))) return { ok: false, status: 429, error: 'rate_limited' }
  const user = await findUserByEmail(email)
  const verification = user ? await consumeCode(user._id, code) : null
  if (!user || !verification) return { ok: false, status: 400, error: 'invalid_code' }
  return { ok: true, user, verification }
}
