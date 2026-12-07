/** /image-sitemap.xml (v1 URL): each indexable lexicon page with its card image. */
import { imageSitemap } from '@/features/sitemap/data'
import { urlsetXml, xmlResponse } from '@/features/sitemap/policy'

export async function GET() {
  return xmlResponse(urlsetXml(await imageSitemap()))
}
