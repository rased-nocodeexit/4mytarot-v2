/**
 * Copy of the love tarot page (/de/liebestarot/ …), per language; the texts live in
 * ./loveTarot/<lang>.ts. `{c0}` … `{c77}` are replaced with the deck's own card names at
 * render time (fillCardNames), so the page always matches the lexicon.
 *
 * Tone rule for this page: reflection, never prediction. No text promises that somebody comes
 * back, gets in touch or stays, and none claims to know what another person feels.
 */
import type { Language } from '../i18n/types'
import { de } from './loveTarot/de'
import { en } from './loveTarot/en'
import { es } from './loveTarot/es'
import { fr } from './loveTarot/fr'
import { it } from './loveTarot/it'
import { tr } from './loveTarot/tr'

/**
 * The cards of the "most important love cards" section, in display order: The Lovers, Two of
 * Cups, Ace of Cups, The Empress, Ten of Cups, Knight of Cups, Four of Wands, The Star, The
 * Hermit, The Devil, Three of Swords, The Tower. `cardNotes` of the copy runs parallel.
 */
export const LOVE_CARD_IDS = [6, 37, 36, 3, 45, 47, 25, 17, 9, 15, 52, 16] as const

export interface LoveTarotCopy {
  title: string
  description: string
  h1: string
  lead: string
  /** Anchor text of links to this page from other pages. */
  linkLabel: string
  tool: {
    prompt: string
    one: string
    three: string
    drawing: string
    again: string
    /** Overline of a single drawn card. */
    single: string
    /** The three positions of the three-card draw: you, the connection, a next step. */
    positions: [string, string, string]
    /** Label above the question that goes with a card. */
    reflect: string
    /** One question per position, and the one for a single card. */
    questions: [string, string, string]
    singleQuestion: string
    reading: string
  }
  howTitle: string
  how: string[]
  situationsTitle: string
  questionsLabel: string
  /** Singles, couples, "what does he / she feel". */
  situations: { title: string; text: string[]; questions: string[] }[]
  cardsTitle: string
  cardsIntro: string
  cardNotes: string[]
  moreTitle: string
  more: Record<'yesNo' | 'loveCross' | 'zodiac' | 'compatibility', { title: string; text: string }>
  limitsTitle: string
  limitsText: string
  cta: string
  faq: { q: string; a: string }[]
}

export const LOVE_TAROT_COPY: Record<Language, LoveTarotCopy> = { de, en, es, it, fr, tr }

/** Replaces `{c0}` … `{c77}` with the card names. */
export function fillCardNames(text: string, names: readonly string[]): string {
  return text.replace(/\{c(\d{1,2})\}/g, (match, id: string) => names[Number(id)] ?? match)
}
