import 'server-only'
import { ObjectId, type Document } from 'mongodb'
import { TAGS } from '@/server/content'
import type { Locale } from '@/routes/locales'
import type { ContentRevisionDoc, RevisionKind } from '../types'
import type { AdminContext } from './guard'
import { adminCollections } from './db'

/** Mongo collection per revisioned content kind. */
export const KIND_COLLECTION: Record<RevisionKind, string> = {
  lexicon: 'lexiconEntries',
  cardArticle: 'cardArticles',
  guide: 'guides',
  blog: 'blogPosts',
  pageContent: 'pageContents',
}

/** Cache tags of the public blog (no shared TAGS entry yet — see the admin report). */
export const BLOG_TAGS = {
  list: 'blog-posts',
  post: (slug: string) => `blog:${slug}`,
}

/** Cache tags to revalidate after a document of `kind` changed (old and new slug). */
export function tagsForDoc(kind: RevisionKind, ...docs: (Document | null | undefined)[]): string[] {
  const tags = new Set<string>(['sitemap'])
  for (const doc of docs) {
    if (!doc) continue
    switch (kind) {
      case 'lexicon':
        tags.add(TAGS.lexicon)
        if (doc.lang && doc.slug) tags.add(TAGS.lexiconEntry(doc.lang as Locale, doc.slug))
        break
      case 'cardArticle':
        tags.add(TAGS.cardArticles)
        if (doc.lang && doc.slug) tags.add(TAGS.cardArticle(doc.lang as Locale, doc.slug))
        break
      case 'guide':
        tags.add(TAGS.guides)
        break
      case 'blog':
        tags.add(BLOG_TAGS.list)
        if (doc.slug) tags.add(BLOG_TAGS.post(doc.slug))
        break
      case 'pageContent':
        tags.add(TAGS.pages)
        if (doc.pageKey) tags.add(`page:${doc.pageKey}`)
        break
    }
  }
  return [...tags]
}

/**
 * Stores the current version of a document before it is overwritten. Call it right
 * before every update of revisioned content. Returns the previous document (or null
 * for a new document) so callers can compare / revalidate old slugs.
 */
export async function snapshotBeforeSave(
  kind: RevisionKind,
  docId: ObjectId,
  ctx: Pick<AdminContext, 'user'>,
  reason = 'save',
): Promise<Document | null> {
  const { db, revisions } = await adminCollections()
  const previous = await db.collection(KIND_COLLECTION[kind]).findOne({ _id: docId })
  if (!previous) return null
  await revisions.insertOne({
    _id: new ObjectId(),
    kind,
    collection: KIND_COLLECTION[kind],
    docId,
    snapshot: previous,
    reason,
    savedAt: new Date(),
    savedBy: ctx.user._id,
    savedByEmail: ctx.user.email,
  })
  return previous
}

export interface RevisionSummary {
  id: string
  reason: string
  savedAt: string
  savedByEmail: string
  /** updatedAt of the snapshot (= when that version was written). */
  versionDate: string | null
}

export async function listRevisions(kind: RevisionKind, docId: ObjectId, limit = 50): Promise<RevisionSummary[]> {
  const { revisions } = await adminCollections()
  const rows = await revisions
    .find({ kind, docId }, { projection: { reason: 1, savedAt: 1, savedByEmail: 1, 'snapshot.updatedAt': 1 } })
    .sort({ savedAt: -1 })
    .limit(limit)
    .toArray()
  return rows.map((r) => ({
    id: r._id.toHexString(),
    reason: r.reason,
    savedAt: r.savedAt.toISOString(),
    savedByEmail: r.savedByEmail,
    versionDate: r.snapshot?.updatedAt instanceof Date ? r.snapshot.updatedAt.toISOString() : null,
  }))
}

export async function getRevision(id: ObjectId): Promise<ContentRevisionDoc | null> {
  const { revisions } = await adminCollections()
  return revisions.findOne({ _id: id })
}
