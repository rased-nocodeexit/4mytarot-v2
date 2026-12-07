/**
 * Moon Phase Calculator
 * 
 * Calculates lunar phases using the synodic month (average time between new moons).
 * This is a simplified algorithm suitable for general lunar phase detection.
 * 
 * Synodic month: ~29.530588853 days
 */

export type MoonPhase = 
  | 'new_moon'
  | 'waxing_crescent'
  | 'first_quarter'
  | 'waxing_gibbous'
  | 'full_moon'
  | 'waning_gibbous'
  | 'last_quarter'
  | 'waning_crescent';

export interface MoonPhaseResult {
  phase: MoonPhase;
  illumination: number; // 0-100%
  daysIntoLunarCycle: number;
  isSpecialPhase: boolean; // true for new moon or full moon
}

// Known new moon reference point (January 6, 2000, 18:14 UTC)
const KNOWN_NEW_MOON = new Date('2000-01-06T18:14:00Z').getTime();

// Synodic month in milliseconds (29.530588853 days)
const SYNODIC_MONTH_MS = 29.530588853 * 24 * 60 * 60 * 1000;

// Tolerance for "special" phase detection (within 1 day)
const SPECIAL_PHASE_TOLERANCE_DAYS = 1;

/**
 * Calculate the moon phase for a given date
 * 
 * @param date - The date to calculate for
 * @returns MoonPhaseResult with phase information
 */
export function getMoonPhase(date: Date = new Date()): MoonPhaseResult {
  const timestamp = date.getTime();
  
  // Calculate days since known new moon
  const daysSinceNewMoon = (timestamp - KNOWN_NEW_MOON) / SYNODIC_MONTH_MS;
  
  // Get position in current lunar cycle (0-1)
  const cyclePosition = daysSinceNewMoon - Math.floor(daysSinceNewMoon);
  
  // Convert to days (0 - 29.53)
  const daysIntoLunarCycle = cyclePosition * 29.530588853;
  
  // Determine phase based on position in cycle
  // Each phase is roughly 3.69 days (29.53 / 8)
  let phase: MoonPhase;
  let illumination: number;
  
  if (daysIntoLunarCycle < 1.85) {
    phase = 'new_moon';
    illumination = Math.round(daysIntoLunarCycle / 1.85 * 6); // 0-6%
  } else if (daysIntoLunarCycle < 7.38) {
    phase = 'waxing_crescent';
    illumination = Math.round(6 + ((daysIntoLunarCycle - 1.85) / 5.53) * 44); // 6-50%
  } else if (daysIntoLunarCycle < 9.23) {
    phase = 'first_quarter';
    illumination = 50;
  } else if (daysIntoLunarCycle < 14.77) {
    phase = 'waxing_gibbous';
    illumination = Math.round(50 + ((daysIntoLunarCycle - 9.23) / 5.54) * 44); // 50-94%
  } else if (daysIntoLunarCycle < 16.61) {
    phase = 'full_moon';
    illumination = Math.round(94 + ((16.61 - Math.abs(daysIntoLunarCycle - 14.77)) / 1.84) * 6); // 94-100%
  } else if (daysIntoLunarCycle < 22.15) {
    phase = 'waning_gibbous';
    illumination = Math.round(94 - ((daysIntoLunarCycle - 16.61) / 5.54) * 44); // 94-50%
  } else if (daysIntoLunarCycle < 24) {
    phase = 'last_quarter';
    illumination = 50;
  } else {
    phase = 'waning_crescent';
    illumination = Math.round(50 - ((daysIntoLunarCycle - 24) / 5.53) * 44); // 50-6%
  }
  
  // Cap illumination between 0-100
  illumination = Math.max(0, Math.min(100, illumination));
  
  // Check if it's a special phase (new or full moon)
  const isSpecialPhase = phase === 'new_moon' || phase === 'full_moon';
  
  return {
    phase,
    illumination,
    daysIntoLunarCycle: Math.round(daysIntoLunarCycle * 100) / 100,
    isSpecialPhase
  };
}

/**
 * Check if the given date is during a new moon (±1 day tolerance)
 */
export function isNewMoon(date: Date = new Date()): boolean {
  const { daysIntoLunarCycle } = getMoonPhase(date);
  return daysIntoLunarCycle < SPECIAL_PHASE_TOLERANCE_DAYS || 
         daysIntoLunarCycle > (29.53 - SPECIAL_PHASE_TOLERANCE_DAYS);
}

/**
 * Check if the given date is during a full moon (±1 day tolerance)
 */
export function isFullMoon(date: Date = new Date()): boolean {
  const { daysIntoLunarCycle } = getMoonPhase(date);
  const fullMoonDay = 14.77;
  return Math.abs(daysIntoLunarCycle - fullMoonDay) < SPECIAL_PHASE_TOLERANCE_DAYS;
}

/**
 * Calculate the next new moon date from a given date
 */
export function getNextNewMoon(date: Date = new Date()): Date {
  const { daysIntoLunarCycle } = getMoonPhase(date);
  const daysUntilNewMoon = 29.530588853 - daysIntoLunarCycle;
  const nextNewMoonMs = date.getTime() + (daysUntilNewMoon * 24 * 60 * 60 * 1000);
  return new Date(nextNewMoonMs);
}

/**
 * Calculate the next full moon date from a given date
 */
export function getNextFullMoon(date: Date = new Date()): Date {
  const { daysIntoLunarCycle } = getMoonPhase(date);
  const fullMoonDay = 14.77;
  
  let daysUntilFullMoon: number;
  if (daysIntoLunarCycle < fullMoonDay) {
    daysUntilFullMoon = fullMoonDay - daysIntoLunarCycle;
  } else {
    daysUntilFullMoon = (29.530588853 - daysIntoLunarCycle) + fullMoonDay;
  }
  
  const nextFullMoonMs = date.getTime() + (daysUntilFullMoon * 24 * 60 * 60 * 1000);
  return new Date(nextFullMoonMs);
}

/**
 * Get translation key for moon phase
 */
export function getMoonPhaseTranslationKey(phase: MoonPhase): string {
  return `moonPhase.${phase}`;
}

/**
 * Get emoji representation of moon phase
 */
export function getMoonPhaseEmoji(phase: MoonPhase): string {
  const emojis: Record<MoonPhase, string> = {
    new_moon: '🌑',
    waxing_crescent: '🌒',
    first_quarter: '🌓',
    waxing_gibbous: '🌔',
    full_moon: '🌕',
    waning_gibbous: '🌖',
    last_quarter: '🌗',
    waning_crescent: '🌘'
  };
  return emojis[phase];
}
