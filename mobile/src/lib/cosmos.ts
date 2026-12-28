/**
 * Pure helpers of the Explore / astro screens (tested in cosmos.test.ts): the full-moon
 * countdown, the yearly-horoscope year range, retrograde periods running now, the moon-sign list
 * and local times (the website shows astronomical times in Europe/Zurich, in Turkish in
 * Europe/Istanbul; the API computes its days in the same zone, see src/features/calendar/zone.ts).
 */
import type { MoonSignsPage } from '@/api/astroTypes';

import { isSign, SIGNS, type Sign } from './astro';

/** Years the moon data covers (the website's range). */
export const MOON_YEAR_MIN = 2024;
export const MOON_YEAR_MAX = 2035;

export type Countdown = { kind: 'today' } | { kind: 'tomorrow' } | { kind: 'days'; count: number };

/** Days from `today` (Zurich day "YYYY-MM-DD") to the full moon's Zurich day. */
export function daysBetween(from: string, to: string): number {
  const a = Date.UTC(Number(from.slice(0, 4)), Number(from.slice(5, 7)) - 1, Number(from.slice(8, 10)));
  const b = Date.UTC(Number(to.slice(0, 4)), Number(to.slice(5, 7)) - 1, Number(to.slice(8, 10)));
  return Math.round((b - a) / 86_400_000);
}

/**
 * The countdown to the next full moon: the first full moon whose day is today or later.
 * `today` may be newer than the server's (a copy kept on the device), so days are recounted.
 */
export function nextFullMoon<T extends { date: string }>(list: readonly T[], today: string): { moon: T; countdown: Countdown } | null {
  const moon = list.find((m) => daysBetween(today, m.date) >= 0);
  if (!moon) return null;
  const days = daysBetween(today, moon.date);
  return { moon, countdown: days === 0 ? { kind: 'today' } : days === 1 ? { kind: 'tomorrow' } : { kind: 'days', count: days } };
}

/**
 * Years offered by the yearly-horoscope picker: last year, this year and next year (the next
 * year's texts go online in late autumn).
 */
export function horoscopeYears(current: number): number[] {
  return [current - 1, current, current + 1];
}

/** Retrograde periods running at `now` (start station ≤ now < direct station). */
export function retrogradesNow<T extends { start: { time: string }; end: { time: string } }>(list: readonly T[], now: Date = new Date()): T[] {
  const t = now.getTime();
  return list.filter((r) => new Date(r.start.time).getTime() <= t && t < new Date(r.end.time).getTime());
}

export interface MoonSignItem {
  key: Sign;
  name: string;
  symbol: string;
  element: { key: string; name: string };
  emotional: string;
  keywords: string[];
  mine: boolean;
}

/** The moon-sign profiles in zodiac order, the user's own marked (and listed first when known). */
export function moonSignList(page: Pick<MoonSignsPage, 'signs'> | null | undefined, mine: Sign | null): MoonSignItem[] {
  if (!page) return [];
  const bySign = new Map(page.signs.filter((s) => isSign(s.key)).map((s) => [s.key, s]));
  const ordered = SIGNS.flatMap((key) => {
    const s = bySign.get(key);
    return s ? [{ ...s, key, mine: key === mine }] : [];
  });
  const own = ordered.filter((s) => s.mine);
  return [...own, ...ordered.filter((s) => !s.mine)];
}

/** The zone the moon API computes its days and labels in. */
export const zoneOf = (lang: string) => (lang === 'tr' ? 'Europe/Istanbul' : 'Europe/Zurich');

/** Time of an instant ("14:05"), as the website prints it. */
export const zoneTime = (iso: string, lang: string) =>
  new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', timeZone: zoneOf(lang) }).format(new Date(iso));

/** Date of an instant in that zone ("24. Dezember 2026" or short). */
export const zoneDate = (iso: string, lang: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Intl.DateTimeFormat(lang, { ...opts, timeZone: zoneOf(lang) }).format(new Date(iso));

/** A Zurich day "YYYY-MM-DD" formatted (no zone shift). */
export const dayDate = (day: string, lang: string, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  new Intl.DateTimeFormat(lang, { ...opts, timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));

/** Today's day in the language's zone ("YYYY-MM-DD"). */
export const zoneToday = (lang: string, now: Date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: zoneOf(lang), year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
