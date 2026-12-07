/**
 * Copy of the tarot birth card page (/de/tarot-geburtskarte/ …), per language; the texts live
 * in ./birthCard/<lang>.ts. Card names are never typed into the copy: `{c0}` … `{c21}` are
 * replaced with the deck's own names at render time (fillBirthCard), so the page always
 * matches the lexicon ("Die Mässigkeit", "Temperance", "La Templanza").
 *
 * The calculation itself: src/core/utils/birthCard.ts.
 */
import type { Language } from '../i18n/types'
import { de } from './birthCard/de'
import { en } from './birthCard/en'
import { es } from './birthCard/es'
import { fr } from './birthCard/fr'
import { it } from './birthCard/it'
import { tr } from './birthCard/tr'

export interface BirthCardCopy {
  title: string
  description: string
  h1: string
  lead: string
  /** Anchor text of links to this page from other pages. */
  linkLabel: string
  form: { day: string; month: string; year: string; submit: string }
  result: {
    overline: string
    /** Role labels above a card. `both`: one card that is personality and soul card at once. */
    personality: string
    soul: string
    both: string
    /** The Wheel of Fortune in the 19 → 10 → 1 constellation. */
    middle: string
    calc: string
    again: string
    /** "{card} im Tarot-Lexikon" */
    lexicon: string
    yearCard: string
    reading: string
  }
  howTitle: string
  how: string[]
  example: string
  termsTitle: string
  terms: { term: string; text: string }[]
  tableTitle: string
  tableIntro: string
  tableHead: { number: string; personality: string; soul: string }
  tableNote: string
  listTitle: string
  listIntro: string
  /** One text per Major Arcana card as a birth card (index = card id 0-21), 60-110 words. */
  cards: string[]
  useTitle: string
  use: string[]
  faq: { q: string; a: string }[]
}

export const BIRTH_CARD_COPY: Record<Language, BirthCardCopy> = { de, en, es, it, fr, tr }

/** Replaces `{c0}` … `{c21}` with the card names and `{card}` with `card`. */
export function fillBirthCard(text: string, names: readonly string[], card?: string): string {
  return text.replace(/\{c(\d{1,2})\}/g, (match, id: string) => names[Number(id)] ?? match).replace(/\{card\}/g, card ?? '')
}
