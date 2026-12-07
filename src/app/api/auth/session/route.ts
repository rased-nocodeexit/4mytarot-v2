import { getSessionUser } from '@/server/auth/session'
import { noStore } from '@/server/http'

/** Minimal session info for the header account button. */
export async function GET() {
  const session = await getSessionUser()
  if (!session) return Response.json({}, { headers: noStore })
  const { user } = session
  return Response.json({ user: { name: user.displayName, email: user.email, roles: user.roles } }, { headers: noStore })
}
