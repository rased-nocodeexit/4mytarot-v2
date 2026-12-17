/**
 * The tarot journal: readings saved on the device (signed out) or in the account (signed in),
 * each with a note and a mood, plus the daily cards. Pure helpers; storage is in
 * src/state/journal.tsx, account sync in journalSync.ts.
 */
import type { DrawnCardBody, PersonalInterpretationDto } from '@/api/types';

export const MOODS = ['calm', 'hopeful', 'curious', 'unsure', 'heavy'] as const;
export type Mood = (typeof MOODS)[number];
export const isMood = (value: unknown): value is Mood => typeof value === 'string' && (MOODS as readonly string[]).includes(value);

export const NOTE_MAX = 2000;

export interface JournalReading {
  /** "local:<id>" for readings on the device, the server id for account readings. */
  id: string;
  source: 'local' | 'account';
  createdAt: string;
  /** Spread id (the website's layout id). */
  layout: string;
  topic: string;
  /** The website's subtopic id or label (readings from the reading flow), else absent. */
  subtopic?: string | null;
  question: string | null;
  cards: DrawnCardBody[];
  /** The reading's sun and moon sign (reading flow), else absent. */
  sunSign?: string | null;
  moonSign?: string | null;
  note: string | null;
  /** "How did it turn out?": written later, the same field as on the website. */
  reflection?: string | null;
  mood: Mood | null;
  interpretation: PersonalInterpretationDto | null;
  /** Id of that interpretation on the server (device readings): sent when the reading is uploaded. */
  interpretationId?: string | null;
}

export interface RecurringCard {
  cardId: number;
  count: number;
  reversed: number;
}

/**
 * Cards that appeared more than once across readings and daily cards, most frequent first
 * (ties: the lower card id first, so the list is stable).
 */
export function recurringCards(
  readings: readonly Pick<JournalReading, 'cards'>[],
  dailyCards: readonly { cardId: number; reversed: boolean }[] = [],
  limit = 6,
): RecurringCard[] {
  const counts = new Map<number, RecurringCard>();
  const add = (cardId: number, reversed: boolean) => {
    const entry = counts.get(cardId) ?? { cardId, count: 0, reversed: 0 };
    entry.count += 1;
    if (reversed) entry.reversed += 1;
    counts.set(cardId, entry);
  };
  for (const reading of readings) for (const card of reading.cards) add(card.cardId, card.reversed);
  for (const card of dailyCards) add(card.cardId, card.reversed);
  return [...counts.values()]
    .filter((c) => c.count > 1)
    .sort((a, b) => b.count - a.count || a.cardId - b.cardId)
    .slice(0, limit);
}

/** Newest first. */
export function sortReadings<T extends Pick<JournalReading, 'createdAt'>>(readings: readonly T[]): T[] {
  return [...readings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Note text as stored: trimmed, capped, empty → null. */
export function cleanNote(value: string | null | undefined): string | null {
  const text = (value ?? '').replace(/\r\n/g, '\n').trim().slice(0, NOTE_MAX);
  return text || null;
}
