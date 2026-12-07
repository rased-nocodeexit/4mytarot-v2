'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { revalidateContent } from '@/server/revalidate'
import { REVISION_KINDS, type RevisionKind } from '../types'
import { AdminError, adminAction, zObjectId } from '../server/action'
import { adminCollections } from '../server/db'
import { KIND_COLLECTION, getRevision, listRevisions, snapshotBeforeSave, tagsForDoc } from '../server/revisions'

/**
 * Index policy and revision history for lexicon entries, card articles, guides and blog
 * posts (new in v2): "mark as reviewed", the "indexable" toggle, publish toggle, and
 * restoring an earlier version. Every change snapshots the previous document first and
 * revalidates the public pages.
 */
const POLICY_KINDS = ['lexicon', 'cardArticle', 'guide', 'blog'] as const
const Kind = z.enum(POLICY_KINDS)

async function updatePolicy(
  kind: RevisionKind,
  id: string,
  set: Record<string, unknown>,
  ctx: Parameters<typeof snapshotBeforeSave>[2],
  reason: string,
) {
  const _id = new ObjectId(id)
  const { db } = await adminCollections()
  const previous = await snapshotBeforeSave(kind, _id, ctx, reason)
  if (!previous) throw new AdminError('not_found')
  await db.collection(KIND_COLLECTION[kind]).updateOne({ _id }, { $set: set })
  revalidateContent(...tagsForDoc(kind, previous))
  return previous
}

export const markReviewed = adminAction(
  'content.markReviewed',
  z.object({ kind: Kind, id: zObjectId, reviewed: z.boolean().default(true) }),
  async ({ kind, id, reviewed }, ctx) => {
    const now = new Date()
    ctx.audit(`${kind}:${id}`)
    await updatePolicy(
      kind,
      id,
      reviewed ? { reviewedAt: now, reviewedBy: ctx.user._id } : { reviewedAt: null, reviewedBy: null },
      ctx,
      reviewed ? 'review' : 'unreview',
    )
    return { reviewedAt: reviewed ? now.toISOString() : null, reviewedBy: reviewed ? ctx.user.email : null }
  },
)

export const setIndexable = adminAction(
  'content.setIndexable',
  z.object({ kind: Kind, id: zObjectId, indexable: z.boolean() }),
  async ({ kind, id, indexable }, ctx) => {
    ctx.audit(`${kind}:${id}`)
    await updatePolicy(kind, id, { indexable }, ctx, indexable ? 'indexable-on' : 'indexable-off')
    return { indexable }
  },
)

export const setPublished = adminAction(
  'content.setPublished',
  z.object({ kind: Kind, id: zObjectId, isPublished: z.boolean() }),
  async ({ kind, id, isPublished }, ctx) => {
    ctx.audit(`${kind}:${id}`)
    const set: Record<string, unknown> = { isPublished }
    if (kind === 'blog' && isPublished) set.publishedAt = new Date()
    await updatePolicy(kind, id, set, ctx, isPublished ? 'publish' : 'unpublish')
    return { isPublished }
  },
)

export const getRevisions = adminAction(
  'content.revisions',
  z.object({ kind: z.enum(REVISION_KINDS), id: zObjectId }),
  async ({ kind, id }) => listRevisions(kind, new ObjectId(id)),
  { audit: false },
)

/** The stored snapshot of one revision, as JSON text for the diff/preview dialog. */
export const getRevisionSnapshot = adminAction(
  'content.revisionSnapshot',
  z.object({ revisionId: zObjectId }),
  async ({ revisionId }) => {
    const rev = await getRevision(new ObjectId(revisionId))
    if (!rev) throw new AdminError('not_found')
    const { _id, ...rest } = rev.snapshot as Record<string, unknown>
    return { id: String(_id), json: JSON.stringify(rest, (_k, v) => (v instanceof ObjectId ? v.toHexString() : v), 2) }
  },
  { audit: false },
)

export const restoreRevision = adminAction(
  'content.restoreRevision',
  z.object({ revisionId: zObjectId }),
  async ({ revisionId }, ctx) => {
    const rev = await getRevision(new ObjectId(revisionId))
    if (!rev) throw new AdminError('not_found')
    ctx.audit(`${rev.kind}:${rev.docId.toHexString()}`, { revisionId })
    const { db } = await adminCollections()
    const current = await snapshotBeforeSave(rev.kind, rev.docId, ctx, 'restore')
    const { _id, ...fields } = rev.snapshot as Record<string, unknown>
    void _id
    await db.collection(rev.collection).replaceOne({ _id: rev.docId }, { ...fields, updatedAt: new Date() }, { upsert: true })
    revalidateContent(...tagsForDoc(rev.kind, current, rev.snapshot))
    return { restored: true }
  },
)
