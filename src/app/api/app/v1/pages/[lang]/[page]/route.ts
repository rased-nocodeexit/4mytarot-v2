import { cacheLife, cacheTag } from 'next/cache'
import { contentVersion } from '@/features/app/content'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { lexiconLinkContext } from '@/features/app/linkIndex'
import { readLongformSource } from '@/features/app/longform'
import { buildAppPage, isAppPage, type AppPageDoc, type AppPageId } from '@/features/app/pages'
import { cmsHtml } from '@/features/legal/server'
import { getTranslator } from '@/i18n/server'
import { isLocale, type Locale } from '@/routes/locales'
import { TAGS } from '@/server/content'

/** Cached like the pages (the CMS tag: an admin edit of the About text refreshes it). */
async function cachedPage(lang: Locale, page: AppPageId): Promise<AppPageDoc & { version: string }> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.pages, 'app-pages')
  const about = page === 'about'
  const [{ t }, cms, longform, links] = await Promise.all([
    getTranslator(lang),
    about ? cmsHtml('about', lang) : Promise.resolve(null),
    about ? readLongformSource('pages', lang, 'ueber-uns') : Promise.resolve(null),
    lexiconLinkContext(lang),
  ])
  const explainer = longform ? { title: longform.meta.title?.trim() || null, markdown: longform.markdown } : null
  const doc = buildAppPage(lang, page, (k) => t(k), { cms, explainer, links })
  return { version: contentVersion(doc), ...doc }
}

/**
 * GET /api/app/v1/pages/<lang>/<page> → the About, FAQ or "Why 4mytarot" page as sections of
 * blocks (src/features/app/pages.ts). Pages: about, faq, why-us. Public, ETag. Unknown page:
 * 404 not_found.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/pages/[lang]/[page]'>) {
  const { lang, page } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  if (!isAppPage(page)) return Response.json({ error: 'not_found' }, { status: 404 })
  return versionedJson(request, await cachedPage(lang, page))
}
