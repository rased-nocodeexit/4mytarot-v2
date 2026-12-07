import 'server-only'
import { ObjectId, type Document } from 'mongodb'
import { getDb } from '@/db/client'
import type { Redirect } from '@/db/schemas/content'
import { aiConfigured, geminiChat, PREVIEW_MODEL } from '@/features/personal/ai'
import { AiError, type AiRequest } from '@/features/personal/generators/types'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { revalidateContent } from '@/server/revalidate'
import { serialize } from '../sanitize'
import { AdminError, type ActionContext } from '../server/action'
import { KIND_COLLECTION, snapshotBeforeSave, tagsForDoc } from '../server/revisions'
import { AiParseError } from './lexicon-ai'
import { changedFields } from './text'

/** Server helpers shared by the lexicon and card-article actions. */

export type SeoKind = 'lexicon' | 'cardArticle'

const ROUTE_KEY = { lexicon: 'lexiconEntry', cardArticle: 'cardArticle' } as const

/** Public path of a lexicon entry / card article (what the proxy answers). */
export function publicPath(kind: SeoKind, lang: Locale, slug: string): string {
  return href(lang, { key: ROUTE_KEY[kind], slug })
}

/** Public path with "{slug}" in place of the slug (live preview of a slug change). */
export function publicPathPattern(kind: SeoKind, lang: Locale): string {
  return publicPath(kind, lang, 'slug-placeholder').replace('slug-placeholder', '{slug}')
}

// ── AI ───────────────────────────────────────────────────────────────────

const AI_CODES: Record<AiError['code'], string> = {
  AI_UNAVAILABLE: 'ai_unavailable',
  AI_RATE_LIMIT: 'rate_limited',
  AI_PAYMENT_REQUIRED: 'seo_ai_payment',
  AI_ERROR: 'ai_failed',
  AI_PARSE_ERROR: 'seo_ai_invalid',
}

/** Throws AdminError('ai_unavailable') when no AI provider is configured (checked before any write). */
export async function requireAi() {
  if (!(await aiConfigured())) throw new AdminError('ai_unavailable')
}

/** One AI call; provider errors become admin error codes. */
export async function runAi(req: AiRequest): Promise<string> {
  await requireAi()
  try {
    return (await geminiChat({ model: PREVIEW_MODEL, ...req })).content ?? ''
  } catch (error) {
    if (error instanceof AiError) throw new AdminError(AI_CODES[error.code] ?? 'ai_failed')
    throw new AdminError('ai_failed')
  }
}

/** Runs a parser; AiParseError → AdminError with its code (the reason goes to the log/audit). */
export function parseAi<T>(ctx: ActionContext, target: string, parse: () => T): T {
  try {
    return parse()
  } catch (error) {
    if (error instanceof AiParseError) {
      console.warn(`[admin:seo] ${target}: ${error.reason}`)
      ctx.audit(target, { reason: error.reason })
      throw new AdminError(error.code)
    }
    throw error
  }
}

// ── Saving ───────────────────────────────────────────────────────────────

/**
 * Stores a 301 from the old public path to the new one (redirects collection, read by the
 * proxy for slugs that no longer exist). Existing redirects that pointed to the old path
 * are re-pointed so there are no chains, and a redirect away from the new path (an earlier
 * rename back to this slug) is removed.
 */
export async function recordSlugRedirect(from: string, to: string, reason: string) {
  if (from === to) return
  const redirects = (await getDb()).collection<Redirect>('redirects')
  const now = new Date()
  await redirects.deleteOne({ _id: to })
  await redirects.updateMany({ to: from }, { $set: { to } })
  await redirects.replaceOne({ _id: from }, { to, reason, createdAt: now }, { upsert: true })
}

export interface UpdateResult {
  changed: boolean
  doc: Document
  /** Set when the slug changed: the stored 301. */
  redirect: { from: string; to: string } | null
}

/**
 * Update of a lexicon entry / card article:
 *   - only fields whose value really differs are written; `updatedAt` changes only when a
 *     text field changed (honest lastmod), never for a slug-only change
 *   - snapshotBeforeSave(kind, _id, ctx, reason) first
 *   - slug change: uniqueness per language + 301 from the old URL
 *   - revalidateContent(tagsForDoc(old, new)) (covers the old slug's tag too)
 * `resetReview`: AI rewrites invalidate an earlier human review.
 */
export async function updateContent(
  kind: SeoKind,
  ctx: ActionContext,
  prev: Document,
  next: { text: object; slug?: string },
  reason: 'save' | 'ai-generate',
  options: { resetReview?: boolean } = {},
): Promise<UpdateResult> {
  const col = (await getDb()).collection(KIND_COLLECTION[kind])
  const text = next.text as Record<string, unknown>
  const textChanges = changedFields(prev, text)
  const slugChanged = next.slug !== undefined && next.slug !== prev.slug
  if (textChanges.length === 0 && !slugChanged) return { changed: false, doc: prev, redirect: null }

  if (slugChanged) {
    const clash = await col.findOne({ lang: prev.lang, slug: next.slug, _id: { $ne: prev._id } }, { projection: { _id: 1 } })
    if (clash) throw new AdminError('invalid_input', { slug: ['slug_taken'] })
  }

  await snapshotBeforeSave(kind, prev._id as ObjectId, ctx, reason)
  const set: Record<string, unknown> = {}
  for (const key of textChanges) set[key] = text[key]
  if (textChanges.length > 0) {
    set.updatedAt = new Date()
    if (options.resetReview) {
      set.reviewedAt = null
      set.reviewedBy = null
    }
  }
  if (slugChanged) set.slug = next.slug
  await col.updateOne({ _id: prev._id }, { $set: set })

  let redirect: UpdateResult['redirect'] = null
  if (slugChanged) {
    redirect = { from: publicPath(kind, prev.lang, prev.slug), to: publicPath(kind, prev.lang, next.slug!) }
    await recordSlugRedirect(redirect.from, redirect.to, `admin-slug-change:${kind}:${String(prev._id)}`)
  }
  const doc = (await col.findOne({ _id: prev._id })) ?? { ...prev, ...set }
  revalidateContent(...tagsForDoc(kind, prev, doc))
  return { changed: true, doc, redirect }
}

/** Insert of a newly generated document (no previous version to snapshot). */
export async function insertContent(kind: SeoKind, doc: Document & { _id: ObjectId }) {
  const col = (await getDb()).collection(KIND_COLLECTION[kind])
  await col.insertOne(doc)
  revalidateContent(...tagsForDoc(kind, doc))
  return doc
}

// ── Reading ──────────────────────────────────────────────────────────────

/** Full document for the editor (+ the reviewer's e-mail for <PolicyControls>). */
export async function loadForEditor(kind: SeoKind, id: string) {
  const db = await getDb()
  const doc = await db.collection(KIND_COLLECTION[kind]).findOne({ _id: new ObjectId(id) })
  if (!doc) throw new AdminError('not_found')
  return withReviewer(doc)
}

export async function withReviewer(doc: Document) {
  let reviewedByEmail: string | null = null
  if (doc.reviewedBy instanceof ObjectId) {
    const user = await (await getDb()).collection('users').findOne({ _id: doc.reviewedBy }, { projection: { email: 1 } })
    reviewedByEmail = (user?.email as string | undefined) ?? null
  }
  return { ...(serialize(doc) as Record<string, unknown>), reviewedByEmail }
}
