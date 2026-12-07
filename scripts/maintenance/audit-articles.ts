/**
 * Per-article SEO audit of every published card article (port of v1
 * scripts/audit-articles.ts, which read Supabase and the built dist/).
 *
 * Reads the published cardArticles from MongoDB, crawls the running build (every sitemap URL
 * plus every article URL, for the served HTML and the inbound link counts), checks each
 * article against the checklist below, and writes the tracker:
 *
 *   docs/seo/SEO-TRACKER.md          overview, progress, what is left (AUDIT block)
 *   docs/seo/articles/<lang>.md      one row per article, status + failed checks
 *   docs/seo/article-audit.json      the same data for scripts (read by regenerate-content)
 *
 *   npm run audit-articles -- --base=http://localhost:4811 [--concurrency=8]
 *
 * Checklist (critical = the article must be regenerated; warn = worth improving):
 *   critical  content is an article, not broken generator JSON (articleContent.ts)
 *   critical  written in the page's language (looksGerman.ts)
 *   critical  long enough (MIN_WORDS; Turkish counts fewer, longer words)
 *   critical  not cut off (ends with sentence punctuation)
 *   critical  not a near-copy of the same card in another life area (5-word shingles)
 *   critical  answers 200, robots as the article's `indexable` flag says, self-canonical
 *   warn      Article + Breadcrumb JSON-LD
 *   warn      at least 3 section headings
 *   warn      card name in title and in the opening
 *   warn      reversed meaning covered
 *   warn      ≥ 3 internal links point at it; ≥ 1 contextual in-text link
 *   warn      title 25–75 and description 70–165 characters (as served)
 *   warn      no paragraph shared with more than 4 other articles (boilerplate)
 *
 * v1 required every article to be indexable; in v2 `indexable` is an editorial flag per
 * article (only reviewed articles are opened to Google), so the check is that the page
 * says what the flag says.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tarotDE } from '../../src/core/data/tarotTranslations/de'
import { tarotEN } from '../../src/core/data/tarotTranslations/en'
import { tarotES } from '../../src/core/data/tarotTranslations/es'
import { frTarotTranslations } from '../../src/core/data/tarotTranslations/fr'
import { tarotIT } from '../../src/core/data/tarotTranslations/it'
import { trTarotTranslations } from '../../src/core/data/tarotTranslations/tr'
import type { TarotCardTranslation } from '../../src/core/data/tarotTranslations/types'
import type { Language } from '../../src/core/i18n/types'
import { isBrokenArticleContent, normalizeArticle } from '../../src/core/utils/articleContentShared'
import { applyArticleFix } from '../../src/core/utils/articleFixes'
import { cardNameRegExpSource } from '../../src/core/utils/articleLinks'
import { CONTEXT_LABELS, type CardContext } from '../../src/core/utils/cardLinks'
import { looksGerman } from '../../src/core/utils/looksGerman'
import { LOCALES } from '../../src/routes/locales'
import { href } from '../../src/routes/registry'
import { ROOT, arg, connect, crawl, internalLinks, readArticleFixes, sitemapPaths } from './lib'

const BASE = arg('base', 'http://localhost:4811')!.replace(/\/$/, '')
const CONCURRENCY = Number(arg('concurrency', '8'))
const OUT = join(ROOT, 'docs', 'seo')
const HOST = (process.env.SITE_URL || 'https://4mytarot.com').replace(/\/$/, '')

const MIN_WORDS: Record<Language, number> = { de: 500, en: 500, es: 500, it: 450, fr: 450, tr: 350 }
const NEAR_COPY = 0.4
const CARD_TABLES: Record<Language, Record<number, TarotCardTranslation>> = {
  de: tarotDE,
  en: tarotEN,
  es: tarotES,
  it: tarotIT,
  fr: frTarotTranslations,
  tr: trTarotTranslations,
}
const REVERSED = /umgekehrt|reversed|invertid|rovesci|capovolt|al contrario|invers|renvers|l['’]envers|(?<!\p{L})ters|baş aşağı/iu

type Check = { id: string; ok: boolean; critical: boolean; note?: string }
interface Row {
  language: Language
  card_id: number
  context: CardContext
  url: string
  title: string
  words: number
  inbound: number
  inText: number
  status: 'PASS' | 'WARN' | 'REGENERATE'
  failed: string[]
}

/** The fields the shared helpers expect (v1 card_seo_articles column names). */
interface AuditArticle {
  language: Language
  card_id: number
  context: CardContext
  slug: string
  card_name: string
  title: string
  meta_description: string | null
  content: string
  keywords: string[]
  indexable: boolean
  broken: boolean
}

