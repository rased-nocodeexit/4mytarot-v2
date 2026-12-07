// Card Energy Analysis Utility
// Analyzes drawn cards to determine overall reading energy (positive vs challenging)
// and dominant elemental energy (emotional, active, mental, material)

export type CardEnergyType = 'positive' | 'challenging';
export type SuitEnergyType = 'cups' | 'wands' | 'swords' | 'pentacles' | 'balanced';

export interface CardForAnalysis {
  id: number;
  isReversed?: boolean;
}

export interface SuitDistribution {
  cups: number;
  wands: number;
  swords: number;
  pentacles: number;
  major: number;
}

// Card ID ranges
// Major Arcana: 0-21
// Wands: 22-35
// Cups: 36-49
// Swords: 50-63
// Pentacles: 64-77

// Challenging Major Arcana
const CHALLENGING_MAJOR = [13, 15, 16]; // Death, Devil, Tower
const MILDLY_CHALLENGING_MAJOR = [12, 18]; // Hanged Man, Moon

// Suit energy profiles
// Swords represent mental conflict, challenges, intellect - more challenging
// Cups represent emotions, relationships - neutral to positive
// Wands represent passion, action, energy - mostly positive
// Pentacles represent material world, stability - grounding/neutral

export function getSuitFromId(cardId: number): 'major' | 'wands' | 'cups' | 'swords' | 'pentacles' | null {
  if (cardId >= 0 && cardId <= 21) return 'major';
  if (cardId >= 22 && cardId <= 35) return 'wands';
  if (cardId >= 36 && cardId <= 49) return 'cups';
  if (cardId >= 50 && cardId <= 63) return 'swords';
  if (cardId >= 64 && cardId <= 77) return 'pentacles';
  return null;
}

// Challenging cards within each Minor Arcana suit
// These are cards typically associated with difficult themes
const CHALLENGING_MINOR: Record<string, number[]> = {
  // Swords: 3 (Sorrow), 5 (Defeat), 7 (Futility), 8 (Interference), 9 (Cruelty), 10 (Ruin)
  swords: [52, 54, 56, 57, 58, 59], // Card positions 3, 5, 7, 8, 9, 10 of swords
  // Cups: 5 (Disappointment), 7 (Debauch), 8 (Indolence)
  cups: [40, 42, 43], // Card positions 5, 7, 8 of cups
  // Wands: 5 (Strife), 7 (Valour/struggle), 10 (Oppression)
  wands: [26, 28, 31], // Card positions 5, 7, 10 of wands
  // Pentacles: 5 (Worry), 7 (Failure)
  pentacles: [68, 70], // Card positions 5, 7 of pentacles
};

// Suit-based energy modifiers
const SUIT_ENERGY_MODIFIERS: Record<string, number> = {
  major: 0, // Neutral - specific cards checked individually
  wands: -0.1, // Slightly positive (passionate, action-oriented)
  cups: -0.15, // Positive (emotional, loving)
  swords: 0.2, // Challenging (mental conflict, intellect)
  pentacles: 0, // Neutral (grounding, material)
};

/**
 * Calculates the distribution of suits in a reading
 */
export function calculateSuitDistribution(cards: CardForAnalysis[]): SuitDistribution {
  const distribution: SuitDistribution = {
    cups: 0,
    wands: 0,
    swords: 0,
    pentacles: 0,
    major: 0,
  };

  for (const card of cards) {
    const suit = getSuitFromId(card.id);
    if (suit && suit in distribution) {
      distribution[suit as keyof SuitDistribution]++;
    }
  }

  return distribution;
}

/**
 * Determines the dominant suit energy in a reading
 * Returns 'balanced' if no suit has clear dominance (at least 40% of non-major cards)
 */
