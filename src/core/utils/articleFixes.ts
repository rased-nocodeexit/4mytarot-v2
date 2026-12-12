/**
 * Hand-checked rewrites of card articles that failed the per-article audit (wrong
 * language, too short, cut off, broken generator output). They live in the repo under
 * content/article-fixes/<language>/<slug>.md, so the fixed text ships with the build and
 * can be reviewed in git, and `npm run apply-article-fixes` copies them into
 * card_seo_articles so the admin, the sitemap and the database agree.
 *
 * File format: a front-matter block with `title`, `metaDescription` and optional
 * single-line JSON arrays `reflectionQuestions`, `notMeanings`, `lifeSituations`, then the
 * article markdown (no top-level "# " heading; the page prints the title as h1).
 *
 * Pure module. Loaded by src/hooks/useCardSeoArticle.ts (lazily, one chunk per article),
 * scripts/prerender-db-pages.ts, scripts/audit-articles.ts and
 * scripts/apply-article-fixes.ts.
 */

export interface ArticleFix {
  title: string
  metaDescription: string
  content: string
  reflectionQuestions?: string[]
  notMeanings?: string[]
  lifeSituations?: string[]
  /** Front matter `modified: YYYY-MM-DD`: when the rewrite last changed (lastmod / dateModified). */
  modified?: string
  /**
   * Front matter `combinationCardIds: {"3":38}` (single-line JSON): stored combination card id →
   * the card its text is really about. The generator sometimes stored the wrong id, and the page
   * takes the combined card's name and image from the id. A key "#2" addresses the combination
   * by its position (0-based) instead, for rows that stored the same wrong id several times.
   */
  combinationCardIds?: Record<string, number>
}

const LIST_KEYS = ['reflectionQuestions', 'notMeanings', 'lifeSituations'] as const

export function parseArticleFix(raw: string): ArticleFix | null {
  const text = raw.replace(/^﻿/, '').replace(/\r\n/g, '\n')
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) return null
  const meta: Record<string, string> = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
  const content = m[2].trim()
  if (!meta.title || !content) return null
  const fix: ArticleFix = {
    title: meta.title.replace(/^["']|["']$/g, ''),
    metaDescription: (meta.metaDescription || '').replace(/^["']|["']$/g, ''),
    content,
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(meta.modified ?? '')) fix.modified = meta.modified
  if (meta.combinationCardIds?.startsWith('{')) {
    try {
      const map = JSON.parse(meta.combinationCardIds) as Record<string, unknown>
      const ok = (n: unknown) => Number.isInteger(Number(n)) && Number(n) >= 0 && Number(n) <= 77
      const entries = Object.entries(map).filter(([from, to]) => (ok(from) || /^#\d{1,2}$/.test(from)) && ok(to))
      if (entries.length) fix.combinationCardIds = Object.fromEntries(entries.map(([from, to]) => [from.startsWith('#') ? from : String(Number(from)), Number(to)]))
    } catch {
      // ignored like a malformed list
    }
  }
  for (const key of LIST_KEYS) {
    if (!meta[key]?.startsWith('[')) continue
    try {
      const list = JSON.parse(meta[key])
      if (Array.isArray(list) && list.every((x) => typeof x === 'string')) fix[key] = list
    } catch {
      // a malformed list is left out; the article itself still applies
    }
  }
  return fix
}

/** Overlay a fix on a database row (same field names as card_seo_articles). */
export function applyArticleFix<T extends Record<string, unknown>>(row: T, fix: ArticleFix | null): T {
  if (!fix) return row
  return {
    ...row,
    title: fix.title,
    meta_description: fix.metaDescription || row.meta_description,
    content: fix.content,
    reflection_questions: fix.reflectionQuestions ?? row.reflection_questions,
    not_meanings: fix.notMeanings ?? row.not_meanings,
    life_situations: fix.lifeSituations ?? row.life_situations,
  }
}

/** Key of a fix file: "<language>/<slug>". */
export const articleFixKey = (language: string, slug: string) => `${language}/${slug}`
