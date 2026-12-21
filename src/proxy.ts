/**
 * Every page request passes through the route registry:
 *   - a known URL is rewritten to its app/ folder (English structure),
 *   - a legacy or malformed URL gets ONE 301 to its canonical URL,
 *   - anything else is a real 404 for every user agent (no soft 404s).
 *
 * Users and crawlers get identical responses; there is no bot detection.
 * Next's own trailing-slash redirect is off (skipTrailingSlashRedirect), so the
 * slash is added here in the same hop as any other correction.
 */
import { NextResponse, type NextRequest } from 'next/server'
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from '@/routes/locales'
import { href, internalPath, resolvePath, type Route } from '@/routes/registry'
import { NOT_FOUND_LOCALE_HEADER } from '@/routes/notFound'
import { STAFF_COOKIE, STAFF_COOKIE_MAX_AGE } from '@/routes/staffCookie'
import { asciiSpellings } from '@/server/legacySlug'
import { checkSlug, storedRedirect } from '@/server/slugIndex'

/**
 * Unknown URLs are rewritten to /<lang>/_404/: a valid locale (so the [lang] layout renders
 * nothing of its own) and no page, so Next serves app/global-not-found.tsx with status 404.
 * The request carries the URL's language (German when the path has none) in
 * NOT_FOUND_LOCALE_HEADER, so the 404 text is rendered on the server in that language.
 * Never add a top-level dynamic segment under app/[lang]/, or this path would start matching it.
 */
function rewriteNotFound(request: NextRequest, pathname: string) {
  const first = pathname.split('/')[1]?.toLowerCase() ?? ''
  const locale = isLocale(first) ? first : DEFAULT_LOCALE
  const target = request.nextUrl.clone()
  target.pathname = `/${locale}/_404/`
  const headers = new Headers(request.headers)
  headers.set(NOT_FOUND_LOCALE_HEADER, locale)
  return NextResponse.rewrite(target, { request: { headers } })
}

/**
 * Absolute redirect target that keeps the query string. Built with a plain URL:
 * NextURL re-formats the pathname and dropped the trailing slash, which turned
 * "/de" → "/de/" into a redirect loop.
 */
function permanentRedirect(request: NextRequest, location: string) {
  const target = new URL(location, request.url)
  target.search = request.nextUrl.search
  return NextResponse.redirect(target, 301)
}

/** Both names of the session cookie (src/server/auth/session.ts: __Host- prefix on HTTPS). */
const SESSION_COOKIES = ['__Host-4m_session', '4m_session']

/**
 * Member and partner pages need a session. Without a session cookie the visitor gets a
 * real 307 to the login page (with ?next=) before any rendering; the page guards
 * (requireUserPage / requireRolePage) still check the session itself, so a stale or
 * forged cookie is handled there.
 */
function loginRedirect(request: NextRequest, route: Route, locale: Locale): NextResponse | null {
  const isPrivate =
    route.key === 'dashboard' ||
    route.key === 'profile' ||
    route.key === 'myReadings' ||
    (route.key === 'partnerArea' && route.section !== 'set-password')
  if (!isPrivate || SESSION_COOKIES.some((name) => request.cookies.has(name))) return null
  const returnTo = request.nextUrl.pathname + request.nextUrl.search
  const target = new URL(href(locale, { key: 'login' }), request.url)
  target.searchParams.set('next', returnTo)
  const response = NextResponse.redirect(target, 307)
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

function rewrite(request: NextRequest, pathname: string) {
  const target = request.nextUrl.clone()
  target.pathname = pathname
  return NextResponse.rewrite(target)
}

/**
 * v1 DomainRedirect: on the production deployment every page request that arrives on another
 * host (www., the server's own name, an old domain) gets one 301 to the canonical origin
 * (SITE_URL), path and query kept. Local hosts and non-production deployments are untouched.
 */
function canonicalHostRedirect(request: NextRequest): NextResponse | null {
  if (process.env.SITE_ENV !== 'production' || !process.env.SITE_URL) return null
  const canonical = new URL(process.env.SITE_URL)
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '').split(',')[0].trim().toLowerCase()
  const hostname = host.replace(/:\d+$/, '')
  if (!hostname || hostname === canonical.hostname || hostname === 'localhost' || hostname === '127.0.0.1') return null
  const target = new URL(request.nextUrl.pathname + request.nextUrl.search, canonical.origin)
  return NextResponse.redirect(target, 301)
}

/**
 * Early-v1 slugs with umlauts or accents ("/de/ratgeber/karten/könig-der-stäbe-…"): the last
 * segment transliterated, when that names an existing page (or one the slug check maps to).
 * Tried by the URL language's rules, then by the other languages' (a German card name under
 * /fr/lexique/ keeps its "ae").
 */
async function repairedSlugPath(pathname: string): Promise<string | null> {
  const parts = pathname.split('/').filter(Boolean)
  const locale = parts[0]
  const last = parts.at(-1)
  if (!locale || !isLocale(locale) || !last || parts.length < 3) return null
  for (const fixed of asciiSpellings(locale, last)) {
    const candidate = `/${[...parts.slice(0, -1), fixed].join('/')}/`
    const next = resolvePath(candidate)
    if (next.kind !== 'route' || !SLUG_ROUTE_KEYS.has(next.route.key) || !('slug' in next.route)) continue
    const target = next.route
    const check = await checkSlug(target.key as SlugRouteKey, next.locale, target.slug, (s) => href(next.locale, target.key === 'cardArticle' ? { key: 'cardArticle', slug: s } : { key: 'lexiconEntry', slug: s }))
    if (check.kind === 'ok') return candidate
    if (check.kind === 'redirect') return check.location
  }
  return null
}

