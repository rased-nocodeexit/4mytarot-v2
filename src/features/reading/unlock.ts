import 'server-only'
import type { ObjectId } from 'mongodb'
import { generateDynamicPremiumContent, type DynamicPremiumContent } from '@core/utils/dynamicPremiumContent'
import { getDb } from '@/db/client'
import { HttpError } from '@/server/auth/guards'
import { consumeSingleReading, getEntitlements } from '@/server/entitlements'
import { accessFrom, hashSeed, LAYOUTS, shouldConsumeCredit, type Access } from './logic'
import { cardTexts, premiumResultMessages } from './server'
import { isUnlocked, readingFingerprint, type UnlockInput } from './unlockRules'

export { UnlockBody } from './unlockRules'

/**
 * The paid part of a reading result is decided here, not in the browser.
 *
 * The result page asks once per drawn reading (a random `key` it keeps for that result).
 * The first request reads the account's entitlements, uses up a single-reading credit
 * when the access comes from one (v1 markPurchaseUsed: oldest single credit first), and
 * remembers the access under (user, key) together with a fingerprint of the cards. Asking
 * again with the same key and cards (a re-render, a retry, the PDF) returns the same access
 * without using another credit; the same key with other cards is refused, so one credit
 * opens exactly one reading.
 *
 * Only an unlocked result receives the paid texts (PREMIUM_RESULT_PREFIXES) and the 3-month
 * perspective / action steps, which are generated here from server-only templates.
 */

export interface UnlockResult {
  access: Access
  /** Summary / Decision Mirror, moon and closing impulse sections and the PDF. */
  unlocked: boolean
  /** The paid result texts, only when unlocked. */
  messages: Record<string, unknown> | null
  /** 3-month perspective and action steps (premium layouts, only when unlocked). */
  premium: DynamicPremiumContent | null
}

interface ReadingUnlock {
  /** "<userId>:<key>" */
  _id: string
  userId: ObjectId
  fingerprint: string
  /** null while the first request is still deciding. */
  access: Access | null
  createdAt: Date
  expiresAt: Date
}

const KEEP_MS = 7 * 24 * 3600 * 1000

async function decideAccess(userId: ObjectId, input: UnlockInput): Promise<Access> {
  const col = (await getDb()).collection<ReadingUnlock>('readingUnlocks')
  const id = `${userId.toHexString()}:${input.key}`
  const fingerprint = readingFingerprint(input)
  const now = new Date()
  try {
    await col.insertOne({ _id: id, userId, fingerprint, access: null, createdAt: now, expiresAt: new Date(now.getTime() + KEEP_MS) })
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error
    // Asked before: same reading → same access; wait briefly if the first request is still running.
    for (let i = 0; i < 30; i++) {
      const doc = await col.findOne({ _id: id })
      if (!doc) break
      if (doc.fingerprint !== fingerprint) throw new HttpError(409, 'reading_changed')
      if (doc.access) return doc.access
      await new Promise((r) => setTimeout(r, 100))
    }
    throw new HttpError(409, 'unlock_pending')
  }
  try {
    let entitlements = await getEntitlements(userId)
    // Another tab may have used the last credit in between: then decide without it.
    if (shouldConsumeCredit(entitlements) && !(await consumeSingleReading(userId))) entitlements = await getEntitlements(userId)
    const access = accessFrom(entitlements)
    await col.updateOne({ _id: id }, { $set: { access } })
    return access
  } catch (error) {
    await col.deleteOne({ _id: id }).catch(() => undefined)
    throw error
  }
}

export async function unlockReading(userId: ObjectId, input: UnlockInput): Promise<UnlockResult> {
  const access = await decideAccess(userId, input)
  const unlocked = isUnlocked(input.layout, access)
  if (!unlocked) return { access, unlocked, messages: null, premium: null }

  let premium: DynamicPremiumContent | null = null
  if (LAYOUTS[input.layout].isPremium) {
    const texts = await cardTexts(input.locale, input.cards.map((c) => c.id))
    const byId = new Map(texts.map((t) => [t.id, t.text]))
    const translations = Object.fromEntries(
      input.cards.map((c) => [`${c.id}-${c.position}`, { name: byId.get(c.id)?.name ?? '', keywords: byId.get(c.id)?.keywords ?? [] }]),
    )
    premium = generateDynamicPremiumContent(
      input.cards.map((c) => ({ card: { id: c.id, suit: texts.find((t) => t.id === c.id)?.suit ?? '', keywords: byId.get(c.id)?.keywords ?? [] }, position: c.position, isReversed: c.reversed })),
      translations,
      input.locale,
      input.sun ?? undefined,
      Math.abs(hashSeed(`${input.seed}:premium`)) % 6,
      input.perspective,
    )
  }
  return { access, unlocked, messages: await premiumResultMessages(input.locale), premium }
}
