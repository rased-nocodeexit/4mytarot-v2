/**
 * Public surface for the tarot card tables.
 *
 * Kept as a pure barrel — no logic of its own. The loading/reading half lives in ./store and
 * the variant helpers in ./utils, and utils imports store directly. That is what keeps this
 * file out of an import cycle; see the note at the top of ./store.
 */

export {
  hasAnyTarotTranslationsLoaded,
  loadTarotTranslations,
  loadAllTarotTranslations,
  getCardTranslation,
  getAllTranslations,
  hasTranslations,
} from './store';

export type { TarotCardTranslation, TarotCardTranslationResolved, TarotTranslations } from './types';

export {
  getRandomVariant,
  resolveCardTranslation,
  getRandomizedCardTranslation,
  getRandomizedSummaryVariants,
  getRandomizedSummaryVariants5Card,
  type SummaryVariantsResolved,
} from './utils';
