import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { errorResponse } from '@/server/auth/guards'
import { PASSWORD_MIN } from '@/server/auth/password'
import { registerWithPassword } from '@/server/auth/register'
import { startSignup } from '@/server/auth/signup'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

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
    const result = await registerWithPassword({ email: body.email, password: body.password, locale: body.locale, ageVerified: true }, startSignup)
    if (!result.ok) return Response.json({ error: result.error }, { status: result.status, headers: noStore })
    return Response.json({ ok: true, needsVerification: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
