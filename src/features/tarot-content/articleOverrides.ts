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
 *
 * Extended SEO audit, 12 Dec 2026: "love" is the life area with by far the largest search
 * demand in every market ("the fool tarot love", "il matto tarocchi amore" …). Each language's
 * 78 love articles were reviewed by a native-level editor (language, informal address, card
 * facts, no claims of certainty, title/description length, boilerplate) and corrected through
 * content/article-fixes/<lang>; a language is listed here only once all 78 passed. hreflang
 * then links the love article of a card across all listed languages and German.
 */

export const INDEXABLE_ARTICLE_OVERRIDES: ReadonlySet<string> = new Set([
  'de/der-turm-tarot-beruf',
  'de/das-rad-des-schicksals-tarot-beruf',
  'de/die-herrscherin-tarot-beruf',
])

/** Languages whose 78 love articles passed the review, with the slug ending of a love article. */
export const REVIEWED_LOVE_ARTICLES: Readonly<Partial<Record<string, string>>> = {
  en: '-tarot-love',
  es: '-tarot-amor',
  fr: '-tarot-amour',
  it: '-tarot-amore',
  tr: '-tarot-ask',
}

/** The stored flag, or the repo's decision to index the article. */
export function isIndexableArticle(locale: string, slug: string, stored: boolean): boolean {
  if (stored || INDEXABLE_ARTICLE_OVERRIDES.has(`${locale}/${slug}`)) return true
  const love = REVIEWED_LOVE_ARTICLES[locale]
  return love !== undefined && slug.endsWith(love)
}
