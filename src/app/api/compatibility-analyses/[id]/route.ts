import { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { CompatibilityAnalysis } from '@/db/schemas/readings'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore } from '@/server/http'

/** DELETE → { ok: true } (v1 useCompatibilityAnalyses.deleteAnalysis; owner only). */
export async function DELETE(request: Request, ctx: RouteContext<'/api/compatibility-analyses/[id]'>) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const { id } = await ctx.params
    if (!ObjectId.isValid(id)) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    const res = await (await getDb()).collection<CompatibilityAnalysis>('compatibilityAnalyses').deleteOne({ _id: new ObjectId(id), userId: user._id })
    if (!res.deletedCount) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
