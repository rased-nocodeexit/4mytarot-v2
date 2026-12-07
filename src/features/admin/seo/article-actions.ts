'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { CardArticle } from '@/db/schemas/content'
import { loadCards } from '@/features/cards/server'
import { revalidateContent } from '@/server/revalidate'
import { AdminError, adminAction, zObjectId } from '../server/action'
import { snapshotBeforeSave, tagsForDoc } from '../server/revisions'
import { buildArticlePrompt, buildModulesPrompt, parseArticleResponse, parseModulesResponse, type ArticleCardInfo } from './article-ai'
import { articleSaveSchema, zCardId, zContext, zLocale } from './schemas'
import { insertContent, loadForEditor, parseAi, requireAi, runAi, updateContent, withReviewer } from './server'
import { ARTICLE_CONTEXT_LABELS, articleSlug } from './slug'
import type { ArticleDoc, SaveResult } from './types'

/**
 * Card SEO articles (v1 AdminSeoArticles + generate-seo-article + update-seo-modules).
 * Publishing a single article, indexable and review go through actions/content-policy.ts.
 */
const col = async () => (await getDb()).collection<CardArticle>('cardArticles')
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? (v[0] ?? '') : (v ?? ''))
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const getCardArticle = adminAction(
  'cardArticles.get',
  z.object({ id: zObjectId }),
  async ({ id }) => (await loadForEditor('cardArticle', id)) as unknown as ArticleDoc,
  { audit: false },
)

export const saveCardArticle = adminAction('cardArticles.save', articleSaveSchema, async (input, ctx): Promise<SaveResult<ArticleDoc>> => {
  ctx.audit(`cardArticle:${input.id}`)
  const prev = await (await col()).findOne({ _id: new ObjectId(input.id) })
  if (!prev) throw new AdminError('not_found')
  const { id: _id, slug, ...text } = input
  void _id
  const result = await updateContent('cardArticle', ctx, prev, { text, slug }, 'save')
  if (result.redirect) ctx.audit(`cardArticle:${input.id}`, { slug, title: text.title, redirect: result.redirect })
  return { changed: result.changed, redirect: result.redirect, doc: (await withReviewer(result.doc)) as unknown as ArticleDoc }
})

/**
 * v1 generate-seo-article. The card data comes from the v1 card tables (the v1 page sent
 * them as cardInfo). Existing articles keep slug, published state and card name (v1
 * `preserve`; the v1 page's regenerate button did not pass it and re-slugged live
 * articles). A missing article is created as an unpublished, noindex draft.
 */
export const generateCardArticle = adminAction(
  'cardArticles.generate',
  z.object({ cardId: zCardId, lang: zLocale, context: zContext }),
  async ({ cardId, lang, context }, ctx): Promise<{ created: boolean; doc: ArticleDoc }> => {
    await requireAi()
    const target = `cardArticle:${lang}:${context}:${cardId}`
    ctx.audit(target)
    const articles = await col()
    const [existing, cards] = await Promise.all([articles.findOne({ cardId, lang, context }), loadCards(lang)])
    const t = cards.card(cardId)
    const info: ArticleCardInfo = {
      name: t.name,
      keywords: t.keywords,
      meaning: first(t.upright),
      meaningReversed: first(t.reversed),
      loveInterpretation: first(t.loveContext),
      careerInterpretation: first(t.careerContext),
      spiritualInterpretation: first(t.spiritualContext),
    }
    const prompt = buildArticlePrompt(info, context, lang)
    const raw = await runAi({ system: prompt.system, user: prompt.user, json: true, maxTokens: 12000, timeoutMs: 180_000 })
    const contextLabel = ARTICLE_CONTEXT_LABELS[context][lang]
    const fields = parseAi(ctx, target, () =>
      parseArticleResponse(raw, lang, { title: `${info.name} - ${contextLabel}`, keywords: info.keywords }),
    )

    if (existing) {
      const result = await updateContent('cardArticle', ctx, existing, { text: fields }, 'ai-generate', { resetReview: true })
      return { created: false, doc: (await withReviewer(result.doc)) as unknown as ArticleDoc }
    }
    const now = new Date()
    const doc: CardArticle = {
      _id: new ObjectId(),
      cardId,
      lang,
      context,
      slug: articleSlug(info.name, context, lang),
      cardName: info.name,
      ...fields,
      isPublished: false,
      indexable: false,
      reviewedAt: null,
      reviewedBy: null,
      createdAt: now,
      updatedAt: now,
    }
    await insertContent('cardArticle', doc)
    return { created: true, doc: (await withReviewer(doc)) as unknown as ArticleDoc }
  },
)

/**
 * v1 update-seo-modules: only the four SEO modules are regenerated, the article text stays.
 * An empty answer is retried once with temperature 0 (v1 behaviour).
 */
export const updateArticleModules = adminAction(
  'cardArticles.updateModules',
  z.object({ id: zObjectId }),
  async ({ id }, ctx): Promise<{ doc: ArticleDoc }> => {
    await requireAi()
    const target = `cardArticle:${id}`
    ctx.audit(target)
    const articles = await col()
    const article = await articles.findOne({ _id: new ObjectId(id) })
    if (!article) throw new AdminError('not_found')
    const prompt = buildModulesPrompt(article.cardName, article.context, article.lang)
    let content = await runAi({ system: prompt.system, user: prompt.user, temperature: 0.2, timeoutMs: 90_000 })
    if (!content.trim()) {
      await sleep(900)
      content = await runAi({ system: prompt.system, user: prompt.user, temperature: 0, timeoutMs: 90_000 })
    }
    const modules = parseAi(ctx, target, () => parseModulesResponse(content))
    const result = await updateContent('cardArticle', ctx, article, { text: modules }, 'ai-generate', { resetReview: true })
    return { doc: (await withReviewer(result.doc)) as unknown as ArticleDoc }
  },
)

/** v1 publishAll: every unpublished article of the language + context (each snapshotted first). */
export const publishAllArticles = adminAction(
  'cardArticles.publishAll',
  z.object({ lang: zLocale, context: zContext }),
  async ({ lang, context }, ctx) => {
    ctx.audit(`cardArticle:${lang}:${context}:*`)
    const articles = await col()
    const drafts = await articles.find({ lang, context, isPublished: false }, { projection: { _id: 1, lang: 1, slug: 1 } }).toArray()
    for (const d of drafts) await snapshotBeforeSave('cardArticle', d._id, ctx, 'publish')
    if (drafts.length > 0) {
      await articles.updateMany({ _id: { $in: drafts.map((d) => d._id) } }, { $set: { isPublished: true } })
      revalidateContent(...tagsForDoc('cardArticle', ...drafts))
    }
    return { count: drafts.length }
  },
)
