/** Browser shapes of the reading journal API (shared by the route handlers and the client islands). */
import type { ReadingMood } from '@/db/schemas/readings'
import type { Streak, Suit } from './stats'

export type { Streak, Suit }

export interface ReadingNoteDto {
  note: string | null
  reflection: string | null
  /** Set in the app's journal; the website keeps it unchanged. */
  mood: ReadingMood | null
  noteUpdatedAt: string | null
}

/** POST /api/journal/daily-card → today's journal entry (the first draw of the day is kept). */
export interface DailyDrawResult {
  /** False when today's card was already recorded (the stored one is returned). */
  recorded: boolean
  day: string
  card: { cardId: number; reversed: boolean }
  streak: Streak
}

export interface MirrorCard {
  cardId: number
  name: string
  count: number
  reversed: number
}

export interface MirrorPeriod {
  readings: number
  dailyCards: number
  totalCards: number
  topCards: MirrorCard[]
  suits: Record<Suit, number>
  reversedShare: number
  topics: { topic: string; count: number }[]
}

/** GET /api/journal/mirror?month=YYYY-MM&lang= → the mirror of a month. */
export interface MirrorDto {
  month: string
  currentMonth: string
  premium: boolean
  /** Months that can be opened (premium: every month with data; free: the current one). */
  months: string[]
  /** Free part: the month's most frequent card and suit. */
  teaser: { totalCards: number; topCard: MirrorCard | null; topSuit: { suit: Suit; count: number } | null }
  /** Premium only: the full month and all-time statistics. */
  full: { month: MirrorPeriod; allTime: MirrorPeriod } | null
}
