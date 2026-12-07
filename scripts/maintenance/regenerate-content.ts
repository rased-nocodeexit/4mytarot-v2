/**
 * Regenerates wrong-language and thin database content IN PLACE (port of v1
 * scripts/regenerate-content.ts, which called the generate-lexicon-entry and
 * generate-seo-article edge functions with `preserve: true`).
 *
 * Targets:
 *  - lexicon entries outside German whose text is German
 *  - card articles outside German whose content is German, or shorter than MIN_WORDS words
 *    (thin pages Google leaves "crawled – not indexed"), or broken generator JSON
 *  - every article docs/seo/article-audit.json marks ❌ REGENERATE (truncated, near-copy of
 *    another life area, …) — run `npm run audit-articles` first to refresh it
 * Articles with a reviewed rewrite in content/article-fixes/ go through
 * `npm run apply-article-fixes` instead of the AI generator.
 *
 * Uses the admin's own generators (src/features/admin/seo/*-ai.ts, Gemini with
 * GEMINI_API_KEY). Like the admin's "generate" with preserve, every document keeps its slug
 * (URL), published state and card name — only the text changes; the previous version is
 * stored as a content revision and the human review is reset.
 *
 *   npm run regenerate-content -- --dry-run
 *   npm run regenerate-content -- --only=lexicon --limit=20 [--lang=en] [--by=<admin email>] [--base=<site>]
 *
 * Flags: --dry-run (list targets only), --only=lexicon|articles, --limit=N, --lang=en
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Db, Document } from 'mongodb'
import { tarotDE } from '../../src/core/data/tarotTranslations/de'
import { tarotEN } from '../../src/core/data/tarotTranslations/en'
import { tarotES } from '../../src/core/data/tarotTranslations/es'
import { frTarotTranslations } from '../../src/core/data/tarotTranslations/fr'
import { tarotIT } from '../../src/core/data/tarotTranslations/it'
import { trTarotTranslations } from '../../src/core/data/tarotTranslations/tr'
import type { TarotCardTranslation } from '../../src/core/data/tarotTranslations/types'
import { isBrokenArticleContent, normalizeArticle } from '../../src/core/utils/articleContentShared'
import { looksGerman } from '../../src/core/utils/looksGerman'
import { buildArticlePrompt, parseArticleResponse, type ArticleCardInfo } from '../../src/features/admin/seo/article-ai'
import { buildLexiconPrompt, parseLexiconResponse } from '../../src/features/admin/seo/lexicon-ai'
import { ARTICLE_CONTEXT_LABELS, type ArticleContext } from '../../src/features/admin/seo/slug'
import { aiConfigured, geminiChat, PREVIEW_MODEL } from '../../src/features/personal/ai'
import type { Locale } from '../../src/routes/locales'
import { ROOT, arg, connect, flag, readArticleFixes, revalidateSite, scriptActor, snapshot } from './lib'

// Turkish is agglutinative: the same text has ~30% fewer words.
const MIN_WORDS = Number(process.env.MIN_WORDS || 450)
const minWords = (lang: string) => (lang === 'tr' ? Math.round(MIN_WORDS * 0.7) : MIN_WORDS)
const DRY = flag('dry-run')
const ONLY = arg('only')
const LIMIT = Number(arg('limit') || Infinity)
const LANG = arg('lang')

const TABLES: Record<string, Record<number, TarotCardTranslation>> = {
  de: tarotDE,
  en: tarotEN,
  es: tarotES,
  it: tarotIT,
  fr: frTarotTranslations,
  tr: trTarotTranslations,
}
const first = (v: string | readonly string[] | undefined) => (Array.isArray(v) ? (v[0] ?? '') : ((v as string | undefined) ?? ''))
const words = (s: string) => (s || '').split(/\s+/).filter(Boolean).length
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function main() {
  const { client, db } = await connect()
  try {
    await run(db)
  } finally {
    await client.close()
  }
}

async function run(db: Db) {
  const lexicon = db.collection('lexiconEntries')
  const articles = db.collection('cardArticles')
  const [lex, art] = await Promise.all([
    ONLY === 'articles' ? [] : lexicon.find({ lang: { $ne: 'de' } }).sort({ lang: 1, cardId: 1 }).toArray(),
    ONLY === 'lexicon' ? [] : articles.find({}).sort({ lang: 1, cardId: 1, context: 1 }).toArray(),
  ])

  const lexTargets = lex.filter((r) => !LANG || r.lang === LANG).filter((r) => looksGerman(`${r.coreMeaning} ${r.reflectionMeaning}`))
  const artTargets: (Document & { reason: string })[] = art
    .filter((r) => !LANG || r.lang === LANG)
    .map((r) => {
      // Generator JSON that cannot be unpacked or was cut off (see articleContent.ts);
      // repairable JSON is measured by the article it holds.
      if (isBrokenArticleContent(r.content)) return { ...r, reason: 'broken JSON' }
      const content = normalizeArticle({ title: r.title, meta_description: r.metaDescription ?? null, content: r.content }).content
      const reason = r.lang !== 'de' && looksGerman(content) ? 'german' : words(content) < minWords(r.lang) ? `thin (${words(content)} words)` : ''
      return { ...r, reason }
    })
    .filter((r) => r.reason)

  // Add what the last per-article audit flagged for other critical reasons.
  const auditFile = join(ROOT, 'docs', 'seo', 'article-audit.json')
  if (ONLY !== 'lexicon' && existsSync(auditFile)) {
    const flagged = (JSON.parse(readFileSync(auditFile, 'utf-8')) as { language: string; url: string; status: string; failed: string[] }[]).filter(
      (a) => a.status === 'REGENERATE' && (!LANG || a.language === LANG),
    )
    const known = new Set(artTargets.map((r) => `${r.lang}/${r.slug}`))
    for (const a of flagged) {
      const slug = a.url.split('/').filter(Boolean).pop()!
      if (known.has(`${a.language}/${slug}`)) continue
      const row = art.find((r) => r.lang === a.language && r.slug === slug)
      if (row) artTargets.push({ ...row, reason: `audit: ${a.failed.join(', ')}` })
    }
  }

  console.log(`Lexicon entries to regenerate: ${lexTargets.length}`)
  const fixes = readArticleFixes()
  for (let i = artTargets.length - 1; i >= 0; i--) if (fixes.has(`${artTargets[i].lang}/${artTargets[i].slug}`)) artTargets.splice(i, 1)
  if (fixes.size) console.log(`Skipping ${fixes.size} articles with a rewrite in content/article-fixes/`)
  console.log(`Card articles to regenerate: ${artTargets.length}`)
  for (const r of artTargets.slice(0, 50)) console.log(`   ${r.lang} ${r.slug}  — ${r.reason}`)
  if (DRY) return
  if (!lexTargets.length && !artTargets.length) return
  if (!aiConfigured()) throw new Error('GEMINI_API_KEY is not set')

  const actor = await scriptActor(db)
  let done = 0
  let failed = 0
  const step = async (label: string, work: () => Promise<void>) => {
    if (done + failed >= LIMIT) return
    try {
      await work()
      done++
      console.log(`   ✓ ${label}`)
    } catch (error) {
      failed++
      console.warn(`   ✗ ${label}: ${error instanceof Error ? error.message : String(error)}`)
    }
    await sleep(1500) // stay under the Gemini rate limit
  }
  /** Writes the new text; slug, published state, indexable and card name stay. */
  const save = async (collection: 'lexiconEntries' | 'cardArticles', target: Document, fields: object) => {
    const { reason: _reason, ...doc } = target
    void _reason
    await snapshot(db, collection === 'lexiconEntries' ? 'lexicon' : 'cardArticle', doc, actor, 'ai-generate')
    await db.collection(collection).updateOne({ _id: doc._id }, { $set: { ...fields, updatedAt: new Date(), reviewedAt: null, reviewedBy: null } })
  }

  for (const r of lexTargets) {
    await step(`lexicon ${r.lang} #${r.cardId}`, async () => {
      const prompt = buildLexiconPrompt(r.cardName, r.lang as Locale)
      const res = await geminiChat({ model: PREVIEW_MODEL, system: prompt.system, user: prompt.user, temperature: 0.7, timeoutMs: 120_000 })
      await save('lexiconEntries', r, parseLexiconResponse(res.content))
    })
  }

  for (const r of artTargets) {
    await step(`article ${r.lang} ${r.slug}`, async () => {
      const lang = r.lang as Locale
      const card = TABLES[lang]?.[r.cardId] ?? tarotDE[r.cardId]
      const info: ArticleCardInfo = {
        name: card.name,
        keywords: [...card.keywords],
        meaning: first(card.upright),
        meaningReversed: first(card.reversed),
        loveInterpretation: first(card.loveContext),
        careerInterpretation: first(card.careerContext),
        spiritualInterpretation: first(card.spiritualContext),
      }
      const context = r.context as ArticleContext
      const prompt = buildArticlePrompt(info, context, lang)
      const res = await geminiChat({ model: PREVIEW_MODEL, system: prompt.system, user: prompt.user, json: true, maxTokens: 12000, timeoutMs: 180_000 })
      const fields = parseArticleResponse(res.content, lang, { title: `${info.name} - ${ARTICLE_CONTEXT_LABELS[context][lang]}`, keywords: info.keywords })
      await save('cardArticles', r, fields)
    })
  }

  console.log(`\nDone: ${done} regenerated, ${failed} failed.`)
  if (done) await revalidateSite()
  if (failed) process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
