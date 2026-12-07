import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { getDb } from '@/db/client'
import type { AdTag } from '@/db/schemas/content'
import { SITE_TAGS } from '@/features/admin/site/tags'
import { AdTagInjector, type InjectedTag } from './AdTagInjector.client'

export type AdTagPlacement = 'head' | 'body_start' | 'body_end'

/** Active tags of one placement, cached and revalidated by the admin (tag "ad-tags"). */
async function activeAdTags(placement: AdTagPlacement): Promise<InjectedTag[]> {
  'use cache'
  cacheLife('days')
  cacheTag(SITE_TAGS.adTags)
  const db = await getDb()
  // v1 stored "body" (appended to <body>) — treated as body_end.
  const placements = placement === 'body_end' ? ['body_end', 'body'] : [placement]
  const docs = await db
    .collection<AdTag>('adTags')
    .find({ isActive: true, placement: { $in: placements as AdTag['placement'][] } }, { projection: { tagContent: 1, sortOrder: 1 } })
    .sort({ sortOrder: 1 })
    .toArray()
  return docs.map((d) => ({ id: d._id.toHexString(), html: d.tagContent }))
}

/**
 * Admin-managed ad / tracking tags (Meta Pixel, TikTok …) for one placement, port of v1
 * AdTagInjector. Nothing is injected before the visitor granted *marketing* consent in
 * the cookie banner (GDPR / CH-DSG); withdrawing consent removes the tags again.
 * Mount once per placement in the public layout, e.g.
 *   <AdTags placement="head" /> <AdTags placement="body_start" /> <AdTags placement="body_end" />
 * Renders nothing into the server HTML (the markup is only added client-side after consent).
 */
export async function AdTags({ placement }: { placement: AdTagPlacement }) {
  const tags = await activeAdTags(placement)
  if (tags.length === 0) return null
  return <AdTagInjector placement={placement} tags={tags} />
}
