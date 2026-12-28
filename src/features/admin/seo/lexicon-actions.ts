'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { LexiconEntry } from '@/db/schemas/content'
import { loadCards } from '@/features/cards/server'
import { revalidateContent } from '@/server/revalidate'
import { AdminError, adminAction, zObjectId } from '../server/action'
import { snapshotBeforeSave, tagsForDoc } from '../server/revisions'
import { buildLexiconPrompt, parseLexiconResponse } from './lexicon-ai'
import { lexiconSaveSchema, zCardId, zLocale } from './schemas'
import { insertContent, loadForEditor, parseAi, requireAi, runAi, updateContent, withReviewer } from './server'
import { lexiconSlug } from './slug'
import type { LexiconDoc, SaveResult } from './types'

/**
 * Lexicon admin (v1 AdminLexikon + useLexiconAdmin + generate-lexicon-entry). Publishing a
 * single entry, indexable and review go through actions/content-policy.ts.
 */
const col = async () => (await getDb()).collection<LexiconEntry>('lexiconEntries')

export const getLexiconEntry = adminAction(
  'lexicon.get',
  z.object({ id: zObjectId }),
  async ({ id }) => (await loadForEditor('lexicon', id)) as unknown as LexiconDoc,
  { audit: false },
)

export const saveLexiconEntry = adminAction('lexicon.save', lexiconSaveSchema, async (input, ctx): Promise<SaveResult<LexiconDoc>> => {
  ctx.audit(`lexicon:${input.id}`)
  const prev = await (await col()).findOne({ _id: new ObjectId(input.id) })
  if (!prev) throw new AdminError('not_found')
  const { id: _id, slug, ...text } = input
  void _id
  const result = await updateContent('lexicon', ctx, prev, { text, slug }, 'save')
  if (result.redirect) ctx.audit(`lexicon:${input.id}`, { ...text, slug, redirect: result.redirect })
  return { changed: result.changed, redirect: result.redirect, doc: (await withReviewer(result.doc)) as unknown as LexiconDoc }
})

/**
 * v1 generate-lexicon-entry with `preserve`: an existing entry keeps its slug (live URL),
 * published state and card name; only the four layers, meta description and keywords are
 * replaced. A missing entry is created as an unpublished, noindex draft.
 */
export const generateLexiconEntry = adminAction(
  'lexicon.generate',
  z.object({ cardId: zCardId, lang: zLocale }),
  async ({ cardId, lang }, ctx): Promise<{ created: boolean; doc: LexiconDoc }> => {
    await requireAi()
    const target = `lexicon:${lang}:${cardId}`
    ctx.audit(target)
    const lexicon = await col()
    const existing = await lexicon.findOne({ cardId, lang })
    const cardName = existing?.cardName || (await loadCards(lang)).name(cardId)
    const prompt = buildLexiconPrompt(cardName, lang)
    const content = await runAi({ system: prompt.system, user: prompt.user, temperature: 0.7, timeoutMs: 120_000 })
    const fields = parseAi(ctx, target, () => parseLexiconResponse(content))

    if (existing) {
      const result = await updateContent('lexicon', ctx, existing, { text: fields }, 'ai-generate', { resetReview: true })
      return { created: false, doc: (await withReviewer(result.doc)) as unknown as LexiconDoc }
    }
    const now = new Date()
    const doc: LexiconEntry = {
      _id: new ObjectId(),
      cardId,
      lang,
      slug: lexiconSlug(cardName, lang),
      cardName,
      ...fields,
      isPublished: false,
      indexable: false,
      reviewedAt: null,
      reviewedBy: null,
      createdAt: now,
      updatedAt: now,
    }
    await insertContent('lexicon', doc)
    return { created: true, doc: (await withReviewer(doc)) as unknown as LexiconDoc }
  },
)

/** v1 publishAll: every unpublished entry of the language (each snapshotted first). */
export const publishAllLexicon = adminAction('lexicon.publishAll', z.object({ lang: zLocale }), async ({ lang }, ctx) => {
  ctx.audit(`lexicon:${lang}:*`)
  const lexicon = await col()
  const drafts = await lexicon.find({ lang, isPublished: false }, { projection: { _id: 1, lang: 1, slug: 1 } }).toArray()
  for (const d of drafts) await snapshotBeforeSave('lexicon', d._id, ctx, 'publish')
  if (drafts.length > 0) {
    await lexicon.updateMany({ _id: { $in: drafts.map((d) => d._id) } }, { $set: { isPublished: true } })
    revalidateContent(...tagsForDoc('lexicon', ...drafts))
  }
  return { count: drafts.length }
})
