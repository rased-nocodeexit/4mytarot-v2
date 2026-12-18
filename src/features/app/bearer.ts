import 'server-only'
import type { User } from '@/db/schemas/users'
import { hasBearer } from '@/server/auth/bearer'
import { HttpError, requireUser } from '@/server/auth/guards'

/** App endpoints that need a member: a valid Bearer token (never the web cookie), else 401. */
export async function requireAppUser(request: Request): Promise<User> {
  if (!hasBearer(request.headers)) throw new HttpError(401, 'unauthorized')
  return requireUser()
}
