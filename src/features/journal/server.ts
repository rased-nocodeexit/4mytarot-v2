import 'server-only'
import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import { collection } from '@/db/collections'
import type { DailyCardDraw } from '@/db/schemas/journal'
import { loadCards } from '@/features/cards/server'
import { dayKey, monthKey } from '@/features/personal/period'
import type { Locale } from '@/routes/locales'
import { computeStreak, journalMonths, mirrorStats, topSuit, type MirrorStats, type Streak } from './stats'
import { noteFields, noteUpdate, type NoteInput } from './noteRules'
import type { DailyDrawResult, MirrorCard, MirrorDto, MirrorPeriod, ReadingNoteDto } from './types'

/**
 * Reading journal on the server: notes on saved readings, the daily-card log with its
 * streak and the monthly mirror. Every query is scoped to the signed-in user's id.
 */

export { NOTE_MAX, NoteBody } from './noteRules'

export const DailyDrawBody = z.strictObject({ cardId: z.number().int().min(0).max(77), reversed: z.boolean() })

/** Note, reflection and/or mood of the owner's saved reading; null when it is not theirs (or gone). */
export async function updateReadingNote(userId: ObjectId, id: string, body: NoteInput): Promise<ReadingNoteDto | null> {
  if (!ObjectId.isValid(id)) return null
  const doc = await collection(await getDb(), 'savedReadings').findOneAndUpdate(
    { _id: new ObjectId(id), userId },
    { $set: noteUpdate(body, new Date()) },
    { returnDocument: 'after', projection: { note: 1, reflection: 1, mood: 1, noteUpdatedAt: 1 } },
  )
  return doc ? noteFields(doc) : null
}

const draws = async () => collection(await getDb(), 'dailyCardDraws')

export async function getStreak(userId: ObjectId, now = new Date()): Promise<Streak> {
  const rows = await (
    await draws()
  )
    .find({ userId }, { projection: { day: 1 } })
    .sort({ day: -1 })
    .limit(1500)
    .toArray()
  return computeStreak(
    rows.map((r) => r.day),
    dayKey(now),
  )
}

/** Today's (Zurich) daily card of the user, wherever it was drawn (website or app), or null. */
export async function getTodaysDraw(userId: ObjectId, now = new Date()): Promise<{ day: string; card: { cardId: number; reversed: boolean } | null }> {
  const day = dayKey(now)
  const stored = (await (await draws()).findOne({ userId, day }, { projection: { cardId: 1, reversed: 1 } })) as Pick<DailyCardDraw, 'cardId' | 'reversed'> | null
  return { day, card: stored ? { cardId: stored.cardId, reversed: stored.reversed } : null }
}

/** Logs today's daily card once per Zurich day; a second draw on the same day keeps the first card. */
export async function recordDailyDraw(userId: ObjectId, card: z.infer<typeof DailyDrawBody>, now = new Date()): Promise<DailyDrawResult> {
  const col = await draws()
  const day = dayKey(now)
  let recorded = false
  try {
    const res = await col.updateOne(
      { userId, day },
      { $setOnInsert: { _id: new ObjectId(), userId, day, cardId: card.cardId, reversed: card.reversed, createdAt: now } },
      { upsert: true },
    )
    recorded = res.upsertedCount === 1
  } catch (error) {
    // Two parallel first draws: the unique index lets one win, the other reads it below.
    if ((error as { code?: number }).code !== 11000) throw error
  }
  const stored = (await col.findOne({ userId, day }, { projection: { cardId: 1, reversed: 1 } })) as Pick<DailyCardDraw, 'cardId' | 'reversed'> | null
  return {
    recorded,
    day,
    card: stored ? { cardId: stored.cardId, reversed: stored.reversed } : card,
    streak: await getStreak(userId, now),
  }
}

/** Mirror of one month (premium: any month with data + all time; free: the current month's top card and suit). */
export async function getMirror(userId: ObjectId, locale: Locale, opts: { premium: boolean; month?: string; now?: Date }): Promise<MirrorDto> {
  const now = opts.now ?? new Date()
  const currentMonth = monthKey(now)
  const month = opts.premium && opts.month ? opts.month : currentMonth
  const db = await getDb()
  const [readingRows, drawRows, cards] = await Promise.all([
    collection(db, 'savedReadings')
      .find({ userId }, { projection: { topic: 1, cards: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .limit(2000)
      .toArray(),
    collection(db, 'dailyCardDraws')
      .find({ userId }, { projection: { day: 1, cardId: 1, reversed: 1 } })
      .sort({ day: -1 })
      .limit(3000)
      .toArray(),
    loadCards(locale),
  ])
  const readings = readingRows.map((r) => ({ topic: r.topic, day: dayKey(r.createdAt), cards: r.cards }))
  const daily = drawRows.map((d) => ({ cardId: d.cardId, reversed: d.reversed, day: d.day }))

  const named = (c: { cardId: number; count: number; reversed: number }): MirrorCard => ({ ...c, name: cards.name(c.cardId) })
  const period = (s: MirrorStats): MirrorPeriod => ({ ...s, topCards: s.topCards.map(named) })

  const monthStats = mirrorStats(readings, daily, { month })
  const top = monthStats.topCards[0]
  return {
    month,
    currentMonth,
    premium: opts.premium,
    months: opts.premium ? journalMonths([...readings.map((r) => r.day), ...daily.map((d) => d.day)], currentMonth) : [currentMonth],
    teaser: { totalCards: monthStats.totalCards, topCard: top ? named(top) : null, topSuit: topSuit(monthStats.suits) },
    full: opts.premium ? { month: period(monthStats), allTime: period(mirrorStats(readings, daily)) } : null,
  }
}
