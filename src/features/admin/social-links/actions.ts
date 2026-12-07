'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { getDb } from '@/db/client'
import type { SocialLink } from '@/db/schemas/content'
import { TAGS, revalidateContent } from '@/server/revalidate'
import { AdminError, adminAction, zObjectId } from '../server/action'

/** Port of v1 useSocialLinkMutations (social_links insert / update / delete). */
const col = async () => (await getDb()).collection<SocialLink>('socialLinks')

const Url = z.url({ protocol: /^https?$/ }).max(500)

export const saveSocialLink = adminAction(
  'socialLinks.save',
  z.object({
    id: zObjectId.optional(),
    platform: z.string().trim().min(1).max(40),
    url: Url,
    sortOrder: z.number().int().min(0).max(10000),
  }),
  async ({ id, platform, url, sortOrder }, ctx) => {
    const links = await col()
    const now = new Date()
    if (id) {
      const res = await links.updateOne({ _id: new ObjectId(id) }, { $set: { platform, url, sortOrder, updatedAt: now } })
      if (res.matchedCount === 0) throw new AdminError('not_found')
      ctx.audit(`socialLink:${id}`)
    } else {
      const _id = new ObjectId()
      await links.insertOne({ _id, platform, url, sortOrder, isActive: true, createdAt: now, updatedAt: now })
      ctx.audit(`socialLink:${_id.toHexString()}`)
    }
    revalidateContent(TAGS.social)
    return null
  },
)

export const setSocialLinkActive = adminAction(
  'socialLinks.setActive',
  z.object({ id: zObjectId, isActive: z.boolean() }),
  async ({ id, isActive }, ctx) => {
    ctx.audit(`socialLink:${id}`)
    const res = await (await col()).updateOne({ _id: new ObjectId(id) }, { $set: { isActive, updatedAt: new Date() } })
    if (res.matchedCount === 0) throw new AdminError('not_found')
    revalidateContent(TAGS.social)
    return null
  },
)

export const deleteSocialLink = adminAction('socialLinks.delete', z.object({ id: zObjectId }), async ({ id }, ctx) => {
  ctx.audit(`socialLink:${id}`)
  await (await col()).deleteOne({ _id: new ObjectId(id) })
  revalidateContent(TAGS.social)
  return null
})
