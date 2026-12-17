/**
 * Personal insights computed on the device: the same numbers as GET /api/app/v1/insights
 * (the website's journal statistics, src/features/journal/stats.ts and
 * src/features/app/insights.ts), for readings kept on this device and the daily cards drawn
 * here, so signed-out users (and anyone offline) see their month too. Pure.
 */
import { localDay } from './daily';

export type Suit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles';
export const SUITS: readonly Suit[] = ['major', 'wands', 'cups', 'swords', 'pentacles'];

/** Deck order: 0–21 Major Arcana, then 14 each of wands, cups, swords, pentacles. */
export function suitOf(cardId: number): Suit | null {
  if (!Number.isInteger(cardId) || cardId < 0 || cardId > 77) return null;
  if (cardId <= 21) return 'major';
  return SUITS[1 + Math.floor((cardId - 22) / 14)];
}

export interface CardCount {
  cardId: number;
  count: number;
  reversed: number;
}

export interface Streak {
  current: number;
  best: number;
  drawnToday: boolean;
}

/** The shape of the server's insights (the fields the app shows). */
export interface Insights {
  month: string;
  months: string[];
  readings: number;
  dailyCards: number;
  totalCards: number;
  activeDays: number;
  topCards: CardCount[];
  recurringCards: CardCount[];
  suits: Record<Suit, number>;
  majorShare: number;
  reversedShare: number;
  topics: { topic: string; count: number }[];
  layouts: { layout: string; count: number }[];
  streak: Streak;
  allTime: { readings: number; dailyCards: number; totalCards: number; topCards: CardCount[] };
}

export interface InsightReading {
  /** Local day of the reading (YYYY-MM-DD). */
  day: string;
  topic: string | null;
  layout: string | null;
  cards: { cardId: number; reversed: boolean }[];
}

export interface InsightDaily {
  day: string;
  cardId: number;
  reversed: boolean;
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const dayToUtc = (day: string) => Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10)));

export const previousDay = (day: string) => new Date(dayToUtc(day) - 86_400_000).toISOString().slice(0, 10);

export function shiftMonth(month: string, delta: number): string {
  const total = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + delta;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}

export const isMonth = (value: unknown): value is string => typeof value === 'string' && MONTH_RE.test(value);

/** Daily-card streaks from the days a card was drawn. */
export function computeStreak(days: readonly string[], today: string): Streak {
  const set = new Set(days.filter((d) => DAY_RE.test(d) && d <= today));
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of [...set].sort()) {
    run = prev !== null && previousDay(d) === prev ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  const drawnToday = set.has(today);
  let current = 0;
  let cursor = drawnToday ? today : previousDay(today);
  while (set.has(cursor)) {
    current += 1;
    cursor = previousDay(cursor);
  }
  return { current, best, drawnToday };
}

const emptySuits = (): Record<Suit, number> => ({ major: 0, wands: 0, cups: 0, swords: 0, pentacles: 0 });
const share = (part: number, total: number) => (total ? Math.round((part / total) * 1000) / 1000 : 0);

function rank(values: (string | null | undefined)[]): { key: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const v of values) {
    const key = v?.trim();
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

function stats(readings: readonly InsightReading[], daily: readonly InsightDaily[], month?: string) {
  const inPeriod = (day: string) => !month || day.startsWith(`${month}-`);
  const counts = new Map<number, CardCount>();
  const suits = emptySuits();
  let total = 0;
  let reversed = 0;
  const add = (cardId: number, isReversed: boolean) => {
    const suit = suitOf(cardId);
    if (!suit) return;
    const c = counts.get(cardId) ?? { cardId, count: 0, reversed: 0 };
    c.count += 1;
    if (isReversed) c.reversed += 1;
    counts.set(cardId, c);
    suits[suit] += 1;
    total += 1;
    if (isReversed) reversed += 1;
  };
  const rs = readings.filter((r) => inPeriod(r.day));
  const ds = daily.filter((d) => inPeriod(d.day));
  for (const r of rs) for (const c of r.cards) add(c.cardId, c.reversed);
  for (const d of ds) add(d.cardId, d.reversed);
  return {
    readings: rs,
    daily: ds,
    total,
    reversed,
    suits,
    cards: [...counts.values()].sort((a, b) => b.count - a.count || a.cardId - b.cardId),
  };
}

/** Months with data plus the current one, newest first, at most `max`. */
export function insightMonths(days: Iterable<string>, currentMonth: string, max = 24): string[] {
  const set = new Set<string>([currentMonth]);
  for (const d of days) {
    const m = d.slice(0, 7);
    if (MONTH_RE.test(m) && m <= currentMonth) set.add(m);
  }
  return [...set].sort().reverse().slice(0, max);
}

/** Insights of one month (YYYY-MM) from device readings and daily cards. */
export function computeInsights(readings: readonly InsightReading[], daily: readonly InsightDaily[], opts: { month: string; today: string; limit?: number }): Insights {
  const limit = opts.limit ?? 5;
  const month = stats(readings, daily, opts.month);
  const all = stats(readings, daily);
  const days = new Set([...month.readings.map((r) => r.day), ...month.daily.map((d) => d.day)]);
  return {
    month: opts.month,
    months: insightMonths([...readings.map((r) => r.day), ...daily.map((d) => d.day)], opts.today.slice(0, 7)),
    readings: month.readings.length,
    dailyCards: month.daily.length,
    totalCards: month.total,
    activeDays: days.size,
    topCards: month.cards.slice(0, limit),
    recurringCards: month.cards.filter((c) => c.count >= 2),
    suits: month.suits,
    majorShare: share(month.suits.major, month.total),
    reversedShare: share(month.reversed, month.total),
    topics: rank(month.readings.map((r) => r.topic))
      .slice(0, limit)
      .map(({ key, count }) => ({ topic: key, count })),
    layouts: rank(month.readings.map((r) => r.layout))
      .slice(0, limit)
      .map(({ key, count }) => ({ layout: key, count })),
    streak: computeStreak(
      daily.map((d) => d.day),
      opts.today,
    ),
    allTime: { readings: all.readings.length, dailyCards: all.daily.length, totalCards: all.total, topCards: all.cards.slice(0, limit) },
  };
}

/** Journal readings (ISO createdAt) → insight readings keyed by the device's local day. */
export function toInsightReadings(readings: readonly { createdAt: string; topic: string | null; layout: string; cards: { cardId: number; reversed: boolean }[] }[]): InsightReading[] {
  return readings
    .map((r): InsightReading | null => {
      const date = new Date(r.createdAt);
      return Number.isNaN(date.getTime()) ? null : { day: localDay(date), topic: r.topic, layout: r.layout, cards: r.cards };
    })
    .filter((r): r is InsightReading => r !== null);
}

/** Largest value of a list of bars (at least 1, so empty charts draw no bar). */
export const barMax = (values: readonly number[]) => Math.max(1, ...values);
