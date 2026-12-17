import { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { SavedReading } from '@/db/schemas/readings'
import { NoteBody, updateReadingNote } from '@/features/journal/server'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/** PATCH { note?, reflection?, mood? } (texts ≤ 2,000 chars, null/"" clears; mood one of READING_MOODS or null) → ReadingNoteDto; only the owner's reading (404 otherwise). */
export async function PATCH(request: Request, ctx: RouteContext<'/api/readings/[id]'>) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const { id } = await ctx.params
    const body = NoteBody.parse(await readJson(request))
    if (!(await rateLimit(`reading-note:${user._id.toHexString()}`, 120, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const note = await updateReadingNote(user._id, id, body)
    if (!note) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    return Response.json(note, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}

/** DELETE → { ok: true }; only the owner's reading (404 otherwise). */
export async function DELETE(request: Request, ctx: RouteContext<'/api/readings/[id]'>) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const { id } = await ctx.params
    if (!ObjectId.isValid(id)) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    const res = await (await getDb()).collection<SavedReading>('savedReadings').deleteOne({ _id: new ObjectId(id), userId: user._id })
    if (!res.deletedCount) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
