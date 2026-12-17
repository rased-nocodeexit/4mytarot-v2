import 'server-only'
import type { User } from '@/db/schemas/users'
import { hasBearer } from '@/server/auth/bearer'
import { requireUser } from '@/server/auth/guards'

/**
 * The signed-in member of an app request where signing in is optional: a Bearer header must
 * name a valid app session (else 401, so the app signs in again); without one the request is
 * anonymous. A web session cookie is never used here (these endpoints skip the Origin check).
 */
export async function optionalAppUser(request: Request): Promise<User | null> {
  if (!hasBearer(request.headers)) return null
  return requireUser()
}
