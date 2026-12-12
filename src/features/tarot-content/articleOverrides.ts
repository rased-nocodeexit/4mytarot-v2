/**
 * Editorial decisions about card × life-area articles that live in the repo (reviewed in git)
 * instead of the database. Pure data, no I/O.
 *
 * Indexing review, 12 Dec 2026 (technical SEO follow-up). Of the 1,872 articles only the 78
 * German "Liebe" articles were indexable (decision of the Nov 2026 gap analysis: the other
 * German areas are query variations of the lexicon pages, and the non-German articles were
 * machine translations nobody had reviewed). Measured again: no article copies the lexicon
 * text (5-word shingle containment ≤ 0.5 %), so the test is search demand of its own plus
 * a reviewed text. Only three German career articles meet both: "beruf" was observed as a
 * search modifier for exactly these cards (keyword research Dec 2026, section 5.1), and
 * their texts were rewritten to "du" (content/article-fixes/de). Everything else stays
 * noindex, follow until Search Console shows demand or the text is reviewed.
 */

export const INDEXABLE_ARTICLE_OVERRIDES: ReadonlySet<string> = new Set([
  'de/der-turm-tarot-beruf',
  'de/das-rad-des-schicksals-tarot-beruf',
  'de/die-herrscherin-tarot-beruf',
])

/** The stored flag, or the repo's decision to index the article. */
export function isIndexableArticle(locale: string, slug: string, stored: boolean): boolean {
  return stored || INDEXABLE_ARTICLE_OVERRIDES.has(`${locale}/${slug}`)
}
