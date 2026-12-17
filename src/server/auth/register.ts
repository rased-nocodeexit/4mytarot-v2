import 'server-only'
import type { Locale } from '@/routes/locales'
import { clientIpHash, rateLimit } from '@/server/rateLimit'
import { sendVerificationEmail } from './emails'
import { hashPassword } from './password'
import { issueToken } from './tokens'
import { createUser, findUserByEmail, usersCol } from './users'

/**
 * Sign-up with e-mail and password (v1 Auth.tsx), shared by the website and the apps: the
 * account is created unverified and a link + 6-digit code is mailed. `bindClient` returns the
 * nonce that ties the chosen password to this client (cookie on the web, a token handed to
 * the app; src/server/auth/signup.ts); it is called only once the sign-up goes ahead.
 */
export interface RegisterInput {
  email: string
  password: string
  locale: Locale
  ageVerified: boolean
  displayName?: string | null
}

export type RegisterResult = { ok: true } | { ok: false; status: 409 | 429; error: 'user_exists' | 'rate_limited' }

export async function registerWithPassword(input: RegisterInput, bindClient: () => Promise<string>): Promise<RegisterResult> {
  if (!(await rateLimit(`register:${await clientIpHash()}`, 5, 3600))) return { ok: false, status: 429, error: 'rate_limited' }
  // One address gets at most 5 sign-up mails an hour, from any number of IPs.
  if (!(await rateLimit(`register-email:${input.email.toLowerCase()}`, 5, 3600))) return { ok: false, status: 429, error: 'rate_limited' }
  const existing = await findUserByEmail(input.email)
  if (existing?.emailVerified || existing?.isBlocked) return { ok: false, status: 409, error: 'user_exists' }
  if (existing) {
    // Like v1 (Supabase sign-up): an unconfirmed account gets a fresh confirmation mail.
    // Two sign-ups for one unproven address are a conflict: neither password is kept on
    // the account. This one waits with the new token and is set only if this client
    // verifies (src/server/auth/signup.ts); verified elsewhere, the owner sets a password
    // with "forgot password".
    await (await usersCol()).updateOne(
      { _id: existing._id, emailVerified: null },
      { $set: { passwordHash: null, passwordAlgo: null, updatedAt: new Date() } },
    )
    const { token, code } = await issueToken(existing._id, 'verify_email', { passwordHash: await hashPassword(input.password), nonce: await bindClient() })
    await sendVerificationEmail(existing, input.locale, token, code)
    return { ok: true }
  }
  const user = await createUser(input.email, input.password, input.locale, { ageVerified: input.ageVerified, displayName: input.displayName ?? null })
  const { token, code } = await issueToken(user._id, 'verify_email', { passwordHash: user.passwordHash!, nonce: await bindClient() })
  await sendVerificationEmail(user, input.locale, token, code)
  return { ok: true }
}
