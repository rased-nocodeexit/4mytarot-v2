/**
 * Pure logic of the reading journal: daily-card streaks and the monthly "mirror" (most
 * frequent cards, suits, reversed share, topics). Days are Zurich day keys (YYYY-MM-DD,
 * features/personal/period.ts dayKey); months are YYYY-MM. No I/O, the caller passes data.
 */

export type Suit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'
export const SUITS: readonly Suit[] = ['major', 'wands', 'cups', 'swords', 'pentacles']

/** v1 deck order: 0–21 Major Arcana, then 14 cards each of wands, cups, swords, pentacles. */
export function suitOf(cardId: number): Suit | null {
  if (!Number.isInteger(cardId) || cardId < 0 || cardId > 77) return null
  if (cardId <= 21) return 'major'
  return SUITS[1 + Math.floor((cardId - 22) / 14)]
}

export const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

const dayToUtc = (day: string) => Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10)))
const DAY_MS = 86_400_000

/** The day before `day` (YYYY-MM-DD). */
export function previousDay(day: string): string {
  return new Date(dayToUtc(day) - DAY_MS).toISOString().slice(0, 10)
}

/** The month before `month` (YYYY-MM). */
export function previousMonth(month: string): string {
  const y = Number(month.slice(0, 4))
  const m = Number(month.slice(5, 7))
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`
}

export interface Streak {
  /** Consecutive days up to today, or up to yesterday while today's card is still open. */
  current: number
  /** Longest run of consecutive days ever. */
  best: number
  drawnToday: boolean
}

/** Streaks from the days on which a daily card was drawn (any order, duplicates ignored). */
export function computeStreak(days: readonly string[], today: string): Streak {
  const set = new Set(days.filter((d) => DAY_RE.test(d) && d <= today))
  const sorted = [...set].sort()
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const d of sorted) {
    run = prev !== null && previousDay(d) === prev ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  const drawnToday = set.has(today)
  let current = 0
  let cursor = drawnToday ? today : previousDay(today)
  while (set.has(cursor)) {
    current += 1
    cursor = previousDay(cursor)
  }
  return { current, best, drawnToday }
}

/** One drawn card of the journal: from a saved reading or a daily card. */
export interface JournalCard {
  cardId: number
  reversed: boolean
  /** Zurich day of the draw (YYYY-MM-DD). */
  day: string
}

export interface JournalReading {
  topic: string | null
  day: string
  cards: { cardId: number; reversed: boolean }[]
}

export interface CardCount {
  cardId: number
  count: number
  reversed: number
}

export interface MirrorStats {
  readings: number
  dailyCards: number
  totalCards: number
  topCards: CardCount[]
  suits: Record<Suit, number>
  /** Share of reversed cards, 0–1 (0 when there are no cards). */
  reversedShare: number
  topics: { topic: string; count: number }[]
}

const emptySuits = (): Record<Suit, number> => ({ major: 0, wands: 0, cups: 0, swords: 0, pentacles: 0 })

/**
 * Statistics over saved readings and daily cards, optionally limited to one month.
 * Ties are ordered by card id / topic name so the result is stable.
 */
export function mirrorStats(readings: readonly JournalReading[], daily: readonly JournalCard[], opts: { month?: string; limit?: number } = {}): MirrorStats {
  const inPeriod = (day: string) => !opts.month || day.startsWith(`${opts.month}-`)
  const counts = new Map<number, CardCount>()
  const suits = emptySuits()
  const topics = new Map<string, number>()
  let total = 0
  let reversed = 0
  const add = (cardId: number, isReversed: boolean) => {
    const suit = suitOf(cardId)
    if (!suit) return
    const c = counts.get(cardId) ?? { cardId, count: 0, reversed: 0 }
    c.count += 1
    if (isReversed) c.reversed += 1
    counts.set(cardId, c)
    suits[suit] += 1
    total += 1
    if (isReversed) reversed += 1
  }
  let readingCount = 0
  for (const r of readings) {
    if (!inPeriod(r.day)) continue
    readingCount += 1
    for (const c of r.cards) add(c.cardId, c.reversed)
    const topic = r.topic?.trim()
    if (topic) topics.set(topic, (topics.get(topic) ?? 0) + 1)
  }
  let dailyCount = 0
  for (const d of daily) {
    if (!inPeriod(d.day)) continue
    dailyCount += 1
    add(d.cardId, d.reversed)
  }
  return {
    readings: readingCount,
    dailyCards: dailyCount,
    totalCards: total,
    topCards: [...counts.values()].sort((a, b) => b.count - a.count || a.cardId - b.cardId).slice(0, opts.limit ?? 5),
    suits,
    reversedShare: total ? reversed / total : 0,
    topics: [...topics]
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic))
      .slice(0, opts.limit ?? 5),
  }
}

/** The most frequent suit (first in deck order on a tie), null without cards. */
export function topSuit(suits: Record<Suit, number>): { suit: Suit; count: number } | null {
  let best: { suit: Suit; count: number } | null = null
  for (const suit of SUITS) if (suits[suit] > 0 && (!best || suits[suit] > best.count)) best = { suit, count: suits[suit] }
  return best
}

/** Months with journal data plus the current one, newest first, at most `max`. */
export function journalMonths(days: Iterable<string>, currentMonth: string, max = 24): string[] {
  const set = new Set<string>([currentMonth])
  for (const d of days) {
    const m = d.slice(0, 7)
    if (MONTH_RE.test(m) && m <= currentMonth) set.add(m)
  }
  return [...set].sort().reverse().slice(0, max)
}
