/**
 * "<Card> as feelings" for the lexicon entries: people ask "what does this person feel for me?"
 * and "<card> reversed as feelings". Two sources, read in this order:
 *
 * 1. the feelings section of the card's long-form text (content/cards/<lang>/<card>.md). It always
 *    has two paragraphs, upright and reversed (checked by cardFeelings.test.ts). The page shows it
 *    as its own section near the top, so it is taken out of the long-form text.
 * 2. the short texts in this folder, for cards that have no long-form text yet (Turkish, two French).
 *
 * A card with neither gets no section. Pure module.
 */
import type { Language } from '../../i18n/types'
import { feelingsFR } from './fr'
import { feelingsTR } from './tr'
import type { CardFeelings, CardFeelingsTexts } from './types'

export type { CardFeelings, CardFeelingsTexts }

export const FEELINGS_TEXTS: Partial<Record<Language, CardFeelingsTexts>> = { fr: feelingsFR, tr: feelingsTR }

interface FeelingsLabels {
  heading: (card: string) => string
  upright: string
  reversed: string
}

/** Section headings. `heading` is also how the section is recognised in the long-form texts. */
export const FEELINGS_LABELS: Record<Language, FeelingsLabels> = {
  de: { heading: (c) => `${c} als Gefühle`, upright: 'Aufrecht: Gefühle', reversed: 'Umgekehrt: Gefühle' },
  en: { heading: (c) => `${c} as feelings`, upright: 'Upright as feelings', reversed: 'Reversed as feelings' },
  es: { heading: (c) => `${c} como sentimientos`, upright: 'Al derecho: sentimientos', reversed: 'Invertida: sentimientos' },
  it: { heading: (c) => `${c} come sentimenti`, upright: 'Dritta: sentimenti', reversed: 'Rovesciata: sentimenti' },
  fr: { heading: (c) => `${c} en sentiments`, upright: 'À l’endroit : sentiments', reversed: 'À l’envers : sentiments' },
  tr: { heading: (c) => `${c} duygular olarak`, upright: 'Düz: duygular', reversed: 'Ters: duygular' },
}

export interface FeelingsSection extends CardFeelings {
  heading: string
  note?: string
}

/** Takes the feelings section out of a long-form text; `rest` is the text without it. */
export function splitFeelings(language: Language, markdown: string): { feelings: FeelingsSection | null; rest: string } {
  const suffix = FEELINGS_LABELS[language].heading('').trim()
  const sections = markdown.replace(/\r\n/g, '\n').split(/^(?=## )/m)
  const index = sections.findIndex((s) => s.startsWith('## ') && s.split('\n', 1)[0].trimEnd().endsWith(suffix))
  if (index < 0) return { feelings: null, rest: markdown }
  const [title, ...body] = sections[index].split('\n')
  const paragraphs = body.join('\n').trim().split(/\n{2,}/)
  // Any other shape stays where it is: the page must never lose or mislabel a paragraph.
  if (paragraphs.length !== 2) return { feelings: null, rest: markdown }
  return {
    feelings: { heading: title.slice(3).trim(), upright: paragraphs[0], reversed: paragraphs[1] },
    rest: sections.filter((_, i) => i !== index).join(''),
  }
}

/** The short text of a card without a long-form feelings section. */
export function shortFeelings(language: Language, cardId: number, cardName: string): FeelingsSection | null {
  const texts = FEELINGS_TEXTS[language]
  const card = texts?.cards[cardId]
  return texts && card ? { heading: FEELINGS_LABELS[language].heading(cardName), ...card, note: texts.note } : null
}
