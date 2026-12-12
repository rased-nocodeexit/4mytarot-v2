import type { Metadata } from 'next'
import { DEFAULT_LOCALE, type Locale } from '@/routes/locales'
import { alternates as routeAlternates, href, type Route } from '@/routes/registry'
import { OG_LOCALE, SITE_NAME, absoluteUrl } from './site'

const TITLE_MAX = 65
const DESCRIPTION_MAX = 160

export function clamp(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 20)).replace(/[\s,;:–-]+$/, '')}…`
}

/**
 * v1 SEOHead rule: Google cuts titles after ~60–65 characters, so a longer title loses its
 * trailing "| 4mytarot.com" brand, but the words that rank are never cut.
 */
export function pageTitle(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > TITLE_MAX ? clean.replace(/\s*[|–-]\s*4mytarot(\.com)?\s*$/i, '') : clean
}

export interface PageSeo {
  locale: Locale
  route: Route
  title: string
  description: string
  /** false → noindex,follow; left out of sitemap and hreflang. Default true. */
  indexable?: boolean
  /** Per-locale slugs for DB routes, so hreflang only lists real translations. */
  slugsByLocale?: Partial<Record<Locale, string>>
  /** Locales whose version of this page is indexable (default: all that exist). */
  indexableLocales?: Locale[]
  image?: { url: string; width: number; height: number; alt: string }
  type?: 'website' | 'article'
  publishedTime?: Date
  modifiedTime?: Date
}

/**
 * The one way pages build their metadata: self-referencing canonical, hreflang for
 * every indexable translation + x-default (German), robots, Open Graph and Twitter.
 */
export function pageMetadata(seo: PageSeo): Metadata {
  const indexable = seo.indexable !== false
  const path = href(seo.locale, seo.route)
  const canonical = absoluteUrl(path)

  const languages: Record<string, string> = {}
  if (indexable) {
    const list = routeAlternates(seo.route, seo.slugsByLocale).filter(
      (a) => !seo.indexableLocales || seo.indexableLocales.includes(a.locale),
    )
    // hreflang only when there is a real translation to point to. A page whose other
    // translations are all noindex (the German-only love card articles) gets none — v1 printed
    // a self entry + x-default there, which disagreed with the sitemap (no alternates for a
    // single language) and tells Google nothing.
    if (list.length > 1) {
      for (const a of list) languages[a.locale] = absoluteUrl(a.href)
      const xDefault = list.find((a) => a.locale === DEFAULT_LOCALE) ?? list[0]
      languages['x-default'] = absoluteUrl(xDefault.href)
    }
  }

  const title = pageTitle(seo.title)
  const description = clamp(seo.description, DESCRIPTION_MAX)
  const image = seo.image ?? {
    url: absoluteUrl('/og/default.jpg'),
    width: 1200,
    height: 630,
    alt: title,
  }

  return {
    title: { absolute: title },
    description,
    alternates: { canonical, languages: Object.keys(languages).length ? languages : undefined },
    robots: indexable
      ? { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 }
      : { index: false, follow: true },
    openGraph: {
      type: seo.type ?? 'website',
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      locale: OG_LOCALE[seo.locale],
      images: [{ ...image, url: absoluteUrl(image.url) }],
      ...(seo.type === 'article'
        ? {
            publishedTime: seo.publishedTime?.toISOString(),
            modifiedTime: seo.modifiedTime?.toISOString(),
          }
        : {}),
    },
    twitter: { card: 'summary_large_image', title, description, images: [absoluteUrl(image.url)] },
  }
}

/** Private pages (account, checkout, partner portal): never indexed, links not followed. */
export function privateMetadata(title: string): Metadata {
  return { title: { absolute: `${title} | ${SITE_NAME}` }, robots: { index: false, follow: false } }
}
