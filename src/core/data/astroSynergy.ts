// Astro-Synergy: How Sun and Moon signs interact to influence tarot interpretation
// Each element combination creates a unique energy dynamic

export type ZodiacElement = 'fire' | 'earth' | 'air' | 'water';

export interface SynergyProfile {
  dynamic: 'harmonious' | 'creative_tension' | 'complementary' | 'challenging';
  elementBlend: string;
}

// Element mapping for zodiac signs
export const signElements: Record<string, ZodiacElement> = {
  aries: 'fire',
  taurus: 'earth',
  gemini: 'air',
  cancer: 'water',
  leo: 'fire',
  virgo: 'earth',
  libra: 'air',
  scorpio: 'water',
  sagittarius: 'fire',
  capricorn: 'earth',
  aquarius: 'air',
  pisces: 'water',
};

// Element combination dynamics
const elementSynergy: Record<string, SynergyProfile['dynamic']> = {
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

export function getSynergyProfile(sunSign: string | null, moonSign: string | null): SynergyProfile | null {
  if (!sunSign || !moonSign) return null;
  
  const sunElement = signElements[sunSign.toLowerCase()];
  const moonElement = signElements[moonSign.toLowerCase()];
  
  if (!sunElement || !moonElement) return null;
  
  const key = `${sunElement}-${moonElement}`;
  const dynamic = elementSynergy[key] || 'harmonious';
  
  return {
    dynamic,
    elementBlend: `${sunElement}-${moonElement}`,
  };
}

// Get translation keys for synergy content
export function getSynergyTranslationKeys(sunSign: string, moonSign: string) {
  const profile = getSynergyProfile(sunSign, moonSign);
  if (!profile) return null;
  
  const sunElement = signElements[sunSign.toLowerCase()];
  const moonElement = signElements[moonSign.toLowerCase()];
  
  return {
    dynamicKey: `astroSynergy.dynamic.${profile.dynamic}` as const,
    sunElementKey: `astroSynergy.element.${sunElement}` as const,
    moonElementKey: `astroSynergy.element.${moonElement}` as const,
    blendKey: `astroSynergy.blend.${sunElement}_${moonElement}` as const,
    tarotInfluenceKey: `astroSynergy.tarotInfluence.${profile.dynamic}` as const,
  };
}
