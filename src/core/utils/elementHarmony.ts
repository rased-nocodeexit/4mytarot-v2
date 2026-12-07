/**
 * Element Harmony Calculator
 * 
 * Calculates the harmonic relationship between Tarot card suits
 * and zodiac sign elements for the Tarot-Astro Fusion feature.
 */

export type TarotSuit = 'wands' | 'cups' | 'swords' | 'pentacles' | 'major';
export type ZodiacElement = 'fire' | 'earth' | 'air' | 'water';
export type HarmonyType = 'identical' | 'supportive' | 'neutral' | 'challenging';

export interface ElementHarmonyResult {
  harmonyType: HarmonyType;
  percentage: number;
  tarotElement: ZodiacElement | 'universal';
  zodiacElement: ZodiacElement;
}

/**
 * Map Tarot suits to their corresponding elements
 * Major Arcana are considered "universal" - compatible with all elements
 */
const SUIT_TO_ELEMENT: Record<TarotSuit, ZodiacElement | 'universal'> = {
  wands: 'fire',
  cups: 'water',
  swords: 'air',
  pentacles: 'earth',
  major: 'universal'
};

/**
 * Map zodiac signs to their elements
 */
const SIGN_TO_ELEMENT: Record<string, ZodiacElement> = {
  aries: 'fire',
  leo: 'fire',
  sagittarius: 'fire',
  taurus: 'earth',
  virgo: 'earth',
  capricorn: 'earth',
  gemini: 'air',
  libra: 'air',
  aquarius: 'air',
  cancer: 'water',
  scorpio: 'water',
  pisces: 'water'
};

/**
 * Element compatibility matrix
 * - Identical: Same element (100% resonance)
 * - Supportive: Fire+Air, Water+Earth (75% resonance)
 * - Neutral: No direct connection (50% resonance)
 * - Challenging: Fire+Water, Earth+Air (25% resonance, but transformative)
 */
const ELEMENT_HARMONY: Record<string, HarmonyType> = {
  'fire-fire': 'identical',
  'earth-earth': 'identical',
  'air-air': 'identical',
  'water-water': 'identical',
  'fire-air': 'supportive',
  'air-fire': 'supportive',
  'water-earth': 'supportive',
  'earth-water': 'supportive',
  'fire-earth': 'neutral',
  'earth-fire': 'neutral',
  'air-water': 'neutral',
  'water-air': 'neutral',
  'fire-water': 'challenging',
  'water-fire': 'challenging',
  'earth-air': 'challenging',
  'air-earth': 'challenging'
};

const HARMONY_PERCENTAGES: Record<HarmonyType, number> = {
  identical: 100,
  supportive: 75,
  neutral: 50,
  challenging: 25
};

/**
 * Get the suit of a Tarot card based on its ID
 * 
 * Card IDs: 0-21 = Major Arcana, 22-35 = Wands, 36-49 = Cups, 50-63 = Swords, 64-77 = Pentacles
 */
export function getCardSuit(cardId: number): TarotSuit {
  if (cardId < 22) return 'major';
  if (cardId < 36) return 'wands';
  if (cardId < 50) return 'cups';
  if (cardId < 64) return 'swords';
  return 'pentacles';
}

/**
 * Get the element associated with a zodiac sign
 */
export function getZodiacElement(sign: string): ZodiacElement | null {
  const normalizedSign = sign.toLowerCase().trim();
  return SIGN_TO_ELEMENT[normalizedSign] || null;
}

/**
 * Calculate element harmony between a Tarot card and a zodiac sign
 * 
 * @param cardId - The Tarot card ID (0-77)
 * @param zodiacSign - The zodiac sign (e.g., 'aries', 'taurus')
 * @returns ElementHarmonyResult with harmony type and percentage
 */
export function calculateElementHarmony(
  cardId: number,
  zodiacSign: string | null
): ElementHarmonyResult | null {
  if (!zodiacSign) return null;
  
  const zodiacElement = getZodiacElement(zodiacSign);
  if (!zodiacElement) return null;
  
  const suit = getCardSuit(cardId);
  const tarotElement = SUIT_TO_ELEMENT[suit];
  
  // Major Arcana are considered universally compatible (supportive with all elements)
  if (tarotElement === 'universal') {
    return {
      harmonyType: 'supportive',
      percentage: 75,
      tarotElement: 'universal',
      zodiacElement
    };
  }
  
  const harmonyKey = `${tarotElement}-${zodiacElement}`;
  const harmonyType = ELEMENT_HARMONY[harmonyKey] || 'neutral';
  
  return {
    harmonyType,
    percentage: HARMONY_PERCENTAGES[harmonyType],
    tarotElement,
    zodiacElement
  };
}

/**
 * Get the combined harmony between a card and both sun and moon signs
 * Uses weighted average: Sun sign (60%) + Moon sign (40%)
 */
export function calculateCombinedHarmony(
  cardId: number,
  sunSign: string | null,
  moonSign: string | null
): { harmonyType: HarmonyType; percentage: number } | null {
  const sunHarmony = calculateElementHarmony(cardId, sunSign);
  const moonHarmony = calculateElementHarmony(cardId, moonSign);
  
  if (!sunHarmony && !moonHarmony) return null;
  
  if (sunHarmony && !moonHarmony) {
    return { harmonyType: sunHarmony.harmonyType, percentage: sunHarmony.percentage };
  }
  
  if (!sunHarmony && moonHarmony) {
    return { harmonyType: moonHarmony.harmonyType, percentage: moonHarmony.percentage };
  }
  
  // Weighted average: Sun 60%, Moon 40%
  const combinedPercentage = Math.round(
    sunHarmony!.percentage * 0.6 + moonHarmony!.percentage * 0.4
  );
  
  // Determine harmony type based on combined percentage
  let harmonyType: HarmonyType;
  if (combinedPercentage >= 90) harmonyType = 'identical';
  else if (combinedPercentage >= 65) harmonyType = 'supportive';
  else if (combinedPercentage >= 40) harmonyType = 'neutral';
  else harmonyType = 'challenging';
  
  return { harmonyType, percentage: combinedPercentage };
}

/**
 * Get translation key for harmony type description
 */
export function getHarmonyTranslationKey(harmonyType: HarmonyType): string {
  return `dailyFusion.harmony.${harmonyType}`;
}

/**
 * Get the suit name for translation
 */
export function getSuitTranslationKey(suit: TarotSuit): string {
  const suitNames: Record<TarotSuit, string> = {
    wands: 'tarot.suits.wands',
    cups: 'tarot.suits.cups',
    swords: 'tarot.suits.swords',
    pentacles: 'tarot.suits.pentacles',
    major: 'tarot.suits.major'
  };
  return suitNames[suit];
}
