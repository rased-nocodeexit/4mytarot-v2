import { hasBearer } from '@/server/auth/bearer'
import { appError } from '@/server/auth/appAuth'
import { errorResponse } from '@/server/auth/guards'
import { destroySession } from '@/server/auth/session'
import { noStore } from '@/server/http'

/**
 * POST /api/app/v1/auth/logout (Authorization: Bearer) → { ok: true }. Ends only this app
 * session; an unknown or expired token is answered ok too (the app is signed out either way).
 */
export async function POST(request: Request) {
  try {
    // Only bearer requests: destroySession() would otherwise end a browser's cookie session.
    if (!hasBearer(request.headers)) return appError(401, 'unauthorized')
    await destroySession()
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
