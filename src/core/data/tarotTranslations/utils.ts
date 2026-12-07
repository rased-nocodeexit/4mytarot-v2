import { TarotCardTranslation, TarotCardTranslationResolved } from './types';
// ./store, not ./index: importing the barrel here would create a cycle (index re-exports
// this module), which Rollup splits across chunks and warns can break execution order.
import { getCardTranslation } from './store';
import type { Language } from '../../i18n/types';

/**
 * Gets the localized name of a card for a specific language.
 */
export function getLocalizedCardName(cardId: number, language: Language): string {
  const translation = getCardTranslation(cardId, language);
  return translation.name;
}

/**
 * Selects a random variant from an array, or returns the string directly if not an array.
 * Provides backward compatibility during the transition period.
 */
export function getRandomVariant(field: string | string[]): string {
  if (Array.isArray(field)) {
    const index = Math.floor(Math.random() * field.length);
    return field[index];
  }
  return field;
}

/**
 * Resolves all variant fields of a card translation to single strings.
 * Uses random selection for arrays, direct values for strings.
 */
export function resolveCardTranslation(
  translation: TarotCardTranslation
): TarotCardTranslationResolved {
  return {
    name: translation.name,
    keywords: translation.keywords,
    upright: getRandomVariant(translation.upright),
    reversed: getRandomVariant(translation.reversed),
    advice: getRandomVariant(translation.advice),
    loveContext: getRandomVariant(translation.loveContext),
    careerContext: getRandomVariant(translation.careerContext),
    spiritualContext: getRandomVariant(translation.spiritualContext),
  };
}

/**
 * Gets a card translation with randomly selected variants.
 * Call this once per reading to ensure consistent text during re-renders.
 */
export function getRandomizedCardTranslation(
  cardId: number,
  language: Language
): TarotCardTranslationResolved {
  const translation = getCardTranslation(cardId, language);
  return resolveCardTranslation(translation);
}

/**
 * Resolved summary variants with all parts from the same style index.
 */
export interface SummaryVariantsResolved {
  intro: string;
  middle: string;
  end: string;
  conclusion: string;
}

/**
 * Selects a consistent set of summary text variants.
 * All parts are selected from the same index to ensure stylistic consistency.
 * Returns fallback values if inputs are not arrays.
 */
export function getRandomizedSummaryVariants(
  summaryIntro: string | readonly string[],
  summaryMiddle: string | readonly string[],
  summaryEnd: string | readonly string[],
  summaryConclusions: string | readonly string[]
): SummaryVariantsResolved {
  // Determine variant count from the first array we find
  const introArray: readonly string[] = Array.isArray(summaryIntro) ? summaryIntro : [summaryIntro];
  const middleArray: readonly string[] = Array.isArray(summaryMiddle) ? summaryMiddle : [summaryMiddle];
  const endArray: readonly string[] = Array.isArray(summaryEnd) ? summaryEnd : [summaryEnd];
  const conclusionArray: readonly string[] = Array.isArray(summaryConclusions) ? summaryConclusions : [summaryConclusions];
  
  // Select a random index for stylistic consistency (supports 3 or 5 variants)
  const maxVariants = Math.max(introArray.length, middleArray.length, endArray.length, conclusionArray.length);
  const variantIndex = Math.floor(Math.random() * maxVariants);
  
  return {
    intro: introArray[variantIndex] ?? introArray[0] ?? '',
    middle: middleArray[variantIndex] ?? middleArray[0] ?? '',
    end: endArray[variantIndex] ?? endArray[0] ?? '',
    conclusion: conclusionArray[variantIndex] ?? conclusionArray[0] ?? '',
  };
}

/**
 * Selects summary variants for 5-card layouts.
 * Uses the 5-card specific intro and conclusion variants.
 */
export function getRandomizedSummaryVariants5Card(
  summaryIntro5Card: string | readonly string[],
  summaryMiddle: string | readonly string[],
  summaryEnd: string | readonly string[],
  summaryConclusions5Card: string | readonly string[]
): SummaryVariantsResolved {
  const introArray: readonly string[] = Array.isArray(summaryIntro5Card) ? summaryIntro5Card : [summaryIntro5Card];
  const middleArray: readonly string[] = Array.isArray(summaryMiddle) ? summaryMiddle : [summaryMiddle];
  const endArray: readonly string[] = Array.isArray(summaryEnd) ? summaryEnd : [summaryEnd];
  const conclusionArray: readonly string[] = Array.isArray(summaryConclusions5Card) ? summaryConclusions5Card : [summaryConclusions5Card];
  
  const maxVariants = Math.max(introArray.length, middleArray.length, endArray.length, conclusionArray.length);
  const variantIndex = Math.floor(Math.random() * maxVariants);
  
  return {
    intro: introArray[variantIndex] ?? introArray[0] ?? '',
    middle: middleArray[variantIndex] ?? middleArray[0] ?? '',
    end: endArray[variantIndex] ?? endArray[0] ?? '',
    conclusion: conclusionArray[variantIndex] ?? conclusionArray[0] ?? '',
  };
}
