/**
 * How a year under each of the 22 year cards can unfold: one detail of the Rider-Waite-Smith
 * picture, what the year makes easier, and how its theme may move from beginning to end. Written
 * per language (not translated word for word) for the card list of the year card page
 * (tarot-year-card/page.tsx); repeats nothing from yearCardDepth and yearCardReflection.
 */
import type { Language } from '@core/i18n/types'
import { yearCardUnfoldDE } from './de'
import { yearCardUnfoldEN } from './en'
import { yearCardUnfoldES } from './es'
import { yearCardUnfoldFR } from './fr'
import { yearCardUnfoldIT } from './it'
import { yearCardUnfoldTR } from './tr'
import type { YearCardUnfoldTexts } from './types'

export type { YearCardUnfoldTexts } from './types'

export const YEAR_CARD_UNFOLD: Record<Language, YearCardUnfoldTexts> = {
  de: yearCardUnfoldDE,
  en: yearCardUnfoldEN,
  es: yearCardUnfoldES,
  fr: yearCardUnfoldFR,
  it: yearCardUnfoldIT,
  tr: yearCardUnfoldTR,
}
