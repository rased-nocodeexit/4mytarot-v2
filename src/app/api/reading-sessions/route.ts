import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { ReadingSession } from '@/db/schemas/readings'
import { errorResponse } from '@/server/auth/guards'
import { getSessionUser } from '@/server/auth/session'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const Body = z.object({
  topic: z.string().trim().min(1).max(120),
  subtopic: z.string().trim().max(120).nullable().optional().transform((v) => v || null),
  layout: z.string().trim().min(1).max(60),
  cardCount: z.number().int().positive().max(78),
  isPremium: z.boolean(),
})

/** POST ReadingSessionInput → { ok: true }. Usage statistics (v1 useReadingSessionTracking); anonymous allowed. */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const body = Body.parse(await readJson(request))
    if (!(await rateLimit(`reading-session:${await clientIpHash()}`, 120, 3600))) {
      return Response.json({ ok: true }, { headers: noStore }) // silently dropped, stats only
    }
    const session = await getSessionUser()
    const doc: ReadingSession = { _id: new ObjectId(), userId: session?.user._id ?? null, ...body, createdAt: new Date() }
    await (await getDb()).collection<ReadingSession>('readingSessions').insertOne(doc)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
