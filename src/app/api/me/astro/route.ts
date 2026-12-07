import { AstroUpdate, profileSet } from '@/features/member/profile'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { usersCol } from '@/server/auth/users'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

/** PATCH { birth?, signs? } → { ok: true } (astro profile page, src/features/astro/profile/api.ts). */
export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const set = profileSet(AstroUpdate.parse(await readJson(request)))
    await (await usersCol()).updateOne({ _id: user._id }, { $set: { ...set, updatedAt: new Date() } })
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
