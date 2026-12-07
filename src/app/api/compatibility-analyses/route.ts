import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { CompatibilityAnalysis } from '@/db/schemas/readings'
import { newShareId } from '@/features/personal/server'
import { CHINESE_SIGNS, WESTERN_SIGNS } from '@/routes/astro'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'
import { rateLimit } from '@/server/rateLimit'

/**
 * East-West compatibility analyses (v1 compatibility_analyses / useCompatibilityAnalyses).
 * Any signed-in user may save (v1 canSave = !!user). Contract: src/features/astro/compat/api.ts.
 *   GET  → { analyses: [...] } newest first
 *   POST SaveCompatibilityAnalysisInput → { id }
 * Each analysis gets a shareId (v1 share_id); the public share page is src/features/share.
 */
const Person = z.object({
  name: z.string().trim().max(80).nullable(),
  birthDate: z.iso.date(),
  birthTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).nullable(),
  sunSign: z.enum(WESTERN_SIGNS),
  moonSign: z.enum(WESTERN_SIGNS).nullable(),
  chineseSign: z.enum(CHINESE_SIGNS),
})
const score = z.number().min(0).max(100)
const Body = z.object({
  person1: Person,
  person2: Person,
  westernScore: score,
  moonScore: score.nullable(),
  chineseScore: score,
  combinedScore: score,
  analysisData: z.object({
    westernDynamics: z.string().max(5000),
    chineseDynamics: z.string().max(5000),
    moonDynamics: z.string().max(5000).nullable(),
  }),
})

const col = async () => (await getDb()).collection<CompatibilityAnalysis>('compatibilityAnalyses')

export async function GET() {
  try {
    const user = await requireUser()
    const rows = await (await col()).find({ userId: user._id }).sort({ createdAt: -1 }).limit(200).toArray()
    return Response.json(
      {
        analyses: rows.map((r) => ({ id: r._id.toHexString(), shareId: r.shareId, person1: r.person1, person2: r.person2, scores: r.scores, analysis: r.analysis, createdAt: r.createdAt.toISOString() })),
      },
      { headers: noStore },
    )
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = Body.parse(await readJson(request))
    if (!(await rateLimit(`compat-save:${user._id.toHexString()}`, 30, 3600))) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: noStore })
    }
    const doc: CompatibilityAnalysis = {
      _id: new ObjectId(),
      userId: user._id,
      shareId: newShareId(),
      person1: body.person1,
      person2: body.person2,
      scores: { western: body.westernScore, moon: body.moonScore, chinese: body.chineseScore, combined: body.combinedScore },
      analysis: body.analysisData,
      createdAt: new Date(),
    }
    await (await col()).insertOne(doc)
    return Response.json({ id: doc._id.toHexString() }, { status: 201, headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
