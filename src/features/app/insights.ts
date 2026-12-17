/**
 * Personal insights of GET /api/app/v1/insights: what a member's own readings and daily cards
 * say about one month. The counting is the reading journal's (src/features/journal/stats.ts
 * mirrorStats, computeStreak); this adds the share of Major Arcana, the cards that came up more
 * than once, the spreads used and the active days. Pure: the caller passes the rows.
 */
import { computeStreak, journalMonths, mirrorStats, type CardCount, type JournalCard, type JournalReading, type Streak, type Suit } from '@/features/journal/stats'

export interface InsightReading extends JournalReading {
  layout: string | null
}

export interface InsightCard extends CardCount {
  /** Card name in the requested language (only with ?lang=). */
  name?: string
}

export interface AppInsights {
  month: string
  /** Months with data plus the current one, newest first (at most 24). */
  months: string[]
  readings: number
  dailyCards: number
  /** Cards from readings and daily cards together. */
  totalCards: number
  /** Distinct days with a saved reading or a daily card. */
  activeDays: number
  /** The five most frequent cards (ties by card id). */
  topCards: InsightCard[]
  /** Every card drawn at least twice this month, most frequent first. */
  recurringCards: InsightCard[]
  suits: Record<Suit, number>
  /** Shares 0–1 of all cards (0 without cards). */
  majorShare: number
  reversedShare: number
  /** Topics of the saved readings (as stored with the reading), most used first. */
  topics: { topic: string; count: number }[]
  /** Spreads (layout ids of content/<lang>.spreads) of the saved readings, most used first. */
  layouts: { layout: string; count: number }[]
  /** Daily-card streak today (all time, not limited to the month). */
  streak: Streak
  allTime: { readings: number; dailyCards: number; totalCards: number; topCards: InsightCard[] }
}

const share = (part: number, total: number) => (total ? Math.round((part / total) * 1000) / 1000 : 0)

function rank<T extends string>(values: (T | null | undefined)[]): { key: T; count: number }[] {
  const counts = new Map<T, number>()
  for (const v of values) if (v) counts.set(v, (counts.get(v) ?? 0) + 1)
  return [...counts].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
}

export function computeInsights(
  readings: readonly InsightReading[],
  daily: readonly JournalCard[],
  opts: { month: string; today: string; names?: readonly string[]; limit?: number },
): AppInsights {
  const limit = opts.limit ?? 5
  const named = (c: CardCount): InsightCard => (opts.names ? { ...c, name: opts.names[c.cardId] ?? '' } : { ...c })
  const inMonth = (day: string) => day.startsWith(`${opts.month}-`)
  // Every card's count (78 at most), then cut: the top list and the recurring ones come from it.
  const month = mirrorStats(readings, daily, { month: opts.month, limit: 78 })
  const all = mirrorStats(readings, daily, { limit })
  const monthReadings = readings.filter((r) => inMonth(r.day))
  const days = new Set([...monthReadings.map((r) => r.day), ...daily.filter((d) => inMonth(d.day)).map((d) => d.day)])
  return {
    month: opts.month,
    months: journalMonths([...readings.map((r) => r.day), ...daily.map((d) => d.day)], opts.today.slice(0, 7)),
    readings: month.readings,
    dailyCards: month.dailyCards,
    totalCards: month.totalCards,
    activeDays: days.size,
    topCards: month.topCards.slice(0, limit).map(named),
    recurringCards: month.topCards.filter((c) => c.count >= 2).map(named),
    suits: month.suits,
    majorShare: share(month.suits.major, month.totalCards),
    reversedShare: Math.round(month.reversedShare * 1000) / 1000,
    topics: month.topics.slice(0, limit),
    layouts: rank(monthReadings.map((r) => r.layout?.trim()))
      .slice(0, limit)
      .map(({ key, count }) => ({ layout: key, count })),
    streak: computeStreak(
      daily.map((d) => d.day),
      opts.today,
    ),
    allTime: { readings: all.readings, dailyCards: all.dailyCards, totalCards: all.totalCards, topCards: all.topCards.map(named) },
  }
}
