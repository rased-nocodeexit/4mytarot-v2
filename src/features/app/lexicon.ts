/**
 * GET /api/app/v1/lexicon/<lang>/<cardId>: one card's lexicon entry as the website's lexicon page
 * builds it (src/app/[lang]/(site)/lexicon/[slug]/page.tsx), as plain structured text:
 *
 *   sections   the meaning sections of the card tables (@core/utils/cardMeaningSections:
 *              upright, reversed, love, career, spirituality, advice, yes/no)
 *   feelings   "<card> as feelings" (from the deep dive, else @core/data/cardFeelings)
 *   layers     the lexicon row's core meaning, reflection, typical questions and delimitation
 *              (Mongo `lexiconEntries`; hidden outside German while still German, as on the page)
 *   deepDive   the long-form text content/cards/<lang>/<card>.md as blocks (@core/utils/markdownBlocks)
 *
 * The short card data (name, keywords, short meanings) is already in content/<lang>; this is the
 * long read. Pure: the caller passes the DB row and the long-form file.
 */
import { createHash } from 'node:crypto'
import { shortFeelings, splitFeelings } from '@core/data/cardFeelings'
import { reversedKeywords } from '@core/data/reversedKeywords'
import { cardImages } from '@core/data/tarotCardImages'
import { cardFileKey } from '@core/data/tarotCardKeys'
import { getLocalizedSuitElement, tarotDeck } from '@core/data/tarotDeck'
import type { TarotCardTranslation } from '@core/data/tarotTranslations/types'
import { TAROT_YES_NO, YES_NO_LABELS, type YesNo } from '@core/data/tarotYesNo'
import { buildCardMeaningSections, type CardMeaningSection } from '@core/utils/cardMeaningSections'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { otherNamesLine } from '@core/utils/cardNumerals'
import { looksGerman } from '@core/utils/looksGerman'
import { markdownBlocks, type MarkdownBlock } from '@core/utils/markdownBlocks'
import type { Locale } from '@/routes/locales'

export const APP_LEXICON_SCHEMA = 1

export interface LexiconRow {
  slug: string
  coreMeaning: string
  reflectionMeaning: string
  typicalQuestions: string[]
  delimitation: string
  updatedAt: string
}

export interface AppLexiconEntry {
  version: string
  schema: number
  lang: Locale
  cardId: number
  key: string
  name: string
  /** "Also known as …" line, or null. */
  otherNames: string | null
  arcana: 'major' | 'minor'
  suit: 'wands' | 'cups' | 'swords' | 'pentacles' | null
  image: string
  element: string
  yesNo: { answer: YesNo; label: string }
  keywords: { upright: string[]; reversed: string[] }
  sections: CardMeaningSection[]
  feelings: { heading: string; upright: string; reversed: string; note?: string } | null
  /** Null without a published lexicon row in this language. Empty layers are left out. */
  layers: {
    core?: { title: string; text: string }
    reflection?: { title: string; text: string }
    questions?: { title: string; items: string[] }
    delimitation?: { title: string; text: string }
  } | null
  /** Null when the card has no long-form text in this language. */
  deepDive: { title: string; blocks: MarkdownBlock[] } | null
  /** Website path of the lexicon page (prefix the site origin), or null without a lexicon row. */
  path: string | null
}

export interface LexiconInput {
  lang: Locale
  cardId: number
  card: TarotCardTranslation
  englishName: string
  row: LexiconRow | null
  /** Website path of the entry (href of the lexicon page), when the row exists. */
  path: string | null
  longform: { meta: Record<string, string>; markdown: string } | null
}

export function buildAppLexicon(input: LexiconInput): AppLexiconEntry {
  const { lang, cardId, card, row } = input
  const deck = tarotDeck[cardId]
  const name = card.name.trim()
  const L = CARD_LINK_LABELS[lang]
  const answer = TAROT_YES_NO[cardId]
  // Outside German, database layers that are still German are hidden (the page's looksGerman guard).
  const show = (text: string | null | undefined): text is string => !!text?.trim() && (lang === 'de' || !looksGerman(text))
  const split = input.longform ? splitFeelings(lang, input.longform.markdown) : null
  const feelings = split?.feelings ?? shortFeelings(lang, cardId, name)
  const blocks = split ? markdownBlocks(split.rest) : []

  const layers: NonNullable<AppLexiconEntry['layers']> = {}
  if (row) {
    if (show(row.coreMeaning)) layers.core = { title: L.layers.core, text: row.coreMeaning.trim() }
    if (show(row.reflectionMeaning)) layers.reflection = { title: L.layers.reflection, text: row.reflectionMeaning.trim() }
    const questions = row.typicalQuestions.map((q) => q.trim()).filter(Boolean)
    if (questions.length && show(questions.join(' '))) layers.questions = { title: L.layers.questions, items: questions }
    if (show(row.delimitation)) layers.delimitation = { title: L.layers.delimitation, text: row.delimitation.trim() }
  }

  const body = {
    schema: APP_LEXICON_SCHEMA,
    lang,
    cardId,
    key: cardFileKey(cardId),
    name,
    otherNames: otherNamesLine(lang, cardId, input.englishName),
    arcana: deck.suit === 'major' ? ('major' as const) : ('minor' as const),
    suit: deck.suit === 'major' ? null : deck.suit,
    image: cardImages[cardId],
    element: getLocalizedSuitElement(deck.suit, lang),
    yesNo: { answer, label: YES_NO_LABELS[lang][answer] },
    keywords: { upright: card.keywords.map((k) => k.trim()).filter(Boolean), reversed: reversedKeywords(lang, cardId) },
    sections: buildCardMeaningSections(cardId, lang, card),
    feelings: feelings ? { heading: feelings.heading, upright: feelings.upright, reversed: feelings.reversed, ...(feelings.note ? { note: feelings.note } : {}) } : null,
    layers: row ? layers : null,
    deepDive: blocks.length ? { title: input.longform?.meta.tocLabel ?? `${name} – ${L.lexiconTitleSuffix}`, blocks } : null,
    path: input.path,
  }
  return { version: createHash('sha256').update(JSON.stringify({ ...body, updatedAt: row?.updatedAt ?? null })).digest('hex').slice(0, 16), ...body }
}
