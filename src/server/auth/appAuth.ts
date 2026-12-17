import 'server-only'
import type { User } from '@/db/schemas/users'
import { noStore } from '@/server/http'
import { createAppSession } from './session'
import { publicUser } from './users'

/**
 * The answer of every app sign-in (password, code, Google/Apple): a new bearer session and
 * the account, `{ token, user, ...extra }`. The token is shown once; only its hash is stored.
 */
export async function appSignedIn(user: User, extra: Record<string, unknown> = {}): Promise<Response> {
  const token = await createAppSession(user._id)
  return Response.json({ token, user: publicUser(user), ...extra }, { headers: noStore })
}

export const appError = (status: number, error: string) => Response.json({ error }, { status, headers: noStore })
