/**
 * Which daily card Today shows (pure; covered by profile.test.ts):
 * - signed in and the account has drawn today (web or app): that card — the same as on the website;
 * - signed in, not drawn yet: the deterministic card, face down; turning it records it on the
 *   server, and the server's answer (first draw wins) is what stays;
 * - signed out or offline: the device's card (src/lib/daily.ts).
 */
import type { DailyCardState } from '@/api/accountTypes';
import { todaysCard, type DailyCard } from '@/lib/daily';

export type DailySource = 'server' | 'device';

export interface DailyChoice {
  card: DailyCard;
  revealed: boolean;
  source: DailySource;
}

export function chooseDailyCard(input: {
  signedIn: boolean;
  userKey: string;
  today: string;
  /** The device journal's card of today, if revealed here. */
  logged: DailyCard | null;
  /** GET /api/journal/daily-card, when it answered for today. */
  server: DailyCardState | null;
}): DailyChoice {
  const { signedIn, userKey, today, logged, server } = input;
  // The server's day is the Zurich day; only use it when it is the device's day too.
  if (signedIn && server && server.day === today && server.today) {
    return { card: { day: today, cardId: server.today.cardId, reversed: server.today.reversed }, revealed: true, source: 'server' };
  }
  const card = todaysCard(userKey, today, logged);
  return { card, revealed: logged !== null && logged.day === today, source: 'device' };
}

/** Streak to show: the server's when signed in, nothing otherwise (the website shows none to anonymous visitors). */
export function streakOf(server: DailyCardState | null): { current: number; best: number } | null {
  if (!server) return null;
  return { current: server.streak.current, best: server.streak.best };
}
