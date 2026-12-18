/**
 * The Chinese zodiac in the app (pure, tested): the animal of a birth date by the Chinese New
 * Year table of the signs bundle (1930–2031: a date belongs to the year whose start ≤ date ≤ end),
 * and which written year text is shown today (the website shows a year's texts from November of
 * the year before until October: showFrom … showUntil, Zurich dates, inclusive).
 */
import type { ChineseYearText } from '@/api/astroTypes';

export const CHINESE_SIGNS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'] as const;
export type ChineseSign = (typeof CHINESE_SIGNS)[number];
export const isChineseSign = (v: unknown): v is ChineseSign => typeof v === 'string' && (CHINESE_SIGNS as readonly string[]).includes(v);

export const CHINESE_EMOJI: Record<ChineseSign, string> = {
  rat: '🐀',
  ox: '🐂',
  tiger: '🐅',
  rabbit: '🐇',
  dragon: '🐉',
  snake: '🐍',
  horse: '🐎',
  goat: '🐐',
  monkey: '🐒',
  rooster: '🐓',
  dog: '🐕',
  pig: '🐖',
};

export interface ChineseYearRow {
  year: number;
  sign: string;
  element: string;
  yinYang: 'yin' | 'yang';
  /** ISO date of the New Year that starts it. */
  start: string;
  /** ISO date of its last day. */
  end: string;
}

/** The Chinese year a birth date (YYYY-MM-DD) belongs to, or null outside the table. */
export function chineseYearOf(iso: string, years: readonly ChineseYearRow[]): ChineseYearRow | null {
  return years.find((y) => y.start <= iso && iso <= y.end) ?? null;
}

/** Born in January / early February before that year's New Year: the animal of the year before. */
export function bornBeforeNewYear(iso: string, row: ChineseYearRow): boolean {
  return Number(iso.slice(0, 4)) !== row.year;
}

/** The animal of a Gregorian year number (the birth-year quiz: the website ignores the New Year date there). */
export function animalOfYear(year: number): ChineseSign {
  return CHINESE_SIGNS[(((year - 4) % 12) + 12) % 12];
}

/** Today's date in Zurich (YYYY-MM-DD), the website's calendar. */
export function zurichDay(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** The year text shown on `day` (inclusive window), or null. */
export function visibleYearText(texts: readonly ChineseYearText[] | undefined, day: string): ChineseYearText | null {
  return texts?.find((t) => t.showFrom <= day && day <= t.showUntil) ?? null;
}
