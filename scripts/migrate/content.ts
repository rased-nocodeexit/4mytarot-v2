/**
 * Migrates public content from v1 Supabase into MongoDB (idempotent, keyed by legacyId).
 *
 *   npx tsx scripts/migrate/content.ts [--offline]
 *
 * Tables: tarot_lexicon, card_seo_articles, guide_articles, page_contents,
 * social_links, ad_tags, blog_articles (+ translations).
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { MongoClient, ObjectId, type AnyBulkWriteOperation, type Document } from 'mongodb'
import { isBrokenArticleContent, normalizeArticle } from '../../src/core/utils/articleContentShared'
import { isIndexableCardArticle } from '../../src/core/utils/cardArticleIndexShared'
import { ensureIndexes } from '../../src/db/collections'
import { arr, fetchTable, toDate, toDateOrNull } from './supabase'

type Row = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const LOCALES = new Set(['de', 'en', 'es', 'it', 'fr', 'tr'])

/** Upsert by legacyId; keeps _id stable across re-runs and never touches createdAt again. */
function upsert(doc: Document): AnyBulkWriteOperation {
  const { createdAt, ...rest } = doc
  return {
    updateOne: {
      filter: { legacyId: doc.legacyId },
      update: { $set: rest, $setOnInsert: { _id: new ObjectId(), createdAt } },
      upsert: true,
    },
  }
}

/**
 * Hand-checked rewrites from content/article-fixes/<lang>/<slug>.md (v1 utils/articleFixes)
 * are written into the article itself, so the page, sitemap and admin all see one text and
 * later admin edits are not shadowed by a file. Front matter: title, metaDescription and
 * optional JSON lists reflectionQuestions / notMeanings / lifeSituations.
 */
function articleFix(lang: string, slug: string): Document | null {
  const file = join(process.cwd(), 'content', 'article-fixes', lang, `${slug}.md`)
  if (!existsSync(file)) return null
  const source = readFileSync(file, 'utf8')
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  const meta: Record<string, string> = {}
  for (const line of match?.[1].split(/\r?\n/) ?? []) {
    const kv = line.match(/^(\w+):\s*(.*)$/)
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '')
  }
  const content = source.slice(match?.[0].length ?? 0).trim()
  if (!meta.title || !content) return null
  const list = (value?: string) => {
    if (!value?.startsWith('[')) return undefined
    try {
      const parsed: unknown = JSON.parse(value)
      return Array.isArray(parsed) && parsed.every((x) => typeof x === 'string') ? parsed : undefined
    } catch {
      return undefined
    }
  }
  const fix: Document = { title: meta.title, content }
  if (meta.metaDescription) fix.metaDescription = meta.metaDescription
  for (const key of ['reflectionQuestions', 'notMeanings', 'lifeSituations']) {
    const value = list(meta[key])
    if (value) fix[key] = value
  }
  return fix
}

async function write(db: ReturnType<MongoClient['db']>, name: string, docs: Document[]) {
  if (docs.length === 0) return console.log(`${name}: 0`)
  const res = await db.collection(name).bulkWrite(docs.map(upsert), { ordered: false })
  console.log(`${name}: ${docs.length} (inserted ${res.upsertedCount}, updated ${res.modifiedCount})`)
}

