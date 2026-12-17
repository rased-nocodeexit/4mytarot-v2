import 'server-only'
/**
 * The website's articles for the app's native reader, from the same sources and with the same
 * rules as the article pages:
 *
 *   guide  /<lang>/guide/<slug>/        Mongo `guides` (title/excerpt/category are translation
 *                                       keys) + content/guides/<lang>/<slug>.md, else the record's
 *                                       content keys; the beginner guide's extra FAQ
 *   blog   /<lang>/blog/<slug>/         Mongo `blogPosts` (complete translations only), TipTap HTML
 *   card   /<lang>/guide/cards/<slug>/  Mongo `cardArticles` + content/article-fixes overrides,
 *                                       in-text links to the other cards (linkifyArticleMarkdown),
 *                                       the SEO modules (German lists hidden outside German)
 *
 * Bodies are plain blocks (src/features/app/blocks.ts): images as absolute URLs, links with the
 * website URL and the app screen where one exists. Also the combinations guide bundle.
 */
import { cacheLife, cacheTag } from 'next/cache'
import { cardFileKey } from '@core/data/tarotCardKeys'
import { linkifyArticleMarkdown } from '@core/utils/articleLinks'
import { CARD_CONTEXTS, CARD_LINK_LABELS, type CardContext } from '@core/utils/cardLinks'
import { looksGerman } from '@core/utils/looksGerman'
import { withoutLeadingTitle } from '@core/utils/markdownHtml'
import { cardArticleTeaser } from '@core/utils/seoMeta'
import { BLOG_COPY, readingMinutes } from '@/features/blog/copy'
import { articleLink, getCardLinkIndex, loadCards } from '@/features/cards/server'
import { suitOf } from '@/features/reading/logic'
import { COMBINATION_GROUPS_COPY } from '@/features/tarot-content/combinationGroups'
import { COMBINATIONS_COPY } from '@/features/tarot-content/copy'
import { GUIDE_EXTRA_FAQ, extractFaq, loadCardArticle, loadCombinations, parseCombinations } from '@/features/tarot-content/data'
import { getTranslator } from '@/i18n/server'
import { COMBINATION_GROUPS } from '@/routes/groups'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { TAGS, getBlogPost, getGuide, listBlogPosts, listCardArticles, listGuides } from '@/server/content'
import { readLongform } from '@/server/markdown'
import { SITE_ORIGIN, htmlAppBlocks, markdownAppBlocks, type AppBlock } from './blocks'
import { contentVersion } from './content'
import { lexiconLinkContext } from './linkIndex'

export const ARTICLE_KINDS = ['guide', 'blog', 'card'] as const
export type ArticleKind = (typeof ARTICLE_KINDS)[number]
export const isArticleKind = (value: string): value is ArticleKind => (ARTICLE_KINDS as readonly string[]).includes(value)

