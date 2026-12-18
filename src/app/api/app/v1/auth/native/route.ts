import { after } from 'next/server'
import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { appError, appSignedIn } from '@/server/auth/appAuth'
import { rememberAppleAuthorization } from '@/server/auth/appleTokens'
import { errorResponse } from '@/server/auth/guards'
import { IdTokenError, nativeAudiences, profileFromClaims, verifyIdToken } from '@/server/auth/idToken'
import { OAuthError, findOrCreateOAuthUser } from '@/server/auth/oauth'
import { assertNotCrossSite, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const Name = z.string().trim().max(80).nullish()

const Body = z.object({
  provider: z.enum(['google', 'apple']),
  idToken: z.string().min(20).max(8192),
  nonce: z.string().min(1).max(256).nullish(),
  /** Apple sends the name only to the app, only on the first sign-in. */
  fullName: z.object({ given: Name, family: Name }).nullish(),
  locale: z.enum(LOCALES),
  /** Apple only: the sheet's authorizationCode, exchanged for a refresh token that is revoked on account deletion. */
  authorizationCode: z.string().min(1).max(2048).nullish(),
})

/**
 * POST /api/app/v1/auth/native → { token, user, created }. Native Google / Apple sign-in: the
 * ID token's signature is checked against the provider's keys (src/server/auth/idToken.ts),
 * then the account is found or created exactly like the website's OIDC sign-in (oauth.ts).
 * Errors: 400 invalid_token (+ reason), 403 email_unverified | blocked, 404 provider_disabled.
 */
export async function POST(request: Request) {
  try {
    assertNotCrossSite(request)
    const body = Body.parse(await readJson(request))
    if (!(await rateLimit(`native-login:${await clientIpHash()}`, 30, 900))) return appError(429, 'rate_limited')
    const audiences = nativeAudiences(body.provider)
    if (audiences.length === 0) return appError(404, 'provider_disabled')

    let claims: Record<string, unknown>
    try {
      claims = await verifyIdToken(body.provider, body.idToken, { audiences, nonce: body.nonce })
    } catch (error) {
      if (!(error instanceof IdTokenError)) throw error
      console.warn(`[app-auth] ${body.provider} token refused: ${error.message}`)
      return Response.json({ error: 'invalid_token', reason: error.message }, { status: 400, headers: { 'Cache-Control': 'no-store' } })
    }

    let result
    try {
      result = await findOrCreateOAuthUser(body.provider, profileFromClaims(claims, body.fullName), body.locale)
    } catch (error) {
      if (error instanceof OAuthError) return appError(403, error.message)
      throw error
    }
    if (result.user.isBlocked) return appError(403, 'blocked')
    // Apple: keep a refresh token (encrypted) so it can be revoked when the account is deleted.
    // Exchanged after the answer is sent; a failure never affects the sign-in.
    const code = body.authorizationCode
    if (body.provider === 'apple' && code) {
      const clientId = typeof claims.aud === 'string' && audiences.includes(claims.aud) ? claims.aud : audiences[0]
      const userId = result.user._id
      after(() => rememberAppleAuthorization(userId, code, clientId))
    }
    return appSignedIn(result.user, { created: result.created })
  } catch (error) {
    return errorResponse(error)
  }
}
