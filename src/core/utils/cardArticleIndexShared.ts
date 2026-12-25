/**
 * Which card × life-area articles (card_seo_articles) Google may index.
 *
 * The 1,872 articles are one generated matrix, 78 cards × 4 life areas × 6 languages. That
 * is most of the site, and Google judges a site's quality as a whole: in Oct 2026 Search
 * Console listed 463 pages indexed against 2,655 "Discovered" and 652 "Crawled – currently
 * not indexed". So only the German love articles stay indexable, the section with the
 * clearest demand. The others keep their URLs and stay fully usable and linked, but are
 * noindexed, left out of the sitemap and out of every hreflang cluster, until a person has
 * reviewed them. Report: docs/seo/RANKING-GAP-ANALYSIS-2026-11.md.
 *
 * To re-admit a section after review, add it here; the build, the sitemap function, the
 * prerender function and the app all read this module.
 *
 * Pure module, no imports (Deno and Vite both load it).
 */

const INDEXED: Readonly<Record<string, readonly string[]>> = {
  de: ['love'],
}

export function isIndexableCardArticle(language: string, context: string): boolean {
  return INDEXED[language]?.includes(context) ?? false
}

/**
 * `rel` of a link to a card article. The noindexed articles stay linked for readers, but
 * Googlebot spent about a fifth of its page visits on them (server logs, Dec 2026) while the
 * calculators were hardly crawled. "nofollow" is a hint not to follow these links.
 */
export function cardArticleRel(article: { indexable: boolean } | null | undefined): 'nofollow' | undefined {
  return article && !article.indexable ? 'nofollow' : undefined
}

/** The same rule for links inside rendered Markdown (the card texts link to their articles). */
export function nofollowNoindexArticles(html: string, articles: Iterable<{ href: string; indexable: boolean }>): string {
  const noindex = new Set<string>()
  for (const a of articles) if (cardArticleRel(a)) noindex.add(a.href)
  return html.replace(/<a href="([^"]+)"/g, (tag, to: string) => (noindex.has(to) ? `${tag} rel="nofollow"` : tag))
}
