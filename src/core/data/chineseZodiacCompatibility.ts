import { ChineseElement, CHINESE_ZODIAC_SIGNS, getChineseZodiacSign } from './chineseZodiacSigns';

export interface ChineseCompatibilityScore {
  overall: number;
  love: number;
  friendship: number;
  business: number;
  communication: number;
}

export interface ChineseCompatibilityDetail {
  scores: ChineseCompatibilityScore;
  dynamics: 'soulmates' | 'harmonious' | 'neutral' | 'challenging' | 'conflicting';
  trineGroup: boolean; // Same trine (compatible group)
}

// The Four Trines - signs that naturally harmonize
const TRINES: Record<number, string[]> = {
  1: ['rat', 'dragon', 'monkey'],      // Ambitious, leaders
  2: ['ox', 'snake', 'rooster'],       // Hardworking, methodical
  3: ['tiger', 'horse', 'dog'],        // Idealistic, independent
  4: ['rabbit', 'goat', 'pig'],        // Peaceful, artistic
};

// Get which trine a sign belongs to
function getTrineGroup(signKey: string): number {
  for (const [group, signs] of Object.entries(TRINES)) {
    if (signs.includes(signKey)) return parseInt(group);
  }
  return 0;
}

// Element interaction scores
const ELEMENT_COMPATIBILITY: Record<ChineseElement, Record<ChineseElement, number>> = {
  wood: { wood: 70, fire: 85, earth: 50, metal: 45, water: 80 },
  fire: { wood: 85, fire: 70, earth: 80, metal: 50, water: 40 },
  earth: { wood: 50, fire: 80, earth: 75, metal: 85, water: 55 },
  metal: { wood: 45, fire: 50, earth: 85, metal: 70, water: 80 },
  water: { wood: 80, fire: 40, earth: 55, metal: 80, water: 70 },
};

// Direct conflicts (opposite signs 6 positions apart)
const CONFLICTS: Record<string, string> = {
  rat: 'horse',
  ox: 'goat',
  tiger: 'monkey',
  rabbit: 'rooster',
  dragon: 'dog',
  snake: 'pig',
  horse: 'rat',
  goat: 'ox',
  monkey: 'tiger',
  rooster: 'rabbit',
  dog: 'dragon',
  pig: 'snake',
};

// Secret friends (special bonds)
const SECRET_FRIENDS: Record<string, string> = {
  rat: 'ox',
  ox: 'rat',
  tiger: 'pig',
  rabbit: 'dog',
  dragon: 'rooster',
  snake: 'monkey',
  horse: 'goat',
  goat: 'horse',
  monkey: 'snake',
  rooster: 'dragon',
  dog: 'rabbit',
  pig: 'tiger',
};

// Six Harmonies (natural allies)
const SIX_HARMONIES: Record<string, string[]> = {
  rat: ['ox', 'dragon', 'monkey'],
  ox: ['rat', 'snake', 'rooster'],
  tiger: ['horse', 'dog', 'pig'],
  rabbit: ['goat', 'pig', 'dog'],
  dragon: ['rat', 'monkey', 'rooster'],
  snake: ['ox', 'rooster', 'monkey'],
  horse: ['tiger', 'goat', 'dog'],
  goat: ['horse', 'rabbit', 'pig'],
  monkey: ['rat', 'dragon', 'snake'],
  rooster: ['ox', 'snake', 'dragon'],
  dog: ['tiger', 'rabbit', 'horse'],
  pig: ['tiger', 'rabbit', 'goat'],
};

