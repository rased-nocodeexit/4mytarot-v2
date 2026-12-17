import 'server-only'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import { collection } from '@/db/collections'
import { loadCards } from '@/features/cards/server'
import { dayKey } from '@/features/personal/period'
import type { Locale } from '@/routes/locales'
import { computeInsights, type AppInsights } from './insights'

/**
 * The signed-in member's insights for a month, from their saved readings (`savedReadings`) and
 * daily-card log (`dailyCardDraws`), scoped to their user id. Same row limits as the journal's
 * mirror (src/features/journal/server.ts getMirror).
 */
export async function getInsights(userId: ObjectId, opts: { month: string; lang: Locale | null; now?: Date }): Promise<AppInsights> {
  const now = opts.now ?? new Date()
  const db = await getDb()
  const [readingRows, drawRows, cards] = await Promise.all([
    collection(db, 'savedReadings')
      .find({ userId }, { projection: { topic: 1, layout: 1, cards: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .limit(2000)
      .toArray(),
    collection(db, 'dailyCardDraws')
      .find({ userId }, { projection: { day: 1, cardId: 1, reversed: 1 } })
      .sort({ day: -1 })
      .limit(3000)
      .toArray(),
    opts.lang ? loadCards(opts.lang) : Promise.resolve(null),
  ])
  return computeInsights(
    readingRows.map((r) => ({ topic: r.topic ?? null, layout: r.layout ?? null, day: dayKey(r.createdAt), cards: r.cards.map((c) => ({ cardId: c.cardId, reversed: c.reversed })) })),
    drawRows.map((d) => ({ cardId: d.cardId, reversed: d.reversed, day: d.day })),
    { month: opts.month, today: dayKey(now), names: cards ? Array.from({ length: 78 }, (_, id) => cards.name(id)) : undefined },
  )
}
