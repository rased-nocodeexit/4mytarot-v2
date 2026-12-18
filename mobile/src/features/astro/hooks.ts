import { useMemo } from 'react';

import { api } from '@/api';
import type { Horoscope, MoonMonth, Period, SignsBundle } from '@/api/astroTypes';
import type { MoonYear, SignEssay } from '@/api/cosmosTypes';
import { localDay } from '@/lib/daily';
import { moonAt, type Phase, type Sign } from '@/lib/astro';
import { useRemote } from '@/lib/remote';
import { useSettings } from '@/state/settings';

import { yearlyHoroscope } from './publicApi';

const HOUR = 60 * 60_000;

/** One horoscope (kept on the device for offline reading; day texts refresh after 30 min). */
export function useHoroscope(sign: Sign | null, period: Period, year: number | null = null) {
  const { lang } = useSettings();
  const stamp = period === 'day' || period === 'tomorrow' ? localDay() : period === 'week' ? weekKey() : period === 'year' && year ? String(year) : '';
  const key = sign ? `horoscope.${lang}.${sign}.${period}.${stamp}` : null;
  return useRemote<Horoscope>(
    key,
    () => (period === 'year' && year ? yearlyHoroscope(lang, sign!, year) : api.horoscope(lang, sign!, period)),
    period === 'year' || period === 'month' ? 6 * HOUR : 30 * 60_000,
  );
}

/** The moon year: next full moons, eclipses, retrogrades (kept a day; the outlook moves daily). */
export function useMoonYear(year: number) {
  const { lang } = useSettings();
  return useRemote<MoonYear>(`moonYear.${lang}.${year}`, () => api.moonYear(lang, year), 6 * HOUR);
}

/** The long essay of a sign (western or Chinese animal), kept a week for offline reading. */
export function useSignEssay(sign: string | null) {
  const { lang } = useSettings();
  return useRemote<SignEssay>(sign ? `signEssay.${lang}.${sign}` : null, () => api.signEssay(lang, sign!), 7 * 24 * HOUR);
}

/** The sign profiles of the language (kept a week on the device). */
export function useSigns() {
  const { lang } = useSettings();
  return useRemote<SignsBundle>(`signs.${lang}`, () => api.signs(lang), 7 * 24 * HOUR);
}

/** One month of the moon calendar (kept on the device; past and future months do not change). */
export function useMoonMonth(year: number, month: number) {
  const { lang } = useSettings();
  return useRemote<MoonMonth>(`moon.${lang}.${year}-${month}`, () => api.moon(lang, year, month), 7 * 24 * HOUR);
}

export interface TodayMoon {
  phase: Phase;
  phaseName: string | null;
  sign: Sign;
  signName: string | null;
  illumination: number;
  elongation: number;
  /** True when computed on the device (no calendar data). */
  approximate: boolean;
}

/** Today's Moon: the calendar's day when available (also from the stored copy), else computed offline. */
export function useTodayMoon(): TodayMoon {
  const now = new Date();
  const month = useMoonMonth(now.getFullYear(), now.getMonth() + 1);
  const today = localDay(now);
  return useMemo(() => {
    const day = month.data?.days.find((d) => d.date === today);
    if (day)
      return {
        phase: day.phase,
        phaseName: day.phaseName,
        sign: day.sign,
        signName: day.signName,
        illumination: day.illumination,
        elongation: day.elongation,
        approximate: false,
      };
    const m = moonAt(new Date());
    return { phase: m.phase, phaseName: null, sign: m.sign, signName: null, illumination: m.illumination, elongation: m.elongation, approximate: true };
  }, [month.data, today]);
}

/** Monday of this week (YYYY-MM-DD): the cache key of the week's text. */
function weekKey(date = new Date()): string {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return localDay(d);
}
