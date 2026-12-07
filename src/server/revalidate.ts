import 'server-only'
import { revalidateTag } from 'next/cache'
import { invalidateSlugIndex } from '@/server/slugIndex'
import { TAGS } from '@/server/content'

/**
 * Call after any content edit in the admin: refreshes the cached pages that read the
 * changed data and the proxy's slug index (new/removed slugs answer 200/404 at once).
 * Also the place to ping IndexNow for changed URLs (src/server/indexnow.ts).
 */
export function revalidateContent(...tags: string[]) {
  for (const tag of tags) revalidateTag(tag, 'max')
  invalidateSlugIndex()
}

export { TAGS }
