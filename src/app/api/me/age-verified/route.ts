import { errorResponse, requireUser } from '@/server/auth/guards'
import { usersCol } from '@/server/auth/users'
import { assertSameOrigin, noStore } from '@/server/http'

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    await (await usersCol()).updateOne({ _id: user._id }, { $set: { ageVerified: true, updatedAt: new Date() } })
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
