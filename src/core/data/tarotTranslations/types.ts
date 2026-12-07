// Types for multilingual Tarot card translations

/**
 * Translation for a single Tarot card with up to 6 variants per field.
 * Styles: Direkt (0), Fließend (1), Reflektiv (2), Mystisch (3), Zeitgenössisch (4), Empathisch (5).
 * Each interpretation field supports arrays for variety (randomly selected per reading)
 * or single strings for backward compatibility during transition.
 */
export interface TarotCardTranslation {
  name: string;
  keywords: string[];
  upright: string | string[];
  reversed: string | string[];
  advice: string | string[];
  loveContext: string | string[];
  careerContext: string | string[];
  spiritualContext: string | string[];
}

/**
 * Resolved translation with all fields as single strings (after random selection from up to 6 variants).
 */
export interface TarotCardTranslationResolved {
  name: string;
  keywords: string[];
  upright: string;
  reversed: string;
  advice: string;
  loveContext: string;
  careerContext: string;
  spiritualContext: string;
}

export type TarotTranslations = Record<number, TarotCardTranslation>;
