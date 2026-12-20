import type { Lang } from '@/content/types';

/**
 * Each language's own quotation marks (the website's src/core/i18n/quotes.ts). French keeps its
 * spaces inside the guillemets, non-breaking so a line never starts with a lone mark.
 */
const QUOTE_MARKS: Record<Lang, readonly [open: string, close: string]> = {
  de: ['„', '“'],
  en: ['“', '”'],
  es: ['«', '»'],
  it: ['«', '»'],
  fr: ['« ', ' »'],
  tr: ['“', '”'],
};

/** A quoted phrase with the language's own quotation marks. */
export function quoteText(lang: Lang, text: string): string {
  const [open, close] = QUOTE_MARKS[lang] ?? QUOTE_MARKS.en;
  return `${open}${text}${close}`;
}
