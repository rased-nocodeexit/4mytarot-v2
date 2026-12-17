import { cacheLife, cacheTag } from 'next/cache'
import { contentVersion } from '@/features/app/content'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { LEGAL_CMS_KEYS, buildLegalDoc, isLegalPage, type AppLegalDoc, type LegalPage } from '@/features/app/legal'
import { lexiconLinkContext } from '@/features/app/linkIndex'
import { LEGAL_TEXTS_MODIFIED, cmsHtml } from '@/features/legal/server'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { TAGS } from '@/server/content'

/** Cached like the pages (the CMS tag: an admin edit refreshes it). */
async function cachedLegal(lang: Locale, page: LegalPage): Promise<AppLegalDoc & { version: string }> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.pages, 'app-legal')
  const key = LEGAL_CMS_KEYS[page]
  // Affiliate terms: any CMS text counts (as on the page); the others only after the code texts' date.
  const [{ t }, cms, links] = await Promise.all([
    getTranslator(lang),
    key ? cmsHtml(key, lang, 'content', page === 'affiliate-terms' ? undefined : LEGAL_TEXTS_MODIFIED) : Promise.resolve(null),
    lexiconLinkContext(lang),
  ])
  const doc = buildLegalDoc(lang, page, (k) => t(k), cms, links)
  return { version: contentVersion(doc), ...doc }
}

/**
 * GET /api/app/v1/legal/<lang>/<page> → a legal page as sections of blocks
 * (src/features/app/legal.ts). Pages: privacy, terms, imprint, disclaimer, ads-disclaimer,
 * affiliate-terms. Public, ETag. Unknown page: 404 not_found.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/legal/[lang]/[page]'>) {
  const { lang, page } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  if (!isLegalPage(page)) return Response.json({ error: 'not_found' }, { status: 404 })
  return versionedJson(request, await cachedLegal(lang, page))
}
