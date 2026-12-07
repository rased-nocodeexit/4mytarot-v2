import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { getTranslator } from '@/i18n/server'
import type { Locale } from '@/routes/locales'
import { getPageContent, TAGS } from '@/server/content'
import { pageMetadata } from '@/seo/metadata'
import type { Route } from '@/routes/registry'
import { sanitizeCmsHtml } from './sanitize'

/**
 * Sanitised CMS rich text of one page section (v1 useDynamicContent(pageKey).getHtml),
 * or null when the admin has not published one for this language: the page then
 * shows the v1 fallback text from the translation tables.
 */
export async function cmsHtml(pageKey: string, locale: Locale, sectionKey = 'content'): Promise<string | null> {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.pages, `page:${pageKey}`)
  const sections = await getPageContent(pageKey, locale)
  const raw = sections[sectionKey]?.content
  if (!raw?.trim()) return null
  const html = sanitizeCmsHtml(raw)
  return html || null
}

/** v1 SEOHead: a title over 65 characters loses its "| 4mytarot" suffix before anything is cut. */
export function seoTitle(title: string): string {
  return title.length > 65 ? title.replace(/\s*[|–-]\s*4mytarot(\.com)?\s*$/i, '') : title
}

/** Metadata from the page's v1 translation keys (`<prefix>.meta.title` / `.meta.description`). */
export async function metadataFromKeys(locale: Locale, route: Route, prefix: string, image?: { url: string; alt?: string }) {
  const { t } = await getTranslator(locale)
  const title = seoTitle(t(`${prefix}.meta.title`))
  return pageMetadata({
    locale,
    route,
    title,
    description: t(`${prefix}.meta.description`),
    image: image ? { url: image.url, width: 1200, height: 630, alt: image.alt ?? title } : undefined,
  })
}
