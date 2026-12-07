/** Client-safe shapes of the seo admin pages (plain data passed from server to client). */
import type { Locale } from '@/routes/locales'
import type { CardCombination } from './article-ai'
import type { ArticleContext } from './slug'
import type { CardGroup } from './text'

export interface PolicyFields {
  isPublished: boolean
  indexable: boolean
  reviewedAt: string | Date | null
}

/** Quality hints shown next to a row. */
export type RowIssue = 'meta_missing' | 'meta_long' | 'german' | 'modules' | 'broken' | 'short'

export interface LexiconRow {
  cardId: number
  group: CardGroup
  /** Localised card name from the v1 card tables (what v1 showed). */
  name: string
  entry: (PolicyFields & { id: string; slug: string; cardName: string; updatedAt: string; url: string; issues: RowIssue[] }) | null
}

export interface LexiconPageData {
  lang: Locale
  rows: LexiconRow[]
  /** Public path with "{slug}" (slug preview in the editor). */
  urlPattern: string
}

export interface ArticleRow {
  cardId: number
  name: string
  article:
    | (PolicyFields & {
        id: string
        slug: string
        cardName: string
        title: string
        updatedAt: string
        url: string
        words: number
        missingModules: boolean
        issues: RowIssue[]
      })
    | null
}

export interface MatrixCell {
  lang: Locale
  context: ArticleContext
  total: number
  published: number
  indexable: number
  reviewed: number
  missingModules: number
}

export interface ArticlePageData {
  lang: Locale
  context: ArticleContext
  rows: ArticleRow[]
  matrix: MatrixCell[]
  urlPattern: string
  /** Card names of the selected language for the combinations editor. */
  cardNames: string[]
}

export interface LexiconDoc extends PolicyFields {
  id: string
  cardId: number
  lang: Locale
  slug: string
  cardName: string
  coreMeaning: string
  reflectionMeaning: string
  delimitation: string
  typicalQuestions: string[]
  keywords: string[]
  metaDescription: string | null
  reviewedByEmail: string | null
  createdAt: string | Date
  updatedAt: string | Date
}

export interface ArticleDoc extends PolicyFields {
  id: string
  cardId: number
  lang: Locale
  context: ArticleContext
  slug: string
  cardName: string
  title: string
  content: string
  keywords: string[]
  metaDescription: string | null
  lifeSituations: string[]
  notMeanings: string[]
  reflectionQuestions: string[]
  cardCombinations: CardCombination[]
  reviewedByEmail: string | null
  createdAt: string | Date
  updatedAt: string | Date
}

export interface SaveResult<D> {
  changed: boolean
  doc: D
  redirect: { from: string; to: string } | null
}
