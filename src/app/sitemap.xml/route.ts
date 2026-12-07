/** Sitemap index at the v1 URL, listing the four parts (see src/features/sitemap/policy.ts). */
import { sitemapIndex } from '@/features/sitemap/data'
import { sitemapIndexXml, xmlResponse } from '@/features/sitemap/policy'

export async function GET() {
  return xmlResponse(sitemapIndexXml(await sitemapIndex()))
}
