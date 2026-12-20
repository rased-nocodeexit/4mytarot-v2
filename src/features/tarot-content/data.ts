import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { CARD_CONTEXTS, type CardContext } from '@core/utils/cardLinks'
import { looksGerman } from '@core/utils/looksGerman'
import { plainText } from '@core/utils/seoMeta'
import { loadCards } from '@/features/cards/server'
import type { Locale } from '@/routes/locales'
import { TAGS, getCardArticle, listCardArticles, type CardArticleView } from '@/server/content'

/**
 * Data for the tarot content pages (card articles, combinations, guides). Everything is
 * cached ('use cache') and returns plain serialisable objects.
 */

export interface CardCombination {
  cardId: number
  cardName: string
  description: string
}

/** Stored combinations are loose JSON; keep only well-formed entries. */
export function parseCombinations(list: Record<string, unknown>[] | null | undefined): CardCombination[] {
  return (list ?? []).flatMap((c) => {
    const cardId = Number(c.cardId)
    const description = typeof c.description === 'string' ? c.description.trim() : ''
    if (!Number.isInteger(cardId) || cardId < 0 || cardId > 77 || !description) return []
    return [{ cardId, cardName: typeof c.cardName === 'string' ? c.cardName : '', description }]
  })
}

// ---- Card article ----------------------------------------------------------------------

export type CardArticleData = CardArticleView

/**
 * One card × life-area article. The hand-checked rewrites in content/article-fixes (v1
 * utils/articleFixes) are written into the database by scripts/migrate/content.ts, so the
 * page, sitemap and admin all read the same text.
 */
export async function loadCardArticle(locale: Locale, slug: string): Promise<CardArticleData | null> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles, TAGS.cardArticle(locale, slug))
  return getCardArticle(locale, slug)
}

// ---- Card combinations (v1 hooks/useCardCombinations) ---------------------------------

export interface CardWithCombinations {
  cardId: number
  cardName: string
  slug: string
  context: CardContext
  combinations: CardCombination[]
}

/**
 * Every card that has combinations in any life area, combinations de-duplicated by card.
 * Card names come from the card tables (the stored names are often German or garbled).
 * Outside German, a row whose combination texts are German is skipped as a whole.
 * The love article comes first, so "view interpretation" points at it when it has any.
 */
export async function loadCombinations(locale: Locale): Promise<CardWithCombinations[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles)
  const [articles, cards] = await Promise.all([listCardArticles(locale), loadCards(locale)])
  const name = (id: number, stored: string) => cards.name(id) || stored
  const order = (c: string) => CARD_CONTEXTS.indexOf(c as CardContext)
  const sorted = [...articles].sort((a, b) => a.cardId - b.cardId || order(a.context) - order(b.context))

  const byCard = new Map<number, CardWithCombinations>()
  for (const article of sorted) {
    const combinations = parseCombinations(article.cardCombinations)
    if (!combinations.length) continue
    if (locale !== 'de' && looksGerman(combinations.map((c) => c.description).join(' '))) continue
    let card = byCard.get(article.cardId)
    if (!card) {
      card = {
        cardId: article.cardId,
        cardName: name(article.cardId, article.cardName),
        slug: article.slug,
        context: article.context as CardContext,
        combinations: [],
      }
      byCard.set(article.cardId, card)
    }
    for (const combo of combinations) {
      if (!card.combinations.some((c) => c.cardId === combo.cardId)) {
        card.combinations.push({ ...combo, cardName: name(combo.cardId, combo.cardName) })
      }
    }
  }
  return [...byCard.values()]
}

// ---- Guide long-form FAQ ------------------------------------------------------------

/**
 * v1 gave the beginner guide five more questions (translation keys <key>.q / <key>.a); the deck
 * question is left out, the long-form FAQ answers it (client request, 19 Dec 2026). They
 * follow the long-form FAQ, which is the last section of every language's text.
 */
export const GUIDE_EXTRA_FAQ: Record<string, string[]> = {
  'tarot-fuer-anfaenger': ['interpret', 'reversed', 'daily', 'online'].map((id) => `guide.article.beginners.faq.${id}`),
}

/** The heading every guide in content/guides uses for its FAQ block. */
const FAQ_HEADINGS: Record<Locale, string> = {
  de: 'häufige fragen',
  en: 'frequently asked questions',
  es: 'preguntas frecuentes',
  it: 'domande frequenti',
  fr: 'questions fréquentes',
  tr: 'sık sorulan sorular',
}

/**
 * The visible FAQ of a guide's long-form text ("## Häufige Fragen" followed by "### question"
 * + answer paragraphs), for FAQPage structured data that matches the page exactly.
 */
export function extractFaq(markdown: string, locale: Locale): { question: string; answer: string }[] {
  const items: { question: string; answer: string[] }[] = []
  let inFaq = false
  for (const raw of markdown.split('\n')) {
    const line = raw.trim()
    const h2 = line.match(/^##\s+(.+)$/)
    if (h2) {
      inFaq = h2[1].trim().toLocaleLowerCase(locale) === FAQ_HEADINGS[locale]
      continue
    }
    if (!inFaq) continue
    const h3 = line.match(/^###\s+(.+)$/)
    if (h3) items.push({ question: plainText(h3[1]), answer: [] })
    else if (line && items.length) items[items.length - 1].answer.push(line)
  }
  return items
    .map((i) => ({ question: i.question, answer: plainText(i.answer.join('\n')) }))
    .filter((i) => i.question && i.answer)
}