const words = (t: string) => t.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length
const plain = (md: string) =>
  md
    .replace(/^#+\s.*$/gm, ' ')
    .replace(/[*_>#`|[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const decodeHtml = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

/** What the checks need from a served article page. */
interface PageFacts {
  title: string
  description: string
  noindex: boolean
  canonical: string
  articleSchema: boolean
  breadcrumbSchema: boolean
  /** Links to other pages of the site inside <article>. */
  inText: number
}
const EMPTY_FACTS: PageFacts = { title: '', description: '', noindex: false, canonical: '', articleSchema: false, breadcrumbSchema: false, inText: 0 }

function pageFacts(page: string): PageFacts {
  const descM = page.match(/<meta name="description" content=(?:"([^"]*)"|'([^']*)')/)
  return {
    title: decodeHtml(page.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''),
    description: decodeHtml(descM ? (descM[1] ?? descM[2] ?? '') : ''),
    noindex: /<meta name="robots" content="[^"]*noindex/.test(page),
    canonical: page.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? '',
    articleSchema: page.includes('"@type":"Article"'),
    breadcrumbSchema: page.includes('"BreadcrumbList"'),
    inText: (page.match(/<article\b[\s\S]*?<\/article>/)?.[0].match(/<a\b[^>]*href="\//g) ?? []).length,
  }
}

function shingles(text: string): Set<string> {
  const w = text.toLowerCase().match(/\p{L}+/gu) ?? []
  const out = new Set<string>()
  for (let i = 0; i + 5 <= w.length; i++) out.add(w.slice(i, i + 5).join(' '))
  return out
}
function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0
  let inter = 0
  for (const s of a) if (b.has(s)) inter++
  return inter / (a.size + b.size - inter)
}

async function main() {
  console.log('Reading articles …')
  const { client, db } = await connect()
  const docs = await db
    .collection('cardArticles')
    .find({ isPublished: true })
    .sort({ lang: 1, cardId: 1, context: 1 })
    .toArray()
    .finally(() => client.close())

  // Audit what the site serves: repo rewrites (content/article-fixes) applied first.
  const fixes = readArticleFixes()
  const articles: AuditArticle[] = docs.map((d) => {
    const row = {
      language: d.lang as Language,
      card_id: d.cardId as number,
      context: d.context as CardContext,
      slug: d.slug as string,
      card_name: d.cardName as string,
      title: d.title as string,
      meta_description: (d.metaDescription as string | null) ?? null,
      content: d.content as string,
      keywords: (d.keywords as string[]) ?? [],
      indexable: Boolean(d.indexable),
    }
    const fix = fixes.get(`${row.language}/${row.slug}`) ?? null
    return { ...normalizeArticle(applyArticleFix(row, fix)), broken: !fix && isBrokenArticleContent(row.content) }
  })
  const urlOf = (a: AuditArticle) => href(a.language, { key: 'cardArticle', slug: a.slug })

  console.log(`  ${articles.length} articles — reading the sitemaps of ${BASE} …`)
  const paths = new Set(await sitemapPaths(BASE))
  for (const a of articles) paths.add(urlOf(a))
  console.log(`  crawling ${paths.size} pages …`)
  // Only inbound counts (all pages) and the facts of article pages are kept, not the HTML.
  const articleUrls = new Set(articles.map(urlOf))
  const inbound = new Map<string, number>()
  const served = new Map<string, PageFacts>()
  await crawl(BASE, [...paths], CONCURRENCY, (from, page) => {
    for (const target of new Set(internalLinks(page))) if (target !== from) inbound.set(target, (inbound.get(target) ?? 0) + 1)
    if (articleUrls.has(from)) served.set(from, pageFacts(page))
  })

  // Boilerplate: paragraphs of 25+ words and how many articles carry them.
  const paraCount = new Map<string, number>()
  for (const a of articles) {
    const seen = new Set<string>()
    for (const p of a.content.split(/\n{2,}/)) {
      const t = p.trim().toLowerCase()
      if (words(t) >= 25 && !seen.has(t)) {
        seen.add(t)
        paraCount.set(t, (paraCount.get(t) ?? 0) + 1)
      }
    }
  }

  // Shingles per article, to compare the four life areas of one card.
  const sh = new Map<AuditArticle, Set<string>>()
  for (const a of articles) sh.set(a, shingles(plain(a.content)))
  const byCard = new Map<string, AuditArticle[]>()
  for (const a of articles) {
    const k = `${a.language}:${a.card_id}`
    byCard.set(k, [...(byCard.get(k) ?? []), a])
  }

  const rows: Row[] = []
  for (const a of articles) {
    const lang = a.language
    if (!LOCALES.includes(lang)) continue
    const url = urlOf(a)
    const facts = served.get(url)
    const page = Boolean(facts)
    const { title: servedTitle, description: servedDesc, noindex, canonical, articleSchema, breadcrumbSchema, inText } = facts ?? EMPTY_FACTS
    const text = plain(a.content)
    const w = words(text)
    const name = CARD_TABLES[lang][a.card_id]?.name ?? a.card_name
    const opening = text.split(/\s+/).slice(0, 150).join(' ').toLowerCase()
    const maxSibling = Math.max(
      0,
      ...(byCard.get(`${lang}:${a.card_id}`) ?? []).filter((b) => b !== a).map((b) => jaccard(sh.get(a)!, sh.get(b)!)),
    )
    const boiler = a.content.split(/\n{2,}/).filter((p) => (paraCount.get(p.trim().toLowerCase()) ?? 0) > 4).length
    const inb = inbound.get(url) ?? 0
    const nameRe = (n: string) => new RegExp(cardNameRegExpSource(String(n)), 'iu')

    const checks: Check[] = [
      { id: 'article-not-json', ok: !a.broken, critical: true },
      { id: 'right-language', ok: lang === 'de' || !looksGerman(a.content), critical: true },
      { id: `words>=${MIN_WORDS[lang]}`, ok: w >= MIN_WORDS[lang], critical: true, note: String(w) },
      {
        id: 'not-truncated',
        // Closing markdown (*italic*, **bold**, ---) and quotes may follow the last sentence.
        ok: /[.!?…)]$/.test(a.content.trim().replace(/[\s*_\-"'»“”’]+$/, '')),
        critical: true,
      },
      { id: 'unique-vs-other-areas', ok: maxSibling < NEAR_COPY, critical: true, note: maxSibling.toFixed(2) },
      { id: 'answers-200', ok: page, critical: true },
      { id: a.indexable ? 'indexable' : 'noindex-as-flagged', ok: page && noindex !== a.indexable, critical: true },
      { id: 'self-canonical', ok: canonical.endsWith(url), critical: true },
      { id: 'article-schema', ok: articleSchema, critical: false },
      { id: 'breadcrumb-schema', ok: breadcrumbSchema, critical: false },
      { id: 'headings>=3', ok: (a.content.match(/^#{2,3}\s/gm) ?? []).length >= 3, critical: false },
      // The stored card name may use another common name ("Dos de Vasos" / "Dos de Copas").
      { id: 'card-in-title', ok: [name, a.card_name].some((n) => nameRe(n).test(`${servedTitle} ${a.title}`)), critical: false },
      // The visible opening of the page: the lead paragraph (description) and the text.
      { id: 'card-in-opening', ok: [name, a.card_name].some((n) => nameRe(n).test(`${a.meta_description ?? ''} ${opening}`)), critical: false },
      { id: 'reversed-covered', ok: REVERSED.test(a.content), critical: false },
      { id: 'inbound>=3', ok: inb >= 3, critical: false, note: String(inb) },
      { id: 'in-text-link', ok: inText >= 1, critical: false, note: String(inText) },
      { id: 'title-25-75', ok: servedTitle.length >= 25 && servedTitle.length <= 75, critical: false },
      { id: 'description-70-165', ok: servedDesc.length >= 70 && servedDesc.length <= 165, critical: false },
      { id: 'no-boilerplate', ok: boiler === 0, critical: false, note: String(boiler) },
    ]
    const failed = checks.filter((c) => !c.ok)
    rows.push({
      language: lang,
      card_id: a.card_id,
      context: a.context,
      url,
      title: a.title,
      words: w,
      inbound: inb,
      inText,
      status: failed.some((c) => c.critical) ? 'REGENERATE' : failed.length ? 'WARN' : 'PASS',
      failed: failed.map((c) => (c.note ? `${c.id} (${c.note})` : c.id)),
    })
  }
  rows.sort((x, y) =>
    x.language === y.language ? x.card_id - y.card_id || x.context.localeCompare(y.context) : LOCALES.indexOf(x.language) - LOCALES.indexOf(y.language),
  )
  writeReports(rows)
}

function writeReports(rows: Row[]) {
  mkdirSync(join(OUT, 'articles'), { recursive: true })
  writeFileSync(join(OUT, 'article-audit.json'), JSON.stringify(rows, null, 1))

  const count = (rs: Row[], s: Row['status']) => rs.filter((r) => r.status === s).length
  const today = new Date().toISOString().slice(0, 10)
  for (const lang of LOCALES) {
    const rs = rows.filter((r) => r.language === lang)
    const lines = [
      `# Card articles — ${lang.toUpperCase()} (${rs.length})`,
      '',
      `Generated by \`npm run audit-articles\` on ${today}. Do not edit by hand.`,
      '',
      `✅ PASS ${count(rs, 'PASS')} · ⚠️ WARN ${count(rs, 'WARN')} · ❌ REGENERATE ${count(rs, 'REGENERATE')}`,
      '',
      '| # | Card | Area | Status | Words | Links in | In-text | Open issues |',
      '|---|---|---|---|---|---|---|---|',
      ...rs.map((r, i) => {
        const icon = r.status === 'PASS' ? '✅' : r.status === 'WARN' ? '⚠️' : '❌'
        const name = (CARD_TABLES[lang][r.card_id]?.name ?? String(r.card_id)).replace(/\|/g, '/')
        return `| ${i + 1} | [${name}](${HOST}${r.url}) | ${CONTEXT_LABELS[lang][r.context]} | ${icon} ${r.status} | ${r.words} | ${r.inbound} | ${r.inText} | ${r.failed.join(', ') || '—'} |`
      }),
      '',
    ]
    writeFileSync(join(OUT, 'articles', `${lang}.md`), lines.join('\n'))
  }

  // Summary block, spliced into SEO-TRACKER.md between the AUDIT markers.
  const issueCounts = new Map<string, number>()
  for (const r of rows)
    for (const f of r.failed) {
      const id = f.replace(/ \(.*\)$/, '')
      issueCounts.set(id, (issueCounts.get(id) ?? 0) + 1)
    }
  const summary = [
    `_Last audit: ${today} — ${rows.length} articles._`,
    '',
    '| Language | Articles | ✅ PASS | ⚠️ WARN | ❌ REGENERATE | Details |',
    '|---|---|---|---|---|---|',
    ...LOCALES.map((l) => {
      const rs = rows.filter((r) => r.language === l)
      return `| ${l} | ${rs.length} | ${count(rs, 'PASS')} | ${count(rs, 'WARN')} | ${count(rs, 'REGENERATE')} | [articles/${l}.md](articles/${l}.md) |`
    }),
    `| **all** | **${rows.length}** | **${count(rows, 'PASS')}** | **${count(rows, 'WARN')}** | **${count(rows, 'REGENERATE')}** | |`,
    '',
    'Open issues by check (an article can have several):',
    '',
    '| Check | Articles |',
    '|---|---|',
    ...[...issueCounts].sort((a, b) => b[1] - a[1]).map(([id, n]) => `| \`${id}\` | ${n} |`),
  ].join('\n')

  const trackerPath = join(OUT, 'SEO-TRACKER.md')
  const tracker = existsSync(trackerPath) ? readFileSync(trackerPath, 'utf-8') : ''
  const START = '<!-- AUDIT:START -->'
  const END = '<!-- AUDIT:END -->'
  if (tracker.includes(START) && tracker.includes(END)) {
    writeFileSync(trackerPath, tracker.slice(0, tracker.indexOf(START) + START.length) + '\n' + summary + '\n' + tracker.slice(tracker.indexOf(END)))
  } else {
    console.warn(`  ${trackerPath} has no ${START}/${END} markers; summary not written there.`)
  }

  console.log(`\n✅ PASS ${count(rows, 'PASS')}  ⚠️ WARN ${count(rows, 'WARN')}  ❌ REGENERATE ${count(rows, 'REGENERATE')}`)
  for (const [id, n] of [...issueCounts].sort((a, b) => b[1] - a[1])) console.log(`   ${String(n).padStart(5)}  ${id}`)
  console.log('\nReports: docs/seo/SEO-TRACKER.md, docs/seo/articles/<lang>.md, docs/seo/article-audit.json')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
