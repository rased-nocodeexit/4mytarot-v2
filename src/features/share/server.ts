import 'server-only'
import { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { CompatibilityAnalysis } from '@/db/schemas/readings'
import { astroDocToAnalysis, newShareId, type AstroChartDoc } from '@/features/personal/server'
import type { WesternSign } from '@/routes/astro'
import type { Locale } from '@/routes/locales'
import { SHARE_ID_RE } from '@/routes/registry'

/**
 * Public share links for astro-chart and East-West compatibility analyses (the v1 strings
 * astroChart.share* / eastWest.share* existed, the pages did not). Anyone with the link can
 * read the analysis; the id is 96 random bits and the pages are noindex. Ids are created on
 * demand by the owner (POST /api/share) and stay stable until the owner withdraws the link
 * (DELETE /api/share): sharing again then makes a new id, so the old link stays dead.
 */

const astroCol = async () => (await getDb()).collection<AstroChartDoc>('astroCharts')
const compatCol = async () => (await getDb()).collection<CompatibilityAnalysis>('compatibilityAnalyses')

/** Gives the document a valid share id (older ids that are not lowercase hex are replaced). */
async function ensureId<T extends { _id: ObjectId; shareId: string | null }>(
  col: { updateOne: (f: object, u: object) => Promise<unknown> },
  doc: T,
): Promise<string> {
  if (doc.shareId && SHARE_ID_RE.test(doc.shareId)) return doc.shareId
  const shareId = newShareId()
  await col.updateOne({ _id: doc._id }, { $set: { shareId } })
  return shareId
}

export async function shareAstroChart(
  userId: ObjectId,
  key: { sunSign: WesternSign; moonSign: WesternSign; risingSign: WesternSign | null; lang: Locale },
): Promise<string | null> {
  const col = await astroCol()
  const doc = await col.findOne({ userId, ...key })
  return doc ? ensureId(col, doc) : null
}

export async function shareCompatibility(userId: ObjectId, id: string): Promise<string | null> {
  if (!ObjectId.isValid(id)) return null
  const col = await compatCol()
  const doc = await col.findOne({ _id: new ObjectId(id), userId })
  return doc ? ensureId(col, doc) : null
}

/** Withdraws the public link of one of the user's analyses. False when it is not theirs. */
export async function unshareAstroChart(
  userId: ObjectId,
  key: { sunSign: WesternSign; moonSign: WesternSign; risingSign: WesternSign | null; lang: Locale },
): Promise<boolean> {
  const res = await (await astroCol()).updateMany({ userId, ...key }, { $set: { shareId: null } })
  return res.matchedCount > 0
}

export async function unshareCompatibility(userId: ObjectId, id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false
  const res = await (await compatCol()).updateOne({ _id: new ObjectId(id), userId }, { $set: { shareId: null } })
  return res.matchedCount > 0
}

export async function findSharedAstroChart(shareId: string) {
  if (!SHARE_ID_RE.test(shareId)) return null
  const doc = await (await astroCol()).findOne({ shareId })
  if (!doc) return null
  return {
    sunSign: doc.sunSign,
    moonSign: doc.moonSign,
    risingSign: doc.risingSign,
    lang: doc.lang,
    createdAt: doc.createdAt,
    analysis: astroDocToAnalysis(doc, true),
  }
}

export type SharedAstroChart = NonNullable<Awaited<ReturnType<typeof findSharedAstroChart>>>

export async function findSharedCompatibility(shareId: string) {
  if (!SHARE_ID_RE.test(shareId)) return null
  const doc = await (await compatCol()).findOne({ shareId })
  if (!doc) return null
  const text = (key: string) => {
    const v = doc.analysis?.[key]
    return typeof v === 'string' && v.trim() ? v : null
  }
  return {
    person1: doc.person1,
    person2: doc.person2,
    scores: doc.scores,
    dynamics: { western: text('westernDynamics'), moon: text('moonDynamics'), chinese: text('chineseDynamics') },
    createdAt: doc.createdAt,
  }
}

export type SharedCompatibility = NonNullable<Awaited<ReturnType<typeof findSharedCompatibility>>>
