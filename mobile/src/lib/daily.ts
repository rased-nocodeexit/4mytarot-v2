/**
 * The daily card: one card per person and calendar day, the same every time the app opens
 * that day, online or offline. Keyed by the account id when signed in, else by a random id
 * of this installation. Pure; covered by daily.test.ts.
 */
import { DECK_SIZE } from '@/content/types';

import { REVERSED_CHANCE } from './draw';
import { hashString, seededRandom } from './random';

/** "YYYY-MM-DD" of a date in the device's time zone. */
export function localDay(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface DailyCard {
  day: string;
  cardId: number;
  reversed: boolean;
}

export function dailyCardFor(userKey: string, day: string): DailyCard {
  const random = seededRandom(hashString(`daily:${userKey}:${day}`));
  // A few warm-up rounds spread nearby seeds apart.
  random();
  random();
  const cardId = Math.floor(random() * DECK_SIZE);
  const reversed = random() < REVERSED_CHANCE;
  return { day, cardId, reversed };
}

/**
 * Today's card: the one already revealed today (kept even if the user signs in or out later
 * that day), else the deterministic one for this person.
 */
export function todaysCard(userKey: string, today: string, revealed: DailyCard | null): DailyCard {
  if (revealed && revealed.day === today && revealed.cardId >= 0 && revealed.cardId < DECK_SIZE) return revealed;
  return dailyCardFor(userKey, today);
}
