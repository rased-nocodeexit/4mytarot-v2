/**
 * Internal-link graph for the 78 cards — shared by the React pages and by
 * scripts/prerender-db-pages.ts so the links a crawler sees in the static snapshot are
 * the same ones a visitor gets after hydration.
 *
 * Why it exists: ~1,300 of the 1,872 card articles had no inbound link at all, and every
 * lexicon entry had exactly one (the index). Google reports pages like that as
 * "Discovered – currently not indexed". Each card page now links to its siblings along
 * three axes: the same card in the other life areas, its lexicon entry, and nearby cards
 * of the same suit — so every article is reachable from several others.
 *
 * Pure module: relative imports only, no React, no Supabase.
 */
import type { Language } from '../i18n/types'
import { lexiconTitle } from './seoMeta'

export const CARD_CONTEXTS = ['love', 'career', 'spirituality', 'decision'] as const
export type CardContext = (typeof CARD_CONTEXTS)[number]

export type CardSuit = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'
export const CARD_SUITS: CardSuit[] = ['major', 'wands', 'cups', 'swords', 'pentacles']

/** Card ids per suit, in deck order (0-21 major, then 14 per minor suit). */
const SUIT_RANGES: Record<CardSuit, [number, number]> = {
  major: [0, 21],
  wands: [22, 35],
  cups: [36, 49],
  swords: [50, 63],
  pentacles: [64, 77],
}

export function suitOf(cardId: number): CardSuit {
  for (const suit of CARD_SUITS) {
    const [from, to] = SUIT_RANGES[suit]
    if (cardId >= from && cardId <= to) return suit
  }
  return 'major'
}

export function cardIdsOfSuit(suit: CardSuit): number[] {
  const [from, to] = SUIT_RANGES[suit]
  return Array.from({ length: to - from + 1 }, (_, i) => from + i)
}

/** Previous/next card in deck order, wrapping around (the Fool follows the King of Pentacles). */
export function adjacentCardIds(cardId: number): { prev: number; next: number } {
  return { prev: (cardId + 77) % 78, next: (cardId + 1) % 78 }
}

/**
 * `count` cards of the same suit closest to `cardId` (excluding prev/next, which are
 * linked separately), alternating after/before so each card gets a different set and
 * links spread evenly across the suit instead of piling onto its first cards.
 */
export function relatedCardIds(cardId: number, count = 4): number[] {
  const ids = cardIdsOfSuit(suitOf(cardId))
  const { prev, next } = adjacentCardIds(cardId)
  const skip = new Set([cardId, prev, next])
  const idx = ids.indexOf(cardId)
  const out: number[] = []
  for (let d = 2; out.length < count && d < ids.length; d++) {
    for (const j of [idx + d, idx - d]) {
      const id = ids[(j + ids.length) % ids.length]
      if (!skip.has(id) && !out.includes(id) && out.length < count) out.push(id)
    }
  }
  return out
}

/**
 * <title> of a lexicon entry. Built around the query people type ("Der Turm Tarot
 * Bedeutung") and the sections the page really has (see cardMeaningSections.ts).
 */
export function lexiconPageTitle(language: Language, card: string, cardId?: number): string {
  return lexiconTitle(language, card, cardId)
}

// ── Localized labels ────────────────────────────────────────────────────────

export const CONTEXT_LABELS: Record<Language, Record<CardContext, string>> = {
  de: { love: 'Liebe', career: 'Beruf', spirituality: 'Spiritualität', decision: 'Entscheidung' },
  en: { love: 'Love', career: 'Career', spirituality: 'Spirituality', decision: 'Decisions' },
  es: { love: 'Amor', career: 'Trabajo', spirituality: 'Espiritualidad', decision: 'Decisiones' },
  it: { love: 'Amore', career: 'Lavoro', spirituality: 'Spiritualità', decision: 'Decisioni' },
  fr: { love: 'Amour', career: 'Carrière', spirituality: 'Spiritualité', decision: 'Décisions' },
  tr: { love: 'Aşk', career: 'Kariyer', spirituality: 'Maneviyat', decision: 'Kararlar' },
}

