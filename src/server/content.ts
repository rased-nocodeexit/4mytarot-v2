import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { getDb } from '@/db/client'
import type { BlogPost, CardArticle, Guide, LexiconEntry, PageContent, SocialLink } from '@/db/schemas/content'
import type { Locale } from '@/routes/locales'

/**
 * Read side of the public content. Every function is cached ('use cache') and tagged,
 * so pages are static and an edit in the admin revalidates exactly the tags it touches
 * (see revalidateContent in src/server/revalidate.ts).
 *
 * Returned documents are plain objects (`id` string instead of ObjectId) because cached
 * values must be serialisable.
 */

type Plain<T> = Omit<T, '_id' | 'reviewedBy' | 'updatedBy'> & { id: string }

function plain<T extends { _id: unknown }>(doc: T): Plain<T> {
  const { _id, ...rest } = doc as T & { reviewedBy?: unknown; updatedBy?: unknown }
  delete (rest as { reviewedBy?: unknown }).reviewedBy
  delete (rest as { updatedBy?: unknown }).updatedBy
  return { ...(rest as Omit<T, '_id'>), id: String(_id) } as Plain<T>
}

export type LexiconEntryView = Plain<LexiconEntry>
export type CardArticleView = Plain<CardArticle>
export type GuideView = Plain<Guide>
export type SocialLinkView = Plain<SocialLink>

export const TAGS = {
  lexicon: 'lexicon',
  lexiconEntry: (locale: Locale, slug: string) => `lexicon:${locale}:${slug}`,
  cardArticles: 'card-articles',
  cardArticle: (locale: Locale, slug: string) => `card-article:${locale}:${slug}`,
  guides: 'guides',
  pages: 'page-contents',
  social: 'social-links',
  adTags: 'ad-tags',
  languages: 'language-settings',
  blogPosts: 'blog-posts',
  blogPost: (slug: string) => `blog:${slug}`,
}

// ---- Lexicon --------------------------------------------------------------

export async function listLexicon(locale: Locale): Promise<LexiconEntryView[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon)
  const db = await getDb()
  const docs = await db
    .collection<LexiconEntry>('lexiconEntries')
    .find({ lang: locale, isPublished: true })
    .sort({ cardId: 1 })
    .toArray()
  return docs.map(plain)
}

export async function getLexiconEntry(locale: Locale, slug: string): Promise<LexiconEntryView | null> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon, TAGS.lexiconEntry(locale, slug))
  const db = await getDb()
  const doc = await db.collection<LexiconEntry>('lexiconEntries').findOne({ lang: locale, slug, isPublished: true })
  return doc ? plain(doc) : null
}

export async function getLexiconByCard(locale: Locale, cardId: number): Promise<LexiconEntryView | null> {
  const all = await listLexicon(locale)
  return all.find((e) => e.cardId === cardId) ?? null
}

/** Slug of one card's lexicon entry in every locale (hreflang, language switcher). */
export async function lexiconSlugsByCard(cardId: number): Promise<Partial<Record<Locale, string>>> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.lexicon)
  const db = await getDb()
  const docs = await db
    .collection<LexiconEntry>('lexiconEntries')
    .find({ cardId, isPublished: true }, { projection: { lang: 1, slug: 1, indexable: 1 } })
    .toArray()
  return Object.fromEntries(docs.map((d) => [d.lang, d.slug]))
}

// ---- Card × area articles ------------------------------------------------

export async function listCardArticles(locale: Locale): Promise<CardArticleView[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles)
  const db = await getDb()
  const docs = await db
    .collection<CardArticle>('cardArticles')
    .find({ lang: locale, isPublished: true }, { projection: { content: 0 } })
    .sort({ cardId: 1, context: 1 })
    .toArray()
  return docs.map((d) => plain({ ...d, content: '' }))
}

export async function getCardArticle(locale: Locale, slug: string): Promise<CardArticleView | null> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles, TAGS.cardArticle(locale, slug))
  const db = await getDb()
  const doc = await db.collection<CardArticle>('cardArticles').findOne({ lang: locale, slug, isPublished: true })
  return doc ? plain(doc) : null
}