export function getDominantSuitEnergy(cards: CardForAnalysis[]): SuitEnergyType {
  const distribution = calculateSuitDistribution(cards);
  
  // Only consider Minor Arcana for suit dominance
  const minorArcanaCount = distribution.cups + distribution.wands + distribution.swords + distribution.pentacles;
  
  if (minorArcanaCount === 0) {
    return 'balanced'; // Only Major Arcana
  }

  // Find the dominant suit (needs at least 40% of minor arcana cards)
  const threshold = minorArcanaCount * 0.4;
  
  const suits: Array<{ suit: SuitEnergyType; count: number }> = [
    { suit: 'cups', count: distribution.cups },
    { suit: 'wands', count: distribution.wands },
    { suit: 'swords', count: distribution.swords },
    { suit: 'pentacles', count: distribution.pentacles },
  ];

  // Sort by count descending
  suits.sort((a, b) => b.count - a.count);

  // Check if the top suit meets the threshold
  if (suits[0].count >= threshold && suits[0].count > suits[1].count) {
    return suits[0].suit;
  }

  return 'balanced';
}

/**
 * Analyzes cards to determine overall reading energy
 * @param cards Array of cards with id and optional isReversed flag
 * @returns CardEnergyType ('positive' or 'challenging')
 */
export function analyzeCardEnergy(cards: CardForAnalysis[]): CardEnergyType {
  if (cards.length === 0) return 'positive';

  let challengingScore = 0;
  const totalCards = cards.length;
  const maxPossibleScore = totalCards * 2; // Max theoretical score per card

  for (const card of cards) {
    const suit = getSuitFromId(card.id);
    if (!suit) continue;

    // Reversed cards add to challenging score
    if (card.isReversed) {
      challengingScore += 0.8;
    }

    // Check Major Arcana specific cards
    if (suit === 'major') {
      if (CHALLENGING_MAJOR.includes(card.id)) {
        challengingScore += 1.5;
      } else if (MILDLY_CHALLENGING_MAJOR.includes(card.id)) {
        challengingScore += 0.7;
      }
    }

    // Check Minor Arcana challenging cards
    if (suit !== 'major' && CHALLENGING_MINOR[suit]?.includes(card.id)) {
      challengingScore += 1.0;
    }

    // Apply suit-based modifier
    challengingScore += SUIT_ENERGY_MODIFIERS[suit] || 0;
  }

  // Normalize score - threshold at 35% of max possible
  const challengingRatio = challengingScore / maxPossibleScore;
  return challengingRatio > 0.35 ? 'challenging' : 'positive';
}

/**
 * Selects an energy impulse text based on card analysis
 * @param cards Array of cards to analyze
 * @param getImpulseTexts Function to get impulse texts for an energy type
 * @returns Object with energyType and selected impulseText
 */
export function getCardEnergyImpulse(
  cards: CardForAnalysis[],
  getImpulseTexts: (energyType: CardEnergyType) => string | string[]
): { cardEnergyType: CardEnergyType; cardEnergyImpulseText: string } {
  const cardEnergyType = analyzeCardEnergy(cards);
  const impulseTexts = getImpulseTexts(cardEnergyType);
  
  // Select a text - use sum of card IDs for consistent but varied selection
  const seedValue = cards.reduce((sum, c) => sum + c.id, 0);
  const textsArray = Array.isArray(impulseTexts) ? impulseTexts : [impulseTexts];
  const textIndex = seedValue % textsArray.length;
  
  return {
    cardEnergyType,
    cardEnergyImpulseText: textsArray[textIndex] || textsArray[0] || '',
  };
}

/**
 * Gets suit-specific energy impulse based on dominant suit
 */
export function getSuitEnergyImpulse(
  cards: CardForAnalysis[],
  getSuitImpulseTexts: (suitType: SuitEnergyType) => string | string[]
): { suitEnergyType: SuitEnergyType; suitEnergyImpulseText: string } | null {
  const suitEnergyType = getDominantSuitEnergy(cards);
  
  // Don't show suit impulse if balanced
  if (suitEnergyType === 'balanced') {
    return null;
  }
  
  const impulseTexts = getSuitImpulseTexts(suitEnergyType);
  
  // Select a text - use sum of card IDs for consistent but varied selection
  const seedValue = cards.reduce((sum, c) => sum + c.id, 0);
  const textsArray = Array.isArray(impulseTexts) ? impulseTexts : [impulseTexts];
  const textIndex = seedValue % textsArray.length;
  
  return {
    suitEnergyType,
    suitEnergyImpulseText: textsArray[textIndex] || textsArray[0] || '',
  };
}