export const SUIT_LABELS: Record<Language, Record<CardSuit, string>> = {
  de: { major: 'Große Arkana', wands: 'Stäbe', cups: 'Kelche', swords: 'Schwerter', pentacles: 'Münzen' },
  en: { major: 'Major Arcana', wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' },
  es: { major: 'Arcanos Mayores', wands: 'Bastos', cups: 'Copas', swords: 'Espadas', pentacles: 'Oros' },
  it: { major: 'Arcani Maggiori', wands: 'Bastoni', cups: 'Coppe', swords: 'Spade', pentacles: 'Denari' },
  fr: { major: 'Arcanes Majeurs', wands: 'Bâtons', cups: 'Coupes', swords: 'Épées', pentacles: 'Deniers' },
  tr: { major: 'Büyük Arkana', wands: 'Asalar', cups: 'Kupalar', swords: 'Kılıçlar', pentacles: 'Tılsımlar' },
}

export interface CardLinkLabels {
  /** "{card} in other areas of life" */
  otherContexts: (card: string) => string
  /** "{card} in love" — anchor text for an article link */
  inContext: (card: string, context: CardContext) => string
  /** "{card} – meaning in the tarot lexicon" */
  lexiconEntry: (card: string) => string
  /** "{card} combined with other cards" — link to the card on its combinations page */
  combinations: (card: string) => string
  /** "More {suit} cards" */
  sameSuit: (suit: string) => string
  previous: string
  next: string
  allCardArticles: string
  lexicon: string
  home: string
  guide: string
  /** Lexicon section headings (core / reflection / questions / delimitation). */
  layers: { core: string; reflection: string; questions: string; delimitation: string }
  /** Suffix for lexicon page titles: "{card} – {lexiconTitleSuffix}". */
  lexiconTitleSuffix: string
}

export const CARD_LINK_LABELS: Record<Language, CardLinkLabels> = {
  de: {
    otherContexts: (c) => `${c} in anderen Lebensbereichen`,
    inContext: (c, ctx) =>
      ({ love: `${c} in der Liebe`, career: `${c} im Beruf`, spirituality: `${c} spirituell`, decision: `${c} bei Entscheidungen` })[ctx],
    lexiconEntry: (c) => `${c}: Bedeutung im Tarot-Lexikon`,
    combinations: (c) => `${c} in Kombination mit anderen Karten`,
    sameSuit: (s) => `Weitere Karten: ${s}`,
    previous: 'Vorherige Karte',
    next: 'Nächste Karte',
    allCardArticles: 'Alle Tarotkarten-Bedeutungen',
    lexicon: 'Tarot-Lexikon',
    home: 'Startseite',
    guide: 'Ratgeber',
    layers: { core: 'Kernbedeutung', reflection: 'Reflexion', questions: 'Typische Fragen', delimitation: 'Abgrenzung' },
    lexiconTitleSuffix: 'Tarot Bedeutung',
  },
  en: {
    otherContexts: (c) => `${c} in other areas of life`,
    inContext: (c, ctx) =>
      ({ love: `${c} in love`, career: `${c} for career`, spirituality: `${c} spiritual meaning`, decision: `${c} in decisions` })[ctx],
    lexiconEntry: (c) => `${c}: meaning in the tarot lexicon`,
    combinations: (c) => `${c} combined with other cards`,
    sameSuit: (s) => `More cards: ${s}`,
    previous: 'Previous card',
    next: 'Next card',
    allCardArticles: 'All tarot card meanings',
    lexicon: 'Tarot lexicon',
    home: 'Home',
    guide: 'Guide',
    layers: { core: 'Core meaning', reflection: 'Reflection', questions: 'Typical questions', delimitation: 'What it does not mean' },
    lexiconTitleSuffix: 'Tarot Card Meaning',
  },
  es: {
    otherContexts: (c) => `${c} en otros ámbitos de la vida`,
    inContext: (c, ctx) =>
      ({ love: `${c} en el amor`, career: `${c} en el trabajo`, spirituality: `${c} en lo espiritual`, decision: `${c} en las decisiones` })[ctx],
    lexiconEntry: (c) => `${c}: significado en el léxico del tarot`,
    combinations: (c) => `${c} en combinación con otras cartas`,
    sameSuit: (s) => `Más cartas: ${s}`,
    previous: 'Carta anterior',
    next: 'Carta siguiente',
    allCardArticles: 'Todos los significados de las cartas',
    lexicon: 'Léxico del tarot',
    home: 'Inicio',
    guide: 'Guía',
    layers: { core: 'Significado central', reflection: 'Reflexión', questions: 'Preguntas típicas', delimitation: 'Lo que no significa' },
    lexiconTitleSuffix: 'Significado en el tarot',
  },
  it: {
    otherContexts: (c) => `${c} in altri ambiti della vita`,
    inContext: (c, ctx) =>
      ({ love: `${c} in amore`, career: `${c} nel lavoro`, spirituality: `${c} nella spiritualità`, decision: `${c} nelle decisioni` })[ctx],
    lexiconEntry: (c) => `${c}: significato nel lessico dei tarocchi`,
    combinations: (c) => `${c} in combinazione con altre carte`,
    sameSuit: (s) => `Altre carte: ${s}`,
    previous: 'Carta precedente',
    next: 'Carta successiva',
    allCardArticles: 'Tutti i significati delle carte',
    lexicon: 'Lessico dei tarocchi',
    home: 'Home',
    guide: 'Guida',
    layers: { core: 'Significato centrale', reflection: 'Riflessione', questions: 'Domande tipiche', delimitation: 'Cosa non significa' },
    lexiconTitleSuffix: 'significato nei tarocchi',
  },
  fr: {
    otherContexts: (c) => `${c} dans les autres domaines de la vie`,
    inContext: (c, ctx) =>
      ({ love: `${c} en amour`, career: `${c} au travail`, spirituality: `${c} et spiritualité`, decision: `${c} et décisions` })[ctx],
    lexiconEntry: (c) => `${c} : signification dans le lexique du tarot`,
    combinations: (c) => `${c} en combinaison avec d'autres cartes`,
    sameSuit: (s) => `Autres cartes : ${s}`,
    previous: 'Carte précédente',
    next: 'Carte suivante',
    allCardArticles: 'Toutes les significations des cartes',
    lexicon: 'Lexique du tarot',
    home: 'Accueil',
    guide: 'Guide',
    layers: { core: 'Signification essentielle', reflection: 'Réflexion', questions: 'Questions typiques', delimitation: 'Ce qu’elle ne signifie pas' },
    lexiconTitleSuffix: 'Signification au Tarot',
  },
  tr: {
    otherContexts: (c) => `${c} hayatın diğer alanlarında`,
    inContext: (c, ctx) =>
      ({ love: `${c} aşkta`, career: `${c} kariyerde`, spirituality: `${c} maneviyatta`, decision: `${c} kararlarda` })[ctx],
    lexiconEntry: (c) => `${c}: tarot sözlüğündeki anlamı`,
    combinations: (c) => `${c} ile kart kombinasyonları`,
    sameSuit: (s) => `Diğer kartlar: ${s}`,
    previous: 'Önceki kart',
    next: 'Sonraki kart',
    allCardArticles: 'Tüm tarot kartı anlamları',
    lexicon: 'Tarot sözlüğü',
    home: 'Ana Sayfa',
    guide: 'Rehber',
    layers: { core: 'Temel anlam', reflection: 'Yansıma', questions: 'Tipik sorular', delimitation: 'Ne anlama gelmez' },
    lexiconTitleSuffix: 'Tarot Kartı Anlamı',
  },
}
