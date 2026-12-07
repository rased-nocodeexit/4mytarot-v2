/** /sitemap-seo-articles.xml (v1 URL). Rules: src/features/sitemap/policy.ts. */
import { sitemapPart } from '@/features/sitemap/data'
import { urlsetXml, xmlResponse } from '@/features/sitemap/policy'

export async function GET() {
  return xmlResponse(urlsetXml(await sitemapPart('seo-articles')))
}