export function getChineseCompatibilityDetail(sign1Key: string, sign2Key: string): ChineseCompatibilityDetail | null {
  const zodiac1 = getChineseZodiacSign(sign1Key);
  const zodiac2 = getChineseZodiacSign(sign2Key);
  
  if (!zodiac1 || !zodiac2) return null;

  // Check if same trine group
  const trine1 = getTrineGroup(sign1Key);
  const trine2 = getTrineGroup(sign2Key);
  const trineGroup = trine1 === trine2 && trine1 !== 0;

  // Base score from element compatibility
  let baseScore = ELEMENT_COMPATIBILITY[zodiac1.element][zodiac2.element];

  // Trine bonus (+15)
  if (trineGroup) baseScore += 15;

  // Secret friend bonus (+10)
  if (SECRET_FRIENDS[sign1Key] === sign2Key) baseScore += 10;

  // Six Harmonies bonus (+8)
  if (SIX_HARMONIES[sign1Key]?.includes(sign2Key)) baseScore += 8;

  // Conflict penalty (-20)
  const isConflict = CONFLICTS[sign1Key] === sign2Key;
  if (isConflict) baseScore -= 20;

  // Yin-Yang balance bonus
  if (zodiac1.yinYang !== zodiac2.yinYang) baseScore += 5;

  // Clamp base score
  baseScore = Math.min(100, Math.max(30, baseScore));

  // Calculate individual scores with variance
  const variance = (seed: string) => {
    let hash = 0;
    const combined = sign1Key + sign2Key + seed;
    for (let i = 0; i < combined.length; i++) {
      hash = ((hash << 5) - hash) + combined.charCodeAt(i);
      hash = hash & hash;
    }
    return (Math.abs(hash) % 15) - 7;
  };

  const scores: ChineseCompatibilityScore = {
    overall: baseScore,
    love: Math.min(100, Math.max(25, baseScore + variance('love') + (trineGroup ? 5 : 0))),
    friendship: Math.min(100, Math.max(25, baseScore + variance('friend') + (SIX_HARMONIES[sign1Key]?.includes(sign2Key) ? 5 : 0))),
    business: Math.min(100, Math.max(25, baseScore + variance('biz') + (zodiac1.yinYang !== zodiac2.yinYang ? 5 : 0))),
    communication: Math.min(100, Math.max(25, baseScore + variance('comm') + (trine1 === trine2 ? 5 : 0))),
  };

  // Recalculate overall as average
  scores.overall = Math.round((scores.love + scores.friendship + scores.business + scores.communication) / 4);

  // Determine dynamics
  let dynamics: ChineseCompatibilityDetail['dynamics'];
  if (trineGroup && SECRET_FRIENDS[sign1Key] === sign2Key) {
    dynamics = 'soulmates';
  } else if (scores.overall >= 80) {
    dynamics = 'harmonious';
  } else if (scores.overall >= 60) {
    dynamics = 'neutral';
  } else if (isConflict) {
    dynamics = 'conflicting';
  } else {
    dynamics = 'challenging';
  }

  return { scores, dynamics, trineGroup };
}

// Get all compatibility scores for a sign
export function getAllChineseCompatibilities(signKey: string): { partnerKey: string; detail: ChineseCompatibilityDetail }[] {
  return CHINESE_ZODIAC_SIGNS
    .filter(s => s.key !== signKey)
    .map(partner => ({
      partnerKey: partner.key,
      detail: getChineseCompatibilityDetail(signKey, partner.key)!
    }))
    .sort((a, b) => b.detail.scores.overall - a.detail.scores.overall);
}

// Get score color based on percentage
export function getChineseScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 65) return 'text-sky-400';
  if (score >= 50) return 'text-amber-400';
  return 'text-rose-400';
}

export function getChineseScoreGradient(score: number): string {
  if (score >= 80) return 'from-emerald-500 to-emerald-400';
  if (score >= 65) return 'from-sky-500 to-sky-400';
  if (score >= 50) return 'from-amber-500 to-amber-400';
  return 'from-rose-500 to-rose-400';
}

export function getChineseDynamicsKey(dynamics: ChineseCompatibilityDetail['dynamics']): string {
  return `chineseZodiac.compatibility.dynamics.${dynamics}`;
}
