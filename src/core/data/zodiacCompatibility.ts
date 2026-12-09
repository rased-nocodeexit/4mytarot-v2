/**
 * Western sun-sign compatibility: the ONE rule set behind the comparison tool
 * (/de/sternzeichen-vergleich/), the 12 × 12 table below it, the ranked partner list on the
 * sign pages and the Moon / East-West layers. Symmetric: (a, b) and (b, a) give the same scores.
 *
 * Each of the four areas (love, communication, trust, values) starts from
 *   1. the element pair (ELEMENT_COMPATIBILITY): same element (trine / same sign) and the
 *      complementary pairs fire–air and earth–water (sextile / opposition) score highest;
 *      fire–earth, fire–water, earth–air and air–water (square, quincunx, semi-sextile) lower;
 *   2. the modality pair (QUALITY_MODIFIERS): two fixed signs −10, two cardinal signs −5,
 *      a mutable sign with a cardinal or fixed one +5;
 *   3. the aspect (ASPECT_MODIFIERS): a square (signs three apart) −5;
 *   4. classic pairs (SIGN_PAIR_MODIFIERS): the six oppositions (more attraction, more friction)
 *      and the traditional trine / sextile matches, per area;
 *   5. a small fixed variance per pair and area (−7 … +7, hashed from the sorted pair).
 * Each area is clamped to 30–100; overall is their rounded mean. The table's rating bands
 * (src/features/astro/compat/matrix.ts) are cut from overall.
 */
import { ZODIAC_SIGNS, getZodiacSign, type ZodiacElement } from './zodiacSigns';

export interface CompatibilityScore {
  overall: number;
  love: number;
  communication: number;
  trust: number;
  values: number;
}

export interface CompatibilityDetail {
  scores: CompatibilityScore;
  dynamics: 'harmonious' | 'creative_tension' | 'challenging' | 'transformative';
}

// Element-based compatibility matrix
const ELEMENT_COMPATIBILITY: Record<ZodiacElement, Record<ZodiacElement, { base: number; dynamics: CompatibilityDetail['dynamics'] }>> = {
  fire: {
    fire: { base: 85, dynamics: 'harmonious' },
    earth: { base: 55, dynamics: 'challenging' },
    air: { base: 80, dynamics: 'harmonious' },
    water: { base: 50, dynamics: 'transformative' },
  },
  earth: {
    fire: { base: 55, dynamics: 'challenging' },
    earth: { base: 90, dynamics: 'harmonious' },
    air: { base: 60, dynamics: 'creative_tension' },
    water: { base: 85, dynamics: 'harmonious' },
  },
  air: {
    fire: { base: 80, dynamics: 'harmonious' },
    earth: { base: 60, dynamics: 'creative_tension' },
    air: { base: 85, dynamics: 'harmonious' },
    water: { base: 65, dynamics: 'transformative' },
  },
  water: {
    fire: { base: 50, dynamics: 'transformative' },
    earth: { base: 85, dynamics: 'harmonious' },
    air: { base: 65, dynamics: 'transformative' },
    water: { base: 90, dynamics: 'harmonious' },
  },
};

// Sign-specific modifiers based on quality combinations
const QUALITY_MODIFIERS: Record<string, number> = {
  'cardinal-cardinal': -5, // Power struggles
  'cardinal-fixed': 0,
  'cardinal-mutable': 5,
  'fixed-fixed': -10, // Stubbornness
  'fixed-mutable': 5,
  'mutable-mutable': 0, // Can lack direction
};

/** Aspect = distance between the two signs on the zodiac wheel (0 … 6 signs apart). */
export type ZodiacAspect = 'conjunction' | 'semi_sextile' | 'sextile' | 'square' | 'trine' | 'quincunx' | 'opposition';
const ASPECTS: ZodiacAspect[] = ['conjunction', 'semi_sextile', 'sextile', 'square', 'trine', 'quincunx', 'opposition'];

// The square is the classic tension aspect; the others are already carried by the element pair.
const ASPECT_MODIFIERS: Partial<Record<ZodiacAspect, number>> = {
  square: -5,
};

/** Aspect between two signs, or null for an unknown key. */
export function getAspect(sign1Key: string, sign2Key: string): ZodiacAspect | null {
  const i = ZODIAC_SIGNS.findIndex((s) => s.key === sign1Key);
  const j = ZODIAC_SIGNS.findIndex((s) => s.key === sign2Key);
  if (i < 0 || j < 0) return null;
  const d = Math.abs(i - j);
  return ASPECTS[Math.min(d, 12 - d)];
}