async function main() {
  const client = await new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017').connect()
  const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
  await ensureIndexes(db)

  const lexicon = (await fetchTable<Row>('tarot_lexicon')).filter((r) => LOCALES.has(r.language))
  await write(
    db,
    'lexiconEntries',
    lexicon.map((r) => ({
      legacyId: r.id,
      cardId: r.card_id,
      lang: r.language,
      slug: r.slug,
      cardName: r.card_name,
      coreMeaning: r.core_meaning ?? '',
      delimitation: r.delimitation ?? '',
      reflectionMeaning: r.reflection_meaning ?? '',
      typicalQuestions: arr(r.typical_questions),
      keywords: arr(r.keywords),
      metaDescription: r.meta_description ?? null,
      isPublished: r.is_published !== false,
      indexable: r.is_published !== false,
      reviewedAt: null,
      reviewedBy: null,
      createdAt: toDate(r.created_at),
      updatedAt: toDate(r.updated_at),
    })),
  )

  const articles = (await fetchTable<Row>('card_seo_articles')).filter((r) => LOCALES.has(r.language))
  let broken = 0
  let fixed = 0
  await write(
    db,
    'cardArticles',
    articles.map((r) => {
      const fix = articleFix(r.language, r.slug)
      if (fix) fixed++
      const isBroken = isBrokenArticleContent(fix?.content ?? r.content)
      if (isBroken) broken++
      const n = normalizeArticle({
        title: r.title,
        meta_description: r.meta_description,
        content: r.content ?? '',
        keywords: r.keywords,
      })
      // A broken body keeps its URL (v1 served it noindexed) but is never indexable.
      const published = r.is_published !== false
      return {
        legacyId: r.id,
        cardId: r.card_id,
        lang: r.language,
        context: r.context,
        slug: r.slug,
        cardName: r.card_name,
        title: n.title,
        content: n.content,
        keywords: arr(n.keywords),
        metaDescription: n.meta_description ?? null,
        lifeSituations: arr(r.life_situations),
        notMeanings: arr(r.not_meanings),
        reflectionQuestions: arr(r.reflection_questions),
        cardCombinations: arr(r.card_combinations),
        isPublished: published,
        // v1 policy (cardArticleIndex): only reviewed sections are indexable.
        indexable: published && !isBroken && isIndexableCardArticle(r.language, r.context),
        reviewedAt: null,
        reviewedBy: null,
        createdAt: toDate(r.created_at),
        updatedAt: toDate(r.updated_at),
        ...fix,
      }
    }),
  )
  console.log(`  broken article bodies (published, noindex): ${broken}`)
  console.log(`  article fixes applied from content/article-fixes: ${fixed}`)

  const guides = await fetchTable<Row>('guide_articles')
  await write(
    db,
    'guides',
    guides.map((r) => ({
      legacyId: r.id,
      slug: r.slug,
      categoryKey: r.category_key,
      titleKey: r.title_key,
      excerptKey: r.excerpt_key,
      contentKeys: arr(r.content_keys),
      readTimeMinutes: r.read_time ?? 5,
      relatedCardIds: arr(r.related_card_ids),
      relatedSlugs: arr(r.related_slugs),
      linkedTopics: arr(r.linked_topics),
      showMoonLink: Boolean(r.show_moon_link),
      sortOrder: r.sort_order ?? 0,
      isPublished: r.is_published !== false,
      indexable: r.is_published !== false,
      reviewedAt: null,
      reviewedBy: null,
      createdAt: toDate(r.created_at),
      updatedAt: toDate(r.updated_at),
    })),
  )

  const pages = (await fetchTable<Row>('page_contents')).filter((r) => LOCALES.has(r.language))
  await write(
    db,
    'pageContents',
    pages.map((r) => ({
      legacyId: r.id,
      pageKey: r.page_key,
      sectionKey: r.section_key,
      lang: r.language,
      contentType: r.content_type,
      content: r.content ?? null,
      imageUrl: r.image_url ?? null,
      metadata: r.metadata ?? null,
      isPublished: r.is_published !== false,
      updatedBy: null,
      createdAt: toDate(r.created_at),
      updatedAt: toDate(r.updated_at),
    })),
  )

  const social = await fetchTable<Row>('social_links')
  await write(
    db,
    'socialLinks',
    social.map((r) => ({
      legacyId: r.id,
      platform: r.platform,
      url: r.url,
      sortOrder: r.sort_order ?? 0,
      isActive: r.is_active !== false,
      createdAt: toDate(r.created_at),
      updatedAt: toDate(r.updated_at),
    })),
  )

  const adTags = await fetchTable<Row>('ad_tags')
  const placement = (p: string) => (p === 'head' ? 'head' : p === 'body_start' ? 'body_start' : 'body_end')
  await write(
    db,
    'adTags',
    adTags.map((r) => ({
      legacyId: r.id,
      provider: r.provider,
      tagName: r.tag_name,
      tagContent: r.tag_content,
      placement: placement(r.placement),
      sortOrder: r.sort_order ?? 0,
      isActive: Boolean(r.is_active),
      createdAt: toDate(r.created_at),
      updatedAt: toDate(r.updated_at),
    })),
  )

  const blog = await fetchTable<Row>('blog_articles')
  const blogTr = await fetchTable<Row>('blog_article_translations')
  await write(
    db,
    'blogPosts',
    blog.map((r) => ({
      legacyId: r.id,
      slug: r.slug,
      category: r.category ?? null,
      featuredImageUrl: r.featured_image_url ?? null,
      readTimeMinutes: r.read_time_minutes ?? null,
      publishedAt: toDateOrNull(r.published_at),
      translations: blogTr
        .filter((t) => t.article_id === r.id && LOCALES.has(t.language))
        .map((t) => ({
          lang: t.language,
          title: t.title,
          excerpt: t.excerpt ?? null,
          content: t.content ?? null,
          metaTitle: t.meta_title ?? null,
          metaDescription: t.meta_description ?? null,
        })),
      createdBy: null,
      updatedBy: null,
      isPublished: Boolean(r.is_published),
      indexable: Boolean(r.is_published),
      reviewedAt: null,
      reviewedBy: null,
      createdAt: toDate(r.created_at),
      updatedAt: toDate(r.updated_at),
    })),
  )

  // Languages: all six enabled unless the admin turns one off.
  for (const lang of LOCALES) {
    await db
      .collection('languageSettings')
      .updateOne(
        { _id: lang as never },
        { $setOnInsert: { isEnabled: true, updatedBy: null, updatedAt: new Date() } },
        { upsert: true },
      )
  }

  await client.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