const absolute = (path: string | null | undefined) => (!path ? null : /^https?:\/\//i.test(path) ? path : `${SITE_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`)
const iso = (date: Date | string | null | undefined) => (date ? new Date(date).toISOString() : null)
const cardImage = (cardId: number) => `${SITE_ORIGIN}/cards/${cardFileKey(cardId)}.jpg`

const CONTEXT_KEYS: Record<CardContext, string> = {
  love: 'admin.seoArticles.contextLove',
  career: 'admin.seoArticles.contextCareer',
  spirituality: 'admin.seoArticles.contextSpirituality',
  decision: 'admin.seoArticles.contextDecision',
}

export interface AppArticleItem {
  kind: ArticleKind
  slug: string
  title: string
  summary: string
  /** Guide category / blog category / the card article's life area. */
  category: string | null
  /** Absolute image URL (blog: featured image; card: the card; guide: none). */
  image: string | null
  /** Card articles: the card and the life area. */
  cardId: number | null
  context: CardContext | null
  /** Guides: the related cards (the page's card fan). */
  cards: number[]
  readMinutes: number | null
  /** ISO: blog publish date, else the last update. */
  date: string | null
  url: string
  /** Card articles: indexable on the website (the website's list shows only these below the featured tiles). */
  indexable: boolean
}

export interface AppArticleList {
  version: string
  lang: Locale
  labels: { guide: string; cardArticles: string; blog: string; readTime: string; contexts: Record<CardContext, string> }
  guides: AppArticleItem[]
  blog: AppArticleItem[]
  /** All card × life-area articles; `featured` are the 22 Major Arcana love articles the website shows first. */
  cards: AppArticleItem[]
  featured: string[]
}

export interface AppArticle extends AppArticleItem {
  version: string
  lang: Locale
  blocks: AppBlock[]
  faq: { question: string; answer: string }[]
  /** Card articles: the modules under the text (empty lists left out, as on the website). */
  modules: {
    reflectionQuestions: { title: string; items: string[] } | null
    notMeanings: { title: string; items: string[] } | null
    lifeSituations: { title: string; items: string[] } | null
    combinations: { title: string; items: { cardId: number; cardName: string; description: string }[] } | null
  } | null
  cta: { title: string; text: string; button: string }
}

async function articleList(lang: Locale): Promise<AppArticleList> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.guides, TAGS.blogPosts, TAGS.cardArticles, 'app-articles')
  const [{ t }, guides, posts, cardRows, cards] = await Promise.all([getTranslator(lang), listGuides(), listBlogPosts(lang), listCardArticles(lang), loadCards(lang)])
  const contexts = Object.fromEntries(CARD_CONTEXTS.map((c) => [c, t(CONTEXT_KEYS[c])])) as Record<CardContext, string>
  const guideItems = guides.map(
    (g): AppArticleItem => ({
      kind: 'guide',
      slug: g.slug,
      title: t(g.titleKey),
      summary: t(g.excerptKey),
      category: t(g.categoryKey),
      image: null,
      cardId: null,
      context: null,
      cards: [...g.relatedCardIds],
      readMinutes: g.readTimeMinutes ?? null,
      date: iso(g.updatedAt),
      url: absolute(href(lang, { key: 'guideArticle', slug: g.slug }))!,
      indexable: g.indexable,
    }),
  )
  const blog = posts.map(
    (p): AppArticleItem => ({
      kind: 'blog',
      slug: p.slug,
      title: p.title,
      summary: p.excerpt ?? '',
      category: p.category,
      image: absolute(p.featuredImageUrl),
      cardId: null,
      context: null,
      cards: [],
      readMinutes: readingMinutes(p.content, p.readTimeMinutes),
      date: iso(p.publishedAt),
      url: absolute(href(lang, { key: 'blogPost', slug: p.slug }))!,
      indexable: p.indexable,
    }),
  )
  const cardItems = cardRows.map((a): AppArticleItem => {
    const context = a.context as CardContext
    const name = cards.name(a.cardId) || a.cardName
    return {
      kind: 'card',
      slug: a.slug,
      title: a.title,
      summary: cardArticleTeaser(lang, name, context, a.metaDescription),
      category: contexts[context] ?? null,
      image: cardImage(a.cardId),
      cardId: a.cardId,
      context,
      cards: [a.cardId],
      readMinutes: null,
      date: iso(a.updatedAt),
      url: absolute(href(lang, { key: 'cardArticle', slug: a.slug }))!,
      indexable: a.indexable,
    }
  })
  const body = {
    lang,
    labels: { guide: t('nav.guide'), cardArticles: CARD_LINK_LABELS[lang].allCardArticles, blog: BLOG_COPY[lang].title, readTime: t('guide.readTime'), contexts },
    guides: guideItems,
    blog,
    cards: cardItems,
    featured: cardItems.filter((a) => a.context === 'love' && (a.cardId ?? 99) <= 21).map((a) => a.slug),
  }
  return { version: contentVersion(body), ...body }
}

