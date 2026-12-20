/**
 * The localized "meaning" sections of a card page — upright, reversed, advice, love,
 * career, spirituality and yes/no — built from the hand-written card tables in
 * src/data/tarotTranslations (all six languages).
 *
 * Shared by LexikonDetail.tsx and scripts/prerender-db-pages.ts. The lexicon rows in the
 * database only carry four short layers (and, outside German, were stored in German), so
 * the pages were ~300 words and read as duplicates across languages. These sections add
 * the content people actually search for ("… tarot bedeutung umgekehrt", "… liebe",
 * "… ja nein") in the page's own language.
 *
 * Pure module: relative imports only.
 */
import type { Language } from '../i18n/types'
import type { TarotCardTranslation } from '../data/tarotTranslations/types'
import { TAROT_YES_NO, YES_NO_LABELS } from '../data/tarotYesNo'
import { yesNoReason } from '../data/yesNoReasons'

export interface CardMeaningSection {
  id: 'upright' | 'reversed' | 'advice' | 'love' | 'career' | 'spirituality' | 'yesno'
  heading: string
  paragraphs: string[]
}

const HEADINGS: Record<Language, (card: string) => Record<CardMeaningSection['id'], string>> = {
  de: (c) => ({
    upright: `${c} aufrecht – Bedeutung`,
    reversed: `${c} umgekehrt – Bedeutung`,
    advice: `Rat der Karte`,
    love: `${c} in der Liebe`,
    career: `${c} in Beruf und Finanzen`,
    spirituality: `${c} spirituell`,
    yesno: `${c}: Ja oder Nein?`,
  }),
  en: (c) => ({
    upright: `${c} upright meaning`,
    reversed: `${c} reversed meaning`,
    advice: `The card's advice`,
    love: `${c} in love`,
    career: `${c} in career and finances`,
    spirituality: `${c} spiritual meaning`,
    yesno: `${c}: yes or no?`,
  }),
  es: (c) => ({
    upright: `${c} al derecho: significado`,
    reversed: `${c} en posición invertida: significado`,
    advice: `El consejo de la carta`,
    love: `${c} en el amor`,
    career: `${c} en el trabajo y el dinero`,
    spirituality: `${c} en lo espiritual`,
    yesno: `${c}: ¿sí o no?`,
  }),
  it: (c) => ({
    upright: `${c} in posizione dritta: significato`,
    reversed: `${c} in posizione rovesciata: significato`,
    advice: `Il consiglio della carta`,
    love: `${c} in amore`,
    career: `${c} nel lavoro e nelle finanze`,
    spirituality: `${c} nella spiritualità`,
    yesno: `${c}: sì o no?`,
  }),
  fr: (c) => ({
    upright: `${c} à l'endroit : signification`,
    reversed: `${c} à l'envers : signification`,
    advice: `Le conseil de la carte`,
    love: `${c} en amour`,
    career: `${c} au travail et côté argent`,
    spirituality: `${c} et spiritualité`,
    yesno: `${c} : oui ou non ?`,
  }),
  tr: (c) => ({
    upright: `${c} kartının düz anlamı`,
    reversed: `${c} kartının ters anlamı`,
    advice: `Kartın tavsiyesi`,
    love: `${c} aşkta`,
    career: `${c} iş ve para konularında`,
    spirituality: `${c} kartının ruhsal anlamı`,
    yesno: `${c}: evet mi hayır mı?`,
  }),
}

/** The yes/no section heading ("The Star: yes or no?"). The card deep dives (content/cards) must not repeat it as their own h2. */
export const yesNoHeading = (language: Language, card: string): string => HEADINGS[language](card).yesno

/** Two distinct variants of a field (the tables hold up to six phrasings per field). */
function pick(field: string | string[] | undefined, count: number): string[] {
  if (!field) return []
  const list = (Array.isArray(field) ? field : [field]).filter(Boolean)
  // Variants 0 (direct) and 2 (reflective) read best together; fall back to what exists.
  const order = [0, 2, 1, 4, 5, 3].filter((i) => i < list.length)
  return order.slice(0, count).map((i) => list[i])
}

export function buildCardMeaningSections(
  cardId: number,
  language: Language,
  card: TarotCardTranslation
): CardMeaningSection[] {
  if (!card?.name) return []
  const h = HEADINGS[language](card.name)
  const answer = TAROT_YES_NO[cardId] ?? 'maybe'
  const sections: CardMeaningSection[] = [
    { id: 'upright', heading: h.upright, paragraphs: pick(card.upright, 3) },
    { id: 'reversed', heading: h.reversed, paragraphs: pick(card.reversed, 3) },
    { id: 'love', heading: h.love, paragraphs: pick(card.loveContext, 2) },
    { id: 'career', heading: h.career, paragraphs: pick(card.careerContext, 2) },
    { id: 'spirituality', heading: h.spirituality, paragraphs: pick(card.spiritualContext, 2) },
    { id: 'advice', heading: h.advice, paragraphs: pick(card.advice, 2) },
    {
      id: 'yesno',
      heading: h.yesno,
      paragraphs: [
        `${YES_NO_LABELS[language][answer]}. ${yesNoReason(language, cardId)}`,
      ],
    },
  ]
  return sections.filter((s) => s.paragraphs.length > 0)
}
