import { api } from '@/api';
import type { AnnualReadingRow, DailyHoroscopeRow, MonthlyOutlookRow, MorningImpulseRow, PersonalRow, PersonalType, SummaryData, WeeklyEnergyRow } from '@/api/personalTypes';
import type { Lang } from '@/content/types';

import { dominantSuit, topCards } from './hub';

const read = async <T extends PersonalRow>(type: PersonalType, lang: Lang): Promise<T | null> => {
  try {
    return ((await api.personal(type, { lang, generate: false })).content as T | null) ?? null;
  } catch {
    return null;
  }
};

/**
 * The input of the personal synthesis, gathered like the website's PersonalSummaryCard: signs,
 * the stored astro analysis, the most frequent cards of the saved readings, and the stored
 * morning, daily, weekly, monthly (and, for yearly members, annual) texts. Nothing is
 * generated on the way (all reads use generate=0).
 */
export async function gatherSummaryData(opts: {
  lang: Lang;
  signs: { sun: string | null; moon: string | null; rising: string | null };
  readings: readonly { cards: readonly { cardId: number }[] }[];
  cardName: (id: number) => string;
  yearly: boolean;
}): Promise<SummaryData> {
  const { lang, signs } = opts;
  const [morning, daily, weekly, monthly, annual, analysis] = await Promise.all([
    read<MorningImpulseRow>('morning-impulse', lang),
    read<DailyHoroscopeRow>('daily-horoscope', lang),
    read<WeeklyEnergyRow>('weekly-energy', lang),
    read<MonthlyOutlookRow>('monthly-outlook', lang),
    opts.yearly ? read<AnnualReadingRow>('annual-reading', lang) : Promise.resolve(null),
    signs.sun && signs.moon
      ? api
          .astroChart({ sun: signs.sun, moon: signs.moon, rising: signs.rising, lang })
          .then((r) => r.analysis)
          .catch(() => null)
      : Promise.resolve(null),
  ]);
  return buildSummaryData({
    signs,
    readings: opts.readings,
    cardName: opts.cardName,
    personalityAnalysis: analysis?.personalityAnalysis ?? null,
    strengths: analysis?.strengths?.map((s) => s.title) ?? [],
    morningMessage: morning?.message ?? null,
    dailyTheme: daily?.theme ?? null,
    weeklyOverview: weekly?.overview ?? null,
    monthlyOverview: monthly?.overview ?? null,
    annualTheme: annual?.overallTheme ?? null,
  });
}

/** Pure part (tested): limits as the website's summaryInputSchema. */
export function buildSummaryData(input: {
  signs: { sun: string | null; moon: string | null };
  readings: readonly { cards: readonly { cardId: number }[] }[];
  cardName: (id: number) => string;
  personalityAnalysis: string | null;
  strengths: string[];
  morningMessage: string | null;
  dailyTheme: string | null;
  weeklyOverview: string | null;
  monthlyOverview: string | null;
  annualTheme: string | null;
}): SummaryData {
  const cut = (s: string | null, max: number) => (s ? s.slice(0, max) : null);
  return {
    sunSign: input.signs.sun,
    moonSign: input.signs.moon,
    personalityAnalysis: cut(input.personalityAnalysis, 20000),
    strengths: input.strengths.slice(0, 20).map((s) => s.slice(0, 300)),
    recentCards: topCards(input.readings, 3).map((c) => ({ cardId: c.cardId, name: input.cardName(c.cardId).slice(0, 120), count: c.count })),
    dominantSuit: dominantSuit(input.readings),
    morningMessage: cut(input.morningMessage, 5000),
    weeklyOverview: cut(input.weeklyOverview, 5000),
    monthlyOverview: cut(input.monthlyOverview, 5000),
    dailyTheme: cut(input.dailyTheme, 5000),
    annualTheme: cut(input.annualTheme, 5000),
    totalReadings: input.readings.length,
  };
}

/** The website only offers the synthesis when there is something to synthesise. */
export const hasSummaryInput = (d: Pick<SummaryData, 'totalReadings' | 'sunSign' | 'morningMessage'>) => d.totalReadings > 0 || d.sunSign !== null || d.morningMessage !== null;
