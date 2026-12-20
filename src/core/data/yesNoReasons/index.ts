/**
 * Why each card stands for yes, no or maybe in a one-card yes/no question: one or two sentences
 * per card and language, index = card id (0–21 major, then Ace … 10, Page, Knight, Queen, King of
 * wands, cups, swords, pentacles), following the answer in TAROT_YES_NO (upright cards).
 *
 * Shown in the yes/no draw (/de/ja-nein-tarot/ …), the yes/no section of every lexicon entry
 * (@core/utils/cardMeaningSections) and the app's tools bundle. Each text names the card's own
 * symbolism, so no two cards read alike (yesNoReasons.test.ts), and words the answer as a prompt
 * for reflection, never as a prediction. Pure module.
 */
import type { Language } from '../../i18n/types'
import { yesNoReasonsDE } from './de'
import { yesNoReasonsEN } from './en'
import { yesNoReasonsES } from './es'
import { yesNoReasonsFR } from './fr'
import { yesNoReasonsIT } from './it'
import { yesNoReasonsTR } from './tr'

export const YES_NO_REASONS: Record<Language, readonly string[]> = {
  de: yesNoReasonsDE,
  en: yesNoReasonsEN,
  es: yesNoReasonsES,
  it: yesNoReasonsIT,
  fr: yesNoReasonsFR,
  tr: yesNoReasonsTR,
}

/** The card's own reason for its yes, no or maybe (empty for an unknown id). */
export function yesNoReason(language: Language, cardId: number): string {
  return YES_NO_REASONS[language][cardId] ?? ''
}
