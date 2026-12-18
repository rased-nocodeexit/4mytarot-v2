/**
 * The astro profile's logic, ported from the website (src/features/astro/profile/panels.tsx and
 * src/core/data/astroSynergy.ts): element balance (Sun 50, Moon 35, Ascendant 15, normalised to
 * 100 %), the sun–moon dynamic per element pair and its harmony index. Pure; tested.
 */
import { isSign, moonAt, signElement, sunSign, type Element, type Sign } from '@/lib/astro';
import { shareMessage, type SharePayload } from '@/features/share/share';

export const ELEMENTS: readonly Element[] = ['fire', 'earth', 'air', 'water'];

export type Dynamic = 'harmonious' | 'creative_tension' | 'complementary' | 'challenging';

const SYNERGY: Record<`${Element}-${Element}`, Dynamic> = {
  'fire-fire': 'harmonious',
  'fire-earth': 'creative_tension',
  'fire-air': 'harmonious',
  'fire-water': 'challenging',
  'earth-fire': 'creative_tension',
  'earth-earth': 'harmonious',
  'earth-air': 'challenging',
  'earth-water': 'complementary',
  'air-fire': 'harmonious',
  'air-earth': 'challenging',
  'air-air': 'harmonious',
  'air-water': 'complementary',
  'water-fire': 'challenging',
  'water-earth': 'complementary',
  'water-air': 'complementary',
  'water-water': 'harmonious',
};

/** The website's harmony index per dynamic and the label key it shows. */
export const DYNAMIC_SCORE: Record<Dynamic, { score: number; label: 'scoreExcellent' | 'scoreGood' | 'scoreModerate' | 'scoreChallenging' }> = {
  harmonious: { score: 95, label: 'scoreExcellent' },
  complementary: { score: 80, label: 'scoreGood' },
  creative_tension: { score: 65, label: 'scoreModerate' },
  challenging: { score: 50, label: 'scoreChallenging' },
};

export function sunMoonDynamic(sun: Sign, moon: Sign): Dynamic {
  return SYNERGY[`${signElement(sun)}-${signElement(moon)}`];
}

/** Weighted element share, whole percent (the website's rounding: the sum may be 99–101). */
export function elementDistribution(sun: Sign | null, moon: Sign | null, rising?: Sign | null): Record<Element, number> {
  const out: Record<Element, number> = { fire: 0, earth: 0, air: 0, water: 0 };
  if (sun) out[signElement(sun)] += 50;
  if (moon) out[signElement(moon)] += 35;
  if (rising) out[signElement(rising)] += 15;
  const total = out.fire + out.earth + out.air + out.water;
  if (total > 0) for (const e of ELEMENTS) out[e] = Math.round((out[e] / total) * 100);
  return out;
}

/** Elements by share, largest first (stable in the fire, earth, air, water order). */
export function sortedElements(distribution: Record<Element, number>): [Element, number][] {
  return ELEMENTS.map((e) => [e, distribution[e]] as [Element, number]).sort((a, b) => b[1] - a[1]);
}

export interface ProfileSigns {
  sun: Sign | null;
  moon: Sign | null;
  rising: Sign | null;
  source: 'account' | 'device';
  /** Moon from a date without a birth time (noon): approximate. */
  moonApprox: boolean;
}

/**
 * Signs of the profile: the account's effective signs when signed in (overrides, else
 * calculated by the website); otherwise calculated on the device from the birth data (moon at
 * the birth time, else at noon local time).
 */
export function profileSigns(
  account: { sun?: string | null; moon?: string | null; rising?: string | null } | null,
  birth: { date: string | null; time: string | null },
): ProfileSigns {
  if (account && (account.sun || account.moon)) {
    return {
      sun: isSign(account.sun) ? account.sun : null,
      moon: isSign(account.moon) ? account.moon : null,
      rising: isSign(account.rising) ? account.rising : null,
      source: 'account',
      moonApprox: false,
    };
  }
  const sun = sunSign(birth.date);
  let moon: Sign | null = null;
  if (birth.date && /^\d{4}-\d{2}-\d{2}$/.test(birth.date)) {
    const [y, m, d] = birth.date.split('-').map(Number);
    const [hh, mm] = (birth.time && /^\d{2}:\d{2}$/.test(birth.time) ? birth.time : '12:00').split(':').map(Number);
    moon = moonAt(new Date(y, m - 1, d, hh, mm)).sign;
  }
  return { sun, moon, rising: null, source: 'device', moonApprox: !birth.time };
}

/** The share of an astro profile: a line with the signs and the website's astro profile page. */
export function astroSharePayload(opts: { title: string; line: string; rising?: string | null; url: string }): SharePayload {
  const line = opts.rising ? `${opts.line}, ${opts.rising}` : opts.line;
  return { title: opts.title, message: shareMessage(`${opts.title}: ${line}`, opts.url), url: opts.url };
}
