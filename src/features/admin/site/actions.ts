'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { AdTag, LanguageSetting } from '@/db/schemas/content'
import { LOCALES } from '@/routes/locales'
import { revalidateContent } from '@/server/revalidate'
import { AdminError, adminAction, zObjectId } from '../server/action'
import { SITE_TAGS } from './tags'

/** Languages (v1 AdminLanguages) and ad / tracking tags (v1 useAdTagMutations). */

export const setLanguageEnabled = adminAction(
  'languages.setEnabled',
  z.object({ locale: z.enum(LOCALES), isEnabled: z.boolean() }),
  async ({ locale, isEnabled }, ctx) => {
    ctx.audit(`language:${locale}`)
    const col = (await getDb()).collection<LanguageSetting>('languageSettings')
    if (!isEnabled) {
      // v1 rules: the admin's own (current) language and the last enabled one stay on.
      if (locale === ctx.locale) throw new AdminError('cannot_disable_current')
      const enabled = await col.countDocuments({ isEnabled: true, _id: { $ne: locale } })
      if (enabled < 1) throw new AdminError('at_least_one')
    }
    await col.updateOne(
      { _id: locale },
      { $set: { isEnabled, updatedBy: ctx.user._id, updatedAt: new Date() } },
      { upsert: true },
    )
    revalidateContent(SITE_TAGS.languages)
    return { locale, isEnabled }
  },
)

const AdTagInput = z.object({
  id: zObjectId.optional(),
  provider: z.string().trim().min(1).max(40),
  tagName: z.string().trim().min(1).max(120),
  tagContent: z.string().trim().min(1).max(20_000),
  placement: z.enum(['head', 'body_start', 'body_end']),
  sortOrder: z.number().int().min(0).max(10_000),
  isActive: z.boolean(),
})

const adTags = async () => (await getDb()).collection<AdTag>('adTags')

export const saveAdTag = adminAction('adTags.save', AdTagInput, async ({ id, ...fields }, ctx) => {
  const col = await adTags()
  const now = new Date()
  if (id) {
    const res = await col.updateOne({ _id: new ObjectId(id) }, { $set: { ...fields, updatedAt: now } })
    if (res.matchedCount === 0) throw new AdminError('not_found')
    ctx.audit(`adTag:${id}`, { ...fields, tagContent: `${fields.tagContent.length} chars` })
  } else {
    const _id = new ObjectId()
    await col.insertOne({ _id, ...fields, createdAt: now, updatedAt: now })
    ctx.audit(`adTag:${_id.toHexString()}`, { ...fields, tagContent: `${fields.tagContent.length} chars` })
  }
  revalidateContent(SITE_TAGS.adTags)
  return null
})

export const setAdTagActive = adminAction(
  'adTags.setActive',
  z.object({ id: zObjectId, isActive: z.boolean() }),
  async ({ id, isActive }, ctx) => {
    ctx.audit(`adTag:${id}`)
    const res = await (await adTags()).updateOne({ _id: new ObjectId(id) }, { $set: { isActive, updatedAt: new Date() } })
    if (res.matchedCount === 0) throw new AdminError('not_found')
    revalidateContent(SITE_TAGS.adTags)
    return null
  },
)

export const deleteAdTag = adminAction('adTags.delete', z.object({ id: zObjectId }), async ({ id }, ctx) => {
  ctx.audit(`adTag:${id}`)
  await (await adTags()).deleteOne({ _id: new ObjectId(id) })
  revalidateContent(SITE_TAGS.adTags)
  return null
})