export async function appArticleList(lang: Locale): Promise<AppArticleList> {
  return articleList(lang)
}

async function guideArticle(lang: Locale, slug: string): Promise<AppArticle | null> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.guides, TAGS.lexicon, 'app-articles')
  const guide = await getGuide(slug)
  if (!guide) return null
  const [{ t }, longform, links] = await Promise.all([getTranslator(lang), readLongform('guides', lang, slug), lexiconLinkContext(lang)])
  const extraFaq = (GUIDE_EXTRA_FAQ[slug] ?? []).map((key) => ({ question: t(`${key}.q`), answer: t(`${key}.a`) }))
  const blocks: AppBlock[] = longform
    ? [...markdownAppBlocks(longform.markdown, links), ...extraFaq.flatMap((f): AppBlock[] => [{ type: 'heading', level: 3, text: f.question }, { type: 'paragraph', text: f.answer }])]
    : guide.contentKeys.map((key): AppBlock => ({ type: 'paragraph', text: t(key) }))
  const body = {
    lang,
    kind: 'guide' as const,
    slug,
    title: t(guide.titleKey),
    summary: t(guide.excerptKey),
    category: t(guide.categoryKey),
    image: null,
    cardId: null,
    context: null,
    cards: [...guide.relatedCardIds],
    readMinutes: guide.readTimeMinutes ?? null,
    date: iso(guide.updatedAt),
    url: absolute(href(lang, { key: 'guideArticle', slug }))!,
    indexable: guide.indexable,
    blocks,
    faq: longform ? [...extractFaq(longform.markdown, lang), ...extraFaq] : [],
    modules: null,
    cta: { title: t('guide.cta.title'), text: t('guide.cta.subtitle'), button: t('guide.cta.button') },
  }
  return { version: contentVersion(body), ...body }
}

async function blogArticle(lang: Locale, slug: string): Promise<AppArticle | null> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.blogPosts, TAGS.blogPost(slug), TAGS.lexicon, 'app-articles')
  const post = await getBlogPost(lang, slug)
  if (!post) return null
  const [{ t }, links] = await Promise.all([getTranslator(lang), lexiconLinkContext(lang)])
  const body = {
    lang,
    kind: 'blog' as const,
    slug,
    title: post.title,
    summary: post.excerpt ?? '',
    category: post.category,
    image: absolute(post.featuredImageUrl),
    cardId: null,
    context: null,
    cards: [],
    readMinutes: readingMinutes(post.content, post.readTimeMinutes),
    date: iso(post.publishedAt),
    url: absolute(href(lang, { key: 'blogPost', slug }))!,
    indexable: post.indexable,
    blocks: htmlAppBlocks(post.content, links),
    faq: [],
    modules: null,
    cta: { title: t('guide.cta.title'), text: t('guide.cta.subtitle'), button: t('guide.cta.button') },
  }
  return { version: contentVersion(body), ...body }
}

