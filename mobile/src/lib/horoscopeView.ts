/**
 * Pure rules of the horoscope screen (tested in horoscopeView.test.ts): the device cache key of
 * a horoscope, and which premium personal text replaces the public one (the website's horoscope
 * pages: src/features/astro/horoscope/personal.client.tsx).
 */
import type { Period } from '@/api/astroTypes';
import type { LifeArea } from '@/api/personalTypes';

import type { Sign } from './astro';
import { localDay } from './daily';

/** Monday of the week of `date` (YYYY-MM-DD, device time): the cache key of the week's text. */
export function weekKey(date = new Date()): string {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return localDay(d);
}

/**
 * Device cache key of a horoscope: language, sign, period and the day, week or year it belongs
 * to. A life-area horoscope is today's (the website has no other period for an area), so its key
 * carries the area and the day instead of a period.
 */
export function horoscopeCacheKey(lang: string, sign: Sign, period: Period, year: number | null, area: LifeArea | null, now = new Date()): string {
  if (area) return `horoscope.${lang}.${sign}.area-${area}.${localDay(now)}`;
  const stamp = period === 'day' || period === 'tomorrow' ? localDay(now) : period === 'week' ? weekKey(now) : period === 'year' && year ? String(year) : '';
  return `horoscope.${lang}.${sign}.${period}.${stamp}`;
}

export type PersonalHoroscopeType = 'daily-horoscope' | 'weekly-horoscope' | 'life-area-horoscope';

/**
 * The personal text of a horoscope view, as on the website: today → the personal daily
 * horoscope, the week → the personal weekly one, a life area → the personal area horoscope.
 * Tomorrow, month and year have none.
 */
export function personalTypeFor(period: Period, area: LifeArea | null): PersonalHoroscopeType | null {
  if (area) return 'life-area-horoscope';
  if (period === 'day') return 'daily-horoscope';
  if (period === 'week') return 'weekly-horoscope';
  return null;
}

/**
 * Whether a stored personal text belongs on the page of `sign` (the website's rule: the daily
 * text when written for that sun sign or without one, the weekly text only for that sun sign;
 * the area text whatever the sign). The app offers it only on the member's own sign.
 */
export function personalFitsSign(type: PersonalHoroscopeType, rowSun: string | null | undefined, sign: Sign): boolean {
  if (type === 'daily-horoscope') return !rowSun || rowSun === sign;
  if (type === 'weekly-horoscope') return rowSun === sign;
  return true;
}
