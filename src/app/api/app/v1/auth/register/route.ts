import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { appError } from '@/server/auth/appAuth'
import { errorResponse } from '@/server/auth/guards'
import { PASSWORD_MIN } from '@/server/auth/password'
import { registerWithPassword } from '@/server/auth/register'
import { newSignupNonce } from '@/server/auth/signup'
import { assertNotCrossSite, noStore, readJson } from '@/server/http'

const Body = z.object({
  email: z.email().max(254),
  password: z.string().min(PASSWORD_MIN).max(200),
  name: z.string().trim().max(80).optional(),
  locale: z.enum(LOCALES),
  /** The app's own 18+ confirmation (or POST /api/me/age-verified later). */
  ageVerified: z.boolean().optional(),
})

/**
 * POST /api/app/v1/auth/register → 201 { ok, verification: 'code', signupToken }. The web
 * sign-up (src/server/auth/register.ts): an unverified account and a mail with a 6-digit code.
 * `signupToken` binds the chosen password to this app install the way the sign-up cookie does
 * in a browser; the app sends it back with the code (verify-code).
 */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const body = Body.parse(await readJson(request))
    const signupToken = newSignupNonce()
    const result = await registerWithPassword(
      { email: body.email, password: body.password, locale: body.locale, ageVerified: body.ageVerified === true, displayName: body.name ?? null },
      async () => signupToken,
    )
    if (!result.ok) return appError(result.status, result.error)
    return Response.json({ ok: true, verification: 'code', signupToken }, { status: 201, headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