async function cardArticle(lang: Locale, slug: string): Promise<AppArticle | null> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles, TAGS.cardArticle(lang, slug), TAGS.lexicon, 'app-articles')
  const row = await loadCardArticle(lang, slug)
  if (!row) return null
  const context = row.context as CardContext
  const [{ t }, cards, index, links] = await Promise.all([getTranslator(lang), loadCards(lang), getCardLinkIndex(lang), lexiconLinkContext(lang)])
  const linked = linkifyArticleMarkdown(row.content, {
    cardId: row.cardId,
    cardNames: Array.from({ length: 78 }, (_, id) => cards.name(id)),
    pathFor: (id) => articleLink(index, id, context)?.href ?? index.lexicon.get(id)?.href ?? null,
    selfPath: index.lexicon.get(row.cardId)?.href ?? null,
  })
  // Same rule as ArticleModules: outside German, lists still in German are hidden.
  const inLanguage = <T>(list: T[], text: (l: T[]) => string): T[] => (list.length && (lang === 'de' || !looksGerman(text(list))) ? list : [])
  const combos = inLanguage(parseCombinations(row.cardCombinations), (l) => l.map((c) => c.description).join(' ')).map((c) => ({
    cardId: c.cardId,
    cardName: cards.name(c.cardId) || c.cardName,
    description: c.description,
  }))
  const list = (key: string, items: string[]) => {
    const shown = inLanguage(items, (l) => l.join(' '))
    return shown.length ? { title: t(key), items: [...shown] } : null
  }
  const showIntro = !!row.metaDescription && (lang === 'de' || !looksGerman(row.metaDescription))
  const body = {
    lang,
    kind: 'card' as const,
    slug,
    title: row.title,
    summary: showIntro ? (row.metaDescription ?? '') : '',
    category: t(CONTEXT_KEYS[context]),
    image: cardImage(row.cardId),
    cardId: row.cardId,
    context,
    cards: [row.cardId],
    readMinutes: null,
    date: iso(row.updatedAt),
    url: absolute(href(lang, { key: 'cardArticle', slug }))!,
    indexable: row.indexable,
    blocks: markdownAppBlocks(withoutLeadingTitle(linked), links),
    faq: [],
    modules: {
      reflectionQuestions: list('seoArticle.reflectionQuestions', row.reflectionQuestions),
      notMeanings: list('seoArticle.notMeanings', row.notMeanings),
      lifeSituations: list('seoArticle.lifeSituations', row.lifeSituations),
      combinations: combos.length ? { title: t('seoArticle.cardCombinations'), items: combos } : null,
    },
    cta: { title: t('guide.cta.title'), text: t('guide.cta.subtitle'), button: t('guide.cta.button') },
  }
  return { version: contentVersion(body), ...body }
}

export async function appArticle(lang: Locale, kind: ArticleKind, slug: string): Promise<AppArticle | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
  if (kind === 'guide') return guideArticle(lang, slug)
  if (kind === 'blog') return blogArticle(lang, slug)
  return cardArticle(lang, slug)
}

// ---------------------------------------------------------------------------
// Combinations guide (/guide/combinations/ and its group pages)
// ---------------------------------------------------------------------------

export interface AppCombinations {
  version: string
  lang: Locale
  copy: { heading: string; subheading: string; combinedWith: string; viewArticle: string; noData: string; cardsFound: string; hubIntro: string; groupsHeading: string; otherGroups: string }
  groups: { key: string; title: string; h1: string; intro: string }[]
  /** Every card with combinations, by card id; `group` = major or the suit; `articleSlug` → articles/<lang>/card/<slug>. */
  cards: { cardId: number; cardName: string; group: string; articleSlug: string; context: CardContext; combinations: { cardId: number; cardName: string; description: string }[] }[]
}

export async function appCombinations(lang: Locale): Promise<AppCombinations> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.cardArticles, 'app-combinations')
  const rows = await loadCombinations(lang)
  const copy = COMBINATIONS_COPY[lang]
  const groups = COMBINATION_GROUPS_COPY[lang]
  const body = {
    lang,
    copy: {
      heading: copy.heading,
      subheading: copy.subheading,
      combinedWith: copy.combinedWith,
      viewArticle: copy.viewArticle,
      noData: copy.noData,
      cardsFound: copy.cardsFound,
      hubIntro: groups.hubIntro,
      groupsHeading: groups.groupsHeading,
      otherGroups: groups.otherGroups,
    },
    groups: COMBINATION_GROUPS.map((key) => ({ key, title: groups.groups[key].title, h1: groups.groups[key].h1, intro: groups.groups[key].intro })),
    cards: rows.map((r) => ({
      cardId: r.cardId,
      cardName: r.cardName,
      group: suitOf(r.cardId),
      articleSlug: r.slug,
      context: r.context,
      combinations: r.combinations.map((c) => ({ cardId: c.cardId, cardName: c.cardName, description: c.description })),
    })),
  }
  return { version: contentVersion(body), ...body }
}
