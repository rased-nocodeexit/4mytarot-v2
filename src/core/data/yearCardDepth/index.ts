/**
 * What each of the 22 year cards means for love, work and money, and its typical pitfall:
 * written per language (not translated word for word), tied to the card's own imagery, shown
 * in the card list of the year card page (tarot-year-card/page.tsx) under each card.
 */
import type { Language } from '@core/i18n/types'
import { yearCardDepthDE } from './de'
import { yearCardDepthEN } from './en'
import { yearCardDepthES } from './es'
import { yearCardDepthFR } from './fr'
import { yearCardDepthIT } from './it'
import { yearCardDepthTR } from './tr'
import type { YearCardDepthTexts } from './types'

export type { YearCardDepthTexts } from './types'

export const YEAR_CARD_DEPTH: Record<Language, YearCardDepthTexts> = {
  de: yearCardDepthDE,
  en: yearCardDepthEN,
  es: yearCardDepthES,
  fr: yearCardDepthFR,
  it: yearCardDepthIT,
  tr: yearCardDepthTR,
}
