import 'server-only'
import { cache } from 'react'
import { getCardTranslation, loadTarotTranslations } from '@core/data/tarotTranslations'
import type { TarotCardTranslation } from '@core/data/tarotTranslations'
import { CARD_CONTEXTS, type CardContext } from '@core/utils/cardLinks'
import { cardArticleTeaser } from '@core/utils/seoMeta'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { listCardArticles, listLexicon } from '@/server/content'

/**
 * Card texts (names, keywords, upright/reversed variants …) from the v1 tables in
 * src/core/data/tarotTranslations. Loaded once per locale per process.
 */
export const loadCards = cache(async (locale: Locale) => {
  await loadTarotTranslations(locale)
  return {
    card: (cardId: number): TarotCardTranslation => getCardTranslation(cardId, locale),
    name: (cardId: number): string => getCardTranslation(cardId, locale).name,
  }
})

export interface CardLinkIndex {
  lexicon: Map<number, { href: string; name: string }>
  articles: Map<string, { href: string; teaser: string; indexable: boolean }>
}

/** Where every card's lexicon entry and life-area articles live in this locale. */
export const getCardLinkIndex = cache(async (locale: Locale): Promise<CardLinkIndex> => {
  const [lexicon, articles, cards] = await Promise.all([listLexicon(locale), listCardArticles(locale), loadCards(locale)])
  const index: CardLinkIndex = { lexicon: new Map(), articles: new Map() }
  for (const e of lexicon) {
    index.lexicon.set(e.cardId, { href: href(locale, { key: 'lexiconEntry', slug: e.slug }), name: cards.name(e.cardId) || e.cardName })
  }
  for (const a of articles) {
    index.articles.set(`${a.cardId}:${a.context}`, {
      href: href(locale, { key: 'cardArticle', slug: a.slug }),
      teaser: cardArticleTeaser(locale, cards.name(a.cardId) || a.cardName, a.context as CardContext, a.metaDescription),
      indexable: a.indexable,
    })
  }
  return index
})

export function articleLink(index: CardLinkIndex, cardId: number, context: CardContext) {
  return index.articles.get(`${cardId}:${context}`) ?? null
}

export { CARD_CONTEXTS }
