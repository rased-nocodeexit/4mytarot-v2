import type { CoverageLanguage } from './coverage'

export const DEBUG_PATH = '/admin/tarot-debug/'

/** Debugger URL for a card (+ language); the matrix links here (v1 ?card=). */
export function debugHref(cardId: number, lang?: CoverageLanguage) {
  return lang ? `${DEBUG_PATH}?card=${cardId}&lang=${lang}` : `${DEBUG_PATH}?card=${cardId}`
}

/** ?card= → a valid card id (default 0). */
export function parseCardParam(value: string | undefined, deckSize: number): number {
  if (!value || !/^\d{1,2}$/.test(value)) return 0
  const id = Number(value)
  return id < deckSize ? id : 0
}

/** ?lang= → one of the six languages (default de). */
export function parseLangParam(value: string | undefined, languages: readonly CoverageLanguage[]): CoverageLanguage {
  return languages.find((l) => l === value) ?? 'de'
}
