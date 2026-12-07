import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { sendVerificationEmail } from '@/server/auth/emails'
import { errorResponse } from '@/server/auth/guards'
import { PASSWORD_MIN, hashPassword } from '@/server/auth/password'
import { startSignup } from '@/server/auth/signup'
import { issueToken } from '@/server/auth/tokens'
import { createUser, findUserByEmail, usersCol } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const Body = z.object({
  email: z.email().max(254),
  password: z.string().min(PASSWORD_MIN).max(200),
  locale: z.enum(LOCALES),
  /** v1 Auth.tsx: the 18+ confirmation is required to create an account. */
  ageVerified: z.literal(true),
})

/** Sign-up (v1 Auth.tsx): account is created unverified; a link + 6-digit code is mailed. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    if (!(await rateLimit(`register:${await clientIpHash()}`, 5, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    // One address gets at most 5 sign-up mails an hour, from any number of IPs.
    if (!(await rateLimit(`register-email:${body.email.toLowerCase()}`, 5, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const existing = await findUserByEmail(body.email)
    if (existing?.emailVerified || existing?.isBlocked) return Response.json({ error: 'user_exists' }, { status: 409, headers: noStore })
    if (existing) {
      // Like v1 (Supabase sign-up): an unconfirmed account gets a fresh confirmation mail.
      // Two sign-ups for one unproven address are a conflict: neither password is kept on
      // the account. This one waits with the new token and is set only if this browser
      // verifies (src/server/auth/signup.ts); verified elsewhere, the owner sets a password
      // with "forgot password".
      await (await usersCol()).updateOne(
        { _id: existing._id, emailVerified: null },
        { $set: { passwordHash: null, passwordAlgo: null, updatedAt: new Date() } },
      )
      const { token, code } = await issueToken(existing._id, 'verify_email', { passwordHash: await hashPassword(body.password), nonce: await startSignup() })
      await sendVerificationEmail(existing, body.locale, token, code)
      return Response.json({ ok: true, needsVerification: true }, { headers: noStore })
    }
    const user = await createUser(body.email, body.password, body.locale, { ageVerified: true })
    const { token, code } = await issueToken(user._id, 'verify_email', { passwordHash: user.passwordHash!, nonce: await startSignup() })
    await sendVerificationEmail(user, body.locale, token, code)
    return Response.json({ ok: true, needsVerification: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
