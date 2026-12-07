import 'server-only'
import { isBrokenArticleContent } from '@core/utils/articleContent'
import { looksGerman } from '@core/utils/looksGerman'
import { getDb } from '@/db/client'
import type { CardArticle, LexiconEntry } from '@/db/schemas/content'
import { loadCards } from '@/features/cards/server'
import type { Locale } from '@/routes/locales'
import { minArticleWords } from './article-ai'
import { publicPath, publicPathPattern } from './server'
import type { ArticleContext } from './slug'
import { META_RECOMMENDED, cardGroup, missingModules, wordCount } from './text'
import type { ArticlePageData, LexiconPageData, MatrixCell, RowIssue } from './types'

/** Admin read models (request time, never cached: called after requireAdminPage()). */

const CARD_IDS = Array.from({ length: 78 }, (_, i) => i)

function metaIssues(meta: string | null | undefined): RowIssue[] {
  if (!meta?.trim()) return ['meta_missing']
  return meta.length > META_RECOMMENDED ? ['meta_long'] : []
}

export async function loadLexiconPage(lang: Locale): Promise<LexiconPageData> {
  const [docs, cards] = await Promise.all([
    (await getDb())
      .collection<LexiconEntry>('lexiconEntries')
      .find(
        { lang },
        {
          projection: {
            cardId: 1, slug: 1, cardName: 1, isPublished: 1, indexable: 1, reviewedAt: 1, updatedAt: 1,
            metaDescription: 1, coreMeaning: 1, reflectionMeaning: 1,
          },
        },
      )
      .toArray(),
    loadCards(lang),
  ])
  const byCard = new Map(docs.map((d) => [d.cardId, d]))
  return {
    lang,
    urlPattern: publicPathPattern('lexicon', lang),
    rows: CARD_IDS.map((cardId) => {
      const d = byCard.get(cardId)
      const issues = d ? metaIssues(d.metaDescription) : []
      if (d && lang !== 'de' && looksGerman(`${d.coreMeaning} ${d.reflectionMeaning}`)) issues.push('german')
      return {
        cardId,
        group: cardGroup(cardId),
        name: cards.name(cardId) || d?.cardName || String(cardId),
        entry: d
          ? {
              id: d._id.toHexString(),
              slug: d.slug,
              cardName: d.cardName,
              isPublished: d.isPublished,
              indexable: d.indexable,
              reviewedAt: d.reviewedAt,
              updatedAt: d.updatedAt.toISOString(),
              url: publicPath('lexicon', lang, d.slug),
              issues,
            }
          : null,
      }
    }),
  }
}

export async function loadArticlesPage(lang: Locale, context: ArticleContext): Promise<ArticlePageData> {
  const db = await getDb()
  const col = db.collection<CardArticle>('cardArticles')
  const [docs, cards, matrix] = await Promise.all([
    col
      .find(
        { lang, context },
        {
          projection: {
            cardId: 1, slug: 1, cardName: 1, title: 1, content: 1, metaDescription: 1, isPublished: 1, indexable: 1,
            reviewedAt: 1, updatedAt: 1, reflectionQuestions: 1, notMeanings: 1, lifeSituations: 1, cardCombinations: 1,
          },
        },
      )
      .toArray(),
    loadCards(lang),
    loadMatrix(),
  ])
  const byCard = new Map(docs.map((d) => [d.cardId, d]))
  return {
    lang,
    context,
    matrix,
    urlPattern: publicPathPattern('cardArticle', lang),
    cardNames: CARD_IDS.map((id) => cards.name(id)),
    rows: CARD_IDS.map((cardId) => {
      const d = byCard.get(cardId)
      if (!d) return { cardId, name: cards.name(cardId), article: null }
      const words = wordCount(d.content)
      const modules = missingModules(d)
      const issues = metaIssues(d.metaDescription)
      if (modules) issues.push('modules')
      if (isBrokenArticleContent(d.content)) issues.push('broken')
      else if (words < minArticleWords(lang)) issues.push('short')
      if (lang !== 'de' && looksGerman(d.content.slice(0, 2000))) issues.push('german')
      return {
        cardId,
        name: d.cardName || cards.name(cardId),
        article: {
          id: d._id.toHexString(),
          slug: d.slug,
          cardName: d.cardName,
          title: d.title,
          isPublished: d.isPublished,
          indexable: d.indexable,
          reviewedAt: d.reviewedAt,
          updatedAt: d.updatedAt.toISOString(),
          url: publicPath('cardArticle', lang, d.slug),
          words,
          missingModules: modules,
          issues,
        },
      }
    }),
  }
}

/** Coverage per language × context (the matrix above the list). */
async function loadMatrix(): Promise<MatrixCell[]> {
  const empty = (field: string) => ({ $eq: [{ $size: { $ifNull: [`$${field}`, []] } }, 0] })
  const rows = await (await getDb())
    .collection<CardArticle>('cardArticles')
    .aggregate<{ _id: { lang: Locale; context: ArticleContext } } & Omit<MatrixCell, 'lang' | 'context'>>([
      {
        $group: {
          _id: { lang: '$lang', context: '$context' },
          total: { $sum: 1 },
          published: { $sum: { $cond: ['$isPublished', 1, 0] } },
          indexable: { $sum: { $cond: ['$indexable', 1, 0] } },
          reviewed: { $sum: { $cond: [{ $ne: [{ $ifNull: ['$reviewedAt', null] }, null] }, 1, 0] } },
          missingModules: {
            $sum: {
              $cond: [
                { $or: [empty('reflectionQuestions'), empty('notMeanings'), empty('lifeSituations'), empty('cardCombinations')] },
                1,
                0,
              ],
            },
          },
        },
      },
    ])
    .toArray()
  return rows.map(({ _id, ...rest }) => ({ ...rest, lang: _id.lang, context: _id.context }))
}
