/**
 * The year card result beyond the theme (/de/tarot-jahreskarte/ …): two or three reflection
 * questions and one practical example per Major Arcana card, the headings of the result, and the
 * page section on our calculation method (@core/utils/yearCard) and why other calculators can
 * give another card. Shown on the page and in the app's tools bundle. Pure module.
 */
import type { Language } from '../../i18n/types'
import { yearCard, yearCardSteps } from '../../utils/yearCard'
import { yearCardReflectionDE } from './de'
import { yearCardReflectionEN } from './en'
import { yearCardReflectionES } from './es'
import { yearCardReflectionFR } from './fr'
import { yearCardReflectionIT } from './it'
import { yearCardReflectionTR } from './tr'
import type { YearCardReflectionTexts } from './types'

export type { YearCardReflectionTexts }

export const YEAR_CARD_REFLECTION: Record<Language, YearCardReflectionTexts> = {
  de: yearCardReflectionDE,
  en: yearCardReflectionEN,
  es: yearCardReflectionES,
  it: yearCardReflectionIT,
  fr: yearCardReflectionFR,
  tr: yearCardReflectionTR,
}

/** The worked example of the method section: a birthday on 14 March, for the year 2027. */
export const METHOD_EXAMPLE = { day: 14, month: 3, year: 2027 } as const

/**
 * The values of the method section's first "differ" item ({ourSteps} {ourCard} {digitSteps}
 * {digitCard}): our calculation of METHOD_EXAMPLE beside the plain digit sum other calculators
 * use (1 + 4 + 3 + 2 + 0 + 2 + 7 = 19). `names` = card names by id.
 */
export function methodExample(names: readonly string[]) {
  const { day, month, year } = METHOD_EXAMPLE
  const digits = `${day}${month}${year}`.split('').map(Number)
  let digitTotal = digits.reduce((sum, d) => sum + d, 0)
  const digitSteps = [`${digits.join(' + ')} = ${digitTotal}`]
  while (digitTotal > 22) {
    const next = String(digitTotal)
      .split('')
      .reduce((sum, d) => sum + Number(d), 0)
    digitSteps.push(`${String(digitTotal).split('').join(' + ')} = ${next}`)
    digitTotal = next
  }
  return {
    ourSteps: yearCardSteps(day, month, year),
    ourCard: names[yearCard(day, month, year)] ?? '',
    digitSteps: digitSteps.join(' → '),
    digitCard: names[digitTotal === 22 ? 0 : digitTotal] ?? '',
  }
}

/** Replaces {placeholders} with `vars`; an unknown one stays as it is. */
export function fillReflection(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => vars[key] ?? match)
}
