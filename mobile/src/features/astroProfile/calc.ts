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

export type SignOrigin = 'birth' | 'chosen';

export interface ProfileSigns {
  sun: Sign | null;
  moon: Sign | null;
  rising: Sign | null;
  source: 'account' | 'device';
  /** Moon from a date without a birth time (noon): approximate. */
  moonApprox: boolean;
  /** Where each sign comes from: calculated from the birth data, or chosen by hand (null: no sign). */
  origin: Record<'sun' | 'moon' | 'rising', SignOrigin | null>;
}

type SignTriple = { sun?: string | null; moon?: string | null; rising?: string | null };

/** The sun and moon sign the device calculates from a birth date (moon at the birth time, else at noon local time). */
export function calculatedSigns(birth: { date: string | null; time: string | null }): { sun: Sign | null; moon: Sign | null } {
  const sun = sunSign(birth.date);
  let moon: Sign | null = null;
  if (birth.date && /^\d{4}-\d{2}-\d{2}$/.test(birth.date)) {
    const [y, m, d] = birth.date.split('-').map(Number);
    const [hh, mm] = (birth.time && /^\d{2}:\d{2}$/.test(birth.time) ? birth.time : '12:00').split(':').map(Number);
    moon = moonAt(new Date(y, m - 1, d, hh, mm)).sign;
  }
  return { sun, moon };
}

/**
 * Where a shown sign comes from: chosen by hand when it is the chosen one and the birth data do
 * not give the same sign (the website's automatic mode stores the calculated signs as overrides
 * too, so an override equal to the calculation counts as calculated).
 */
export function signOrigin(shown: Sign | null, chosen: Sign | null, calculated: Sign | null): SignOrigin | null {
  if (!shown) return null;
  return chosen && chosen === shown && chosen !== calculated ? 'chosen' : 'birth';
}

/**
 * Signs of the profile: the account's effective signs when signed in (overrides, else
 * calculated by the website); otherwise the signs chosen on the device, else calculated on the
 * device from the birth data. `chosen` are the signs picked by hand (the account's overrides
 * signed in, the device's signed out). The rising sign is only ever stored (ascendant
 * calculation or a choice): it counts as calculated when the birth data are complete.
 */
export function profileSigns(
  account: SignTriple | null,
  birth: { date: string | null; time: string | null; place?: string | null },
  chosen: SignTriple | null = null,
): ProfileSigns {
  const pick = (v: unknown) => (isSign(v) ? v : null);
  const mine = { sun: pick(chosen?.sun), moon: pick(chosen?.moon), rising: pick(chosen?.rising) };
  const calc = calculatedSigns(birth);
  const risingCalculated = birth.date && birth.time && birth.place ? mine.rising : null;
  const fromAccount = !!account && !!(account.sun || account.moon);
  const sun = fromAccount ? pick(account!.sun) : (mine.sun ?? calc.sun);
  const moon = fromAccount ? pick(account!.moon) : (mine.moon ?? calc.moon);
  const rising = fromAccount ? pick(account!.rising) : mine.rising;
  return {
    sun,
    moon,
    rising,
    source: fromAccount ? 'account' : 'device',
    moonApprox: !fromAccount && !mine.moon && !!moon && !birth.time,
    origin: {
      sun: signOrigin(sun, mine.sun, calc.sun),
      moon: signOrigin(moon, mine.moon, calc.moon),
      rising: signOrigin(rising, mine.rising, risingCalculated),
    },
  };
}

/** The share of an astro profile: a line with the signs and the website's astro profile page. */
export function astroSharePayload(opts: { title: string; line: string; rising?: string | null; url: string }): SharePayload {
  const line = opts.rising ? `${opts.line}, ${opts.rising}` : opts.line;
  return { title: opts.title, message: shareMessage(`${opts.title}: ${line}`, opts.url), url: opts.url };
}
