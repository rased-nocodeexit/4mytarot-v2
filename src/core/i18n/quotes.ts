import { DEFAULT_LANGUAGE, type Language } from './types'

/**
 * Each language's own quotation marks (same marks as quote() in src/features/spreads/copy.ts).
 * Small and dependency-free, so client components and the PDF generators can use it without
 * pulling in a copy module. All marks are in WinAnsi, so jsPDF's built-in fonts can draw them.
 */
export const QUOTE_MARKS: Record<Language, readonly [open: string, close: string]> = {
  de: ['„', '“'],
  en: ['“', '”'],
  es: ['«', '»'],
  it: ['«', '»'],
  fr: ['« ', ' »'],
  tr: ['“', '”'],
}

const marksFor = (language: string) => QUOTE_MARKS[language as Language] ?? QUOTE_MARKS[DEFAULT_LANGUAGE]

/** The opening mark alone (without the space French puts inside), e.g. for a decorative glyph. */
export const openingQuoteMark = (language: string) => marksFor(language)[0].trim()

/** A quoted phrase with the language's own quotation marks. */
export const quoteText = (language: string, text: string) => {
  const [open, close] = marksFor(language)
  return `${open}${text}${close}`
}
