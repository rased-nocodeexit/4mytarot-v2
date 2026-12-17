import { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { SavedReading } from '@/db/schemas/readings'
import { readingCreatedAt } from '@/features/journal/noteRules'
import { readingDto, SaveReadingBody } from '@/features/member/readings'
import { interpretationForSave } from '@/features/reading/interpretation'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

const col = async () => (await getDb()).collection<SavedReading>('savedReadings')

/** GET → { readings: SavedReadingDto[] } newest first (v1 useSavedReadings). */
export async function GET() {
  try {
    const user = await requireUser()
    const rows = await (await col()).find({ userId: user._id }).sort({ createdAt: -1 }).limit(1000).toArray()
    return Response.json({ readings: rows.map(readingDto) }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}

/**
 * POST SaveReadingInput → { id }; keeps the personal interpretation when its id matches the cards.
 * The app may send note, mood and the device's createdAt when it uploads a reading drawn signed out.
 */
export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = SaveReadingBody.parse(await readJson(request))
    if (!(await rateLimit(`save-reading:${user._id.toHexString()}`, 60, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const { interpretationId, note, mood, createdAt, ...reading } = body
    const interpretation = await interpretationForSave(interpretationId, reading)
    const now = new Date()
    const journal = note || mood ? { note: note ?? null, mood: mood ?? null, noteUpdatedAt: now } : {}
    const doc: SavedReading = {
      _id: new ObjectId(),
      userId: user._id,
      ...reading,
      ...(interpretation ? { interpretation } : {}),
      ...journal,
      createdAt: readingCreatedAt(createdAt, now),
    }
    await (await col()).insertOne(doc)
    return Response.json({ id: doc._id.toHexString() }, { status: 201, headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
