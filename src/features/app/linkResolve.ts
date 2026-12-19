import 'server-only'
import { appTarget, SITE_ORIGIN, type AppTarget } from '@/features/app/blocks'
import { lexiconLinkContext } from '@/features/app/linkIndex'
import { isLocale, type Locale } from '@/routes/locales'
import { href, resolvePath } from '@/routes/registry'
import { checkSlug, storedRedirect } from '@/server/slugIndex'

export interface ResolvedLink {
  /** The website URL after redirects (open it in the browser when `app` is null). */
  url: string
  /** Language of the page (articles are per language). */
  lang: Locale | null
  /** The app screen of the page, null when the app has none. */
  app: AppTarget | null
}

/** Path of a website URL of this site (or a bare path), null for other hosts. */
export function sitePathOf(input: string): string | null {
  const raw = input.trim()
  if (raw.startsWith('/')) return raw.split(/[?#]/)[0]
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    if (url.hostname !== '4mytarot.com' && url.hostname !== 'www.4mytarot.com') return null
    return url.pathname
  } catch {
    return null
  }
}

const SLUG_KEYS = new Set(['lexiconEntry', 'cardArticle', 'guideArticle', 'blogPost'])

/**
 * The app screen of a website URL, following the site's own redirects (old slugs, missing
 * slash, legacy URLs) at most a few hops, exactly as the proxy would answer the browser.
 */
export async function resolveAppLink(input: string): Promise<ResolvedLink | null> {
  let path = sitePathOf(input)
  if (!path) return null
  for (let hop = 0; hop < 4; hop++) {
    const resolution = resolvePath(path)
    if (resolution.kind === 'redirect') {
      path = resolution.location
      continue
    }
    if (resolution.kind === 'not-found') {
      const stored = await storedRedirect(path)
      if (!stored) return { url: `${SITE_ORIGIN}${path}`, lang: null, app: null }
      path = stored
      continue
    }
    const { locale, route } = resolution
    if (SLUG_KEYS.has(route.key) && 'slug' in route) {
      const key = route.key as 'lexiconEntry' | 'cardArticle' | 'guideArticle' | 'blogPost'
      const check = await checkSlug(key, locale, route.slug, (s) => href(locale, key === 'cardArticle' ? { key: 'cardArticle', slug: s } : { key: 'lexiconEntry', slug: s }))
      if (check.kind === 'redirect') {
        path = check.location
        continue
      }
      if (check.kind === 'missing') {
        const stored = await storedRedirect(path)
        if (!stored) return { url: `${SITE_ORIGIN}${path}`, lang: locale, app: null }
        path = stored
        continue
      }
    }
    const ctx = await lexiconLinkContext(locale)
    return { url: `${SITE_ORIGIN}${path}`, lang: isLocale(locale) ? locale : null, app: appTarget(route, ctx) }
  }
  return { url: `${SITE_ORIGIN}${path}`, lang: null, app: null }
}