// Specific sign pair bonuses/penalties
const SIGN_PAIR_MODIFIERS: Record<string, Partial<CompatibilityScore>> = {
  // Opposing signs (high attraction, can be challenging)
  'aries-libra': { love: 10, communication: -5 },
  'taurus-scorpio': { love: 15, trust: -5 },
  'gemini-sagittarius': { communication: 10, values: -5 },
  'cancer-capricorn': { values: 10, communication: -5 },
  'leo-aquarius': { love: 10, trust: -5 },
  'virgo-pisces': { values: 10, communication: -5 },
  
  // Traditionally excellent matches
  'aries-leo': { love: 10, trust: 5 },
  'aries-sagittarius': { love: 10, communication: 5 },
  'taurus-virgo': { trust: 10, values: 10 },
  'taurus-capricorn': { trust: 15, values: 10 },
  'gemini-libra': { communication: 15, love: 5 },
  'gemini-aquarius': { communication: 15, values: 5 },
  'cancer-scorpio': { love: 15, trust: 10 },
  'cancer-pisces': { love: 15, values: 10 },
  'leo-sagittarius': { love: 10, communication: 10 },
  'virgo-capricorn': { trust: 15, values: 15 },
  'libra-aquarius': { communication: 10, values: 10 },
  'scorpio-pisces': { love: 15, trust: 10 },
};

export function getCompatibilityDetail(sign1Key: string, sign2Key: string): CompatibilityDetail | null {
  const zodiac1 = getZodiacSign(sign1Key);
  const zodiac2 = getZodiacSign(sign2Key);
  
  if (!zodiac1 || !zodiac2) return null;

  // Get base compatibility from elements
  const elementCompat = ELEMENT_COMPATIBILITY[zodiac1.element][zodiac2.element];
  const baseScore = elementCompat.base;
  const dynamics = elementCompat.dynamics;

  // Apply quality (modality) and aspect modifiers
  const qualityKey = [zodiac1.quality, zodiac2.quality].sort().join('-');
  const qualityMod = (QUALITY_MODIFIERS[qualityKey] || 0) + (ASPECT_MODIFIERS[getAspect(sign1Key, sign2Key)!] || 0);

  // Apply sign-specific modifiers
  const pairKey = [sign1Key, sign2Key].sort().join('-');
  const pairMods = SIGN_PAIR_MODIFIERS[pairKey] || {};

  // Calculate individual scores with some variance
  const scores: CompatibilityScore = {
    overall: Math.min(100, Math.max(30, baseScore + qualityMod)),
    love: Math.min(100, Math.max(30, baseScore + qualityMod + (pairMods.love || 0) + getVariance(sign1Key, sign2Key, 'love'))),
    communication: Math.min(100, Math.max(30, baseScore + qualityMod + (pairMods.communication || 0) + getVariance(sign1Key, sign2Key, 'comm'))),
    trust: Math.min(100, Math.max(30, baseScore + qualityMod + (pairMods.trust || 0) + getVariance(sign1Key, sign2Key, 'trust'))),
    values: Math.min(100, Math.max(30, baseScore + qualityMod + (pairMods.values || 0) + getVariance(sign1Key, sign2Key, 'values'))),
  };

  // Recalculate overall as average
  scores.overall = Math.round((scores.love + scores.communication + scores.trust + scores.values) / 4);

  return { scores, dynamics };
}

// Deterministic variance based on the sign combination. The pair is sorted first so the
// result does not depend on which sign is picked first (v1 hashed the pair in call order,
// so swapping the two signs in the comparison tool changed the scores).
function getVariance(sign1: string, sign2: string, category: string): number {
  const combined = [sign1, sign2].sort().join('') + category;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = ((hash << 5) - hash) + combined.charCodeAt(i);
    hash = hash & hash;
  }
  return (Math.abs(hash) % 15) - 7; // -7 to +7 variance
}

// Get all compatibility scores for a sign
export function getAllCompatibilities(signKey: string): { partnerKey: string; detail: CompatibilityDetail }[] {
  return ZODIAC_SIGNS
    .filter(s => s.key !== signKey)
    .map(partner => ({
      partnerKey: partner.key,
      detail: getCompatibilityDetail(signKey, partner.key)!
    }))
    .sort((a, b) => b.detail.scores.overall - a.detail.scores.overall);
}

// Get score color based on percentage
export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 65) return 'text-sky-400';
  if (score >= 50) return 'text-amber-400';
  return 'text-orange-400';
}

export function getScoreGradient(score: number): string {
  if (score >= 80) return 'from-emerald-500 to-emerald-400';
  if (score >= 65) return 'from-sky-500 to-sky-400';
  if (score >= 50) return 'from-amber-500 to-amber-400';
  return 'from-orange-500 to-orange-400';
}

export function getDynamicsKey(dynamics: CompatibilityDetail['dynamics']): string {
  return `zodiac.compatibility.dynamics.${dynamics}`;
}
