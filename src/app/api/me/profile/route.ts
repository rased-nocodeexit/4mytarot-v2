import { profileSet, ProfileUpdate } from '@/features/member/profile'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { publicUser, usersCol } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

/** PATCH ProfileUpdate (src/features/member/client.ts) → { ok: true, user } */
export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const set = profileSet(ProfileUpdate.parse(await readJson(request)))
    const users = await usersCol()
    const updated = await users.findOneAndUpdate({ _id: user._id }, { $set: { ...set, updatedAt: new Date() } }, { returnDocument: 'after' })
    return Response.json({ ok: true, user: updated ? publicUser(updated) : null }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