/** Slugs of one card × context article in every locale where it is indexable (hreflang). */
export async function cardArticleSlugs(
  cardId: number,
  context: string,
): Promise<{ slugs: Partial<Record<Locale, string>>; indexable: Locale[] }> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles)
  const db = await getDb()
  const docs = await db
    .collection<CardArticle>('cardArticles')
    .find({ cardId, context: context as CardArticle['context'], isPublished: true }, { projection: { lang: 1, slug: 1, indexable: 1 } })
    .toArray()
  return {
    slugs: Object.fromEntries(docs.map((d) => [d.lang, d.slug])),
    indexable: docs.filter((d) => d.indexable).map((d) => d.lang),
  }
}

// ---- Guides ----------------------------------------------------------------

export async function listGuides(): Promise<GuideView[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.guides)
  const db = await getDb()
  const docs = await db.collection<Guide>('guides').find({ isPublished: true }).sort({ sortOrder: 1 }).toArray()
  return docs.map(plain)
}

export async function getGuide(slug: string): Promise<GuideView | null> {
  const all = await listGuides()
  return all.find((g) => g.slug === slug) ?? null
}

// ---- CMS page texts and site settings ------------------------------------

/** All published CMS sections of one page in one language, keyed by section. */
export async function getPageContent(pageKey: string, locale: Locale): Promise<Record<string, Pick<PageContent, 'content' | 'imageUrl' | 'contentType' | 'metadata'>>> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.pages, `page:${pageKey}`)
  const db = await getDb()
  const docs = await db
    .collection<PageContent>('pageContents')
    .find({ pageKey, lang: locale, isPublished: true })
    .toArray()
  return Object.fromEntries(
    docs.map((d) => [d.sectionKey, { content: d.content, imageUrl: d.imageUrl, contentType: d.contentType, metadata: d.metadata }]),
  )
}

export async function getSocialLinks(): Promise<SocialLinkView[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.social)
  const db = await getDb()
  const docs = await db.collection<SocialLink>('socialLinks').find({ isActive: true }).sort({ sortOrder: 1 }).toArray()
  return docs.map(plain)
}

// ---- Blog -------------------------------------------------------------------

/** One language of a published post, flattened for the public pages. */
export interface BlogPostView {
  id: string
  slug: string
  category: string | null
  featuredImageUrl: string | null
  readTimeMinutes: number | null
  publishedAt: Date
  updatedAt: Date
  indexable: boolean
  title: string
  excerpt: string | null
  content: string
  metaTitle: string | null
  metaDescription: string | null
  /** Languages this post is published in (for hreflang). */
  locales: Locale[]
}

/** A translation counts only with a title and a text: no empty pages in any language. */
const isComplete = (t: BlogPost['translations'][number]) => Boolean(t.title?.trim() && t.content?.trim())

/** Published posts in one language, newest first. */
export async function listBlogPosts(locale: Locale): Promise<BlogPostView[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.blogPosts)
  const db = await getDb()
  const docs = await db.collection<BlogPost>('blogPosts').find({ isPublished: true }).sort({ publishedAt: -1, createdAt: -1 }).toArray()
  const out: BlogPostView[] = []
  for (const doc of docs) {
    const tr = doc.translations.find((t) => t.lang === locale)
    if (!tr || !isComplete(tr)) continue
    out.push({
      id: String(doc._id),
      slug: doc.slug,
      category: doc.category,
      featuredImageUrl: doc.featuredImageUrl,
      readTimeMinutes: doc.readTimeMinutes,
      publishedAt: doc.publishedAt ?? doc.createdAt,
      updatedAt: doc.updatedAt,
      indexable: doc.indexable,
      title: tr.title.trim(),
      excerpt: tr.excerpt?.trim() || null,
      content: tr.content!,
      metaTitle: tr.metaTitle?.trim() || null,
      metaDescription: tr.metaDescription?.trim() || null,
      locales: doc.translations.filter(isComplete).map((t) => t.lang),
    })
  }
  return out
}

export async function getBlogPost(locale: Locale, slug: string): Promise<BlogPostView | null> {
  const all = await listBlogPosts(locale)
  return all.find((p) => p.slug === slug) ?? null
}

/** Languages that have at least one published post (the blog index exists only there). */
export async function blogLocales(): Promise<Locale[]> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.blogPosts)
  const db = await getDb()
  const docs = await db.collection<BlogPost>('blogPosts').find({ isPublished: true }, { projection: { translations: 1 } }).toArray()
  return [...new Set(docs.flatMap((d) => d.translations.filter(isComplete).map((t) => t.lang)))]
}