const SLUG_ROUTE_KEYS = new Set(['lexiconEntry', 'cardArticle', 'guideArticle', 'blogPost'])
type SlugRouteKey = 'lexiconEntry' | 'cardArticle' | 'guideArticle' | 'blogPost'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const wrongHost = canonicalHostRedirect(request)
  if (wrongHost) return wrongHost

  // The admin is not localised and not public; it only needs the slash rule. A browser that
  // opens it is marked so the public pages never load ad/tracking tags there (STAFF_COOKIE).
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const response = pathname.endsWith('/') ? NextResponse.next() : permanentRedirect(request, `${pathname}/`)
    if (!request.cookies.has(STAFF_COOKIE)) {
      response.cookies.set(STAFF_COOKIE, '1', { secure: request.nextUrl.protocol === 'https:', sameSite: 'lax', path: '/', maxAge: STAFF_COOKIE_MAX_AGE })
    }
    return response
  }

  // "/" has no language. A browser that has been on the site returns to its last language;
  // everyone else (and every crawler: they send no cookies) gets the 301 to German as in v1.
  // no-store, or the browser would keep the first answer for good.
  if (pathname === '/') {
    const remembered = request.cookies.get(LOCALE_COOKIE)?.value ?? ''
    const known = isLocale(remembered) && remembered !== DEFAULT_LOCALE
    const target = new URL(`/${known ? remembered : DEFAULT_LOCALE}/`, request.url)
    target.search = request.nextUrl.search
    const response = NextResponse.redirect(target, known ? 307 : 301)
    response.headers.set('Cache-Control', 'private, no-store')
    return response
  }

  // "…/index.html" is never a page (v1 had none). Without this, /en/lexicon/index.html reached the
  // lexicon's [slug] folder directly and answered 200 + noindex (SEO audit 2026-12-14, L2).
  if (pathname.endsWith('/index.html')) return rewriteNotFound(request, pathname)

  const resolution = resolvePath(pathname)
  if (resolution.kind === 'redirect') {
    // One hop: "/de/lexikon/der-narr" (no slash, old slug) goes straight to the final page,
    // not first to "/de/lexikon/der-narr/" and from there on (GSC "redirect" reports).
    const next = resolvePath(resolution.location)
    if (next.kind === 'route' && SLUG_ROUTE_KEYS.has(next.route.key) && 'slug' in next.route) {
      const target = next.route
      const check = await checkSlug(target.key as SlugRouteKey, next.locale, target.slug, (s) => href(next.locale, target.key === 'cardArticle' ? { key: 'cardArticle', slug: s } : { key: 'lexiconEntry', slug: s }))
      if (check.kind === 'redirect') return permanentRedirect(request, check.location)
      if (check.kind === 'missing') {
        const stored = (await storedRedirect(pathname)) ?? (await storedRedirect(resolution.location))
        return stored ? permanentRedirect(request, stored) : rewriteNotFound(request, pathname)
      }
    }
    return permanentRedirect(request, resolution.location)
  }

  if (resolution.kind === 'not-found') {
    const repaired = await repairedSlugPath(pathname)
    if (repaired) return permanentRedirect(request, repaired)
    const stored = await storedRedirect(pathname)
    return stored ? permanentRedirect(request, stored) : rewriteNotFound(request, pathname)
  }

  // Routes addressed by a database slug: decide 200 / 301 / 404 before rendering.
  const { locale, route } = resolution
  if (route.key === 'lexiconEntry' || route.key === 'cardArticle' || route.key === 'guideArticle' || route.key === 'blogPost' || route.key === 'blog') {
    const slug = route.key === 'blog' ? '' : route.slug
    const check = await checkSlug(route.key, locale, slug, (s) => href(locale, route.key === 'cardArticle' ? { key: 'cardArticle', slug: s } : { key: 'lexiconEntry', slug: s }))
    if (check.kind === 'redirect') return permanentRedirect(request, check.location)
    if (check.kind === 'missing') {
      const stored = await storedRedirect(pathname)
      return stored ? permanentRedirect(request, stored) : rewriteNotFound(request, pathname)
    }
  }

  // The reset mail (and older partner mails) carry ?token= on the page URL: the reset page is
  // claimed by the app (universal links), so a phone with the app never gets here. Before any HTML (and the
  // analytics in it) sees that URL, hand the token to /api/auth/link/, which keeps it in a
  // cookie and comes back to the form without it (src/server/auth/linkToken.ts).
  const linkToken = request.nextUrl.searchParams.get('token')
  if (linkToken && (route.key === 'resetPassword' || (route.key === 'partnerArea' && route.section === 'set-password'))) {
    const to = route.key === 'resetPassword' ? 'reset' : 'partner'
    const target = new URL(`/api/auth/link/?to=${to}&token=${encodeURIComponent(linkToken)}&lang=${locale}`, request.url)
    const response = NextResponse.redirect(target, 303)
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('Referrer-Policy', 'no-referrer')
    return response
  }

  const login = loginRedirect(request, route, locale)
  if (login) return login

  return rewrite(request, internalPath(locale, route))
}

export const config = {
  matcher: [
    // Everything except Next internals, API routes, generated OG images, the two app association
    // files under /.well-known/ (served as they are, never redirected or localised) and files
    // with an extension (robots.txt, sitemaps, images, the IndexNow key), but with …/index.html.
    '/((?!_next/|api/|og/|\\.well-known/(?:apple-app-site-association|assetlinks\\.json)$|(?!.*/index\\.html$).*\\.[a-z0-9]+$).*)',
  ],
}
