/**
 * Universal links (iOS) and Android App Links: which website URLs open the app when it is
 * installed, and the two association files the operating systems fetch from the site.
 *
 *   /.well-known/apple-app-site-association   APPLE_TEAM_ID + APPLE_BUNDLE_ID
 *   /.well-known/assetlinks.json              ANDROID_PACKAGE + ANDROID_CERT_SHA256
 *
 * Without their variables the files answer 404 (no app is claimed). Only pages the app has a
 * screen for are claimed, in all six languages; everything else (checkout, login, partner area,
 * partner password links …) keeps opening in the browser. The password reset page is claimed:
 * the reset mail links to it with ?token= (src/server/auth/emails.ts), the app sets the new
 * password natively (POST /api/app/v1/auth/reset); without the app the proxy moves the token
 * into a cookie before any HTML, as before. The app keeps the same table in
 * mobile/src/lib/webRoutes.json (checked against this one by universalLinks.test.ts) and asks
 * GET /api/app/v1/link for pages below a claimed folder (a card of the lexicon, a sign …).
 */
import { LOCALES, type Locale } from '@/routes/locales'
import { ROUTE_PATHS } from '@/routes/paths'
import { hrefOrNull, type Route } from '@/routes/registry'

export interface AppLinkRoute {
  /** The app route the page opens (expo-router path). */
  app: string
  /** Pages below this one open in the app as well (resolved by GET /api/app/v1/link). */
  nested: boolean
  /** false: the app opens the page for links inside the app, but the website does not claim it (the phone's browser keeps it). */
  claim?: false
}

/** Website page (route key) → app screen. Order does not matter; the longest path wins. */
export const APP_LINK_ROUTES = {
  // Not claimed: visits from search to the home page stay on the website (analytics, ads).
  home: { app: '/', nested: false, claim: false },
  dailyCard: { app: '/', nested: false },
  reading: { app: '/reading/new', nested: false },
  firstCard: { app: '/reading/new', nested: false },
  tarotOnline: { app: '/quick-draw', nested: false },
  tarotFree: { app: '/quick-draw', nested: false },
  tarotSpreads: { app: '/draw', nested: true },
  yesNo: { app: '/tools/yes-no', nested: false },
  loveTarot: { app: '/tools/love', nested: false },
  birthCard: { app: '/tools/birth-card', nested: false },
  yearCard: { app: '/tools/year-card', nested: false },
  lifePathNumber: { app: '/tools/life-path', nested: false },
  rauhnaechte: { app: '/rauhnaechte', nested: false },
  lexicon: { app: '/lexicon', nested: true },
  gallery: { app: '/lexicon', nested: false },
  guide: { app: '/articles', nested: true },
  guideCards: { app: '/articles', nested: true },
  guideCombinations: { app: '/combinations', nested: true },
  blog: { app: '/articles', nested: true },
  horoscopesOverview: { app: '/horoscope', nested: true },
  westernSigns: { app: '/signs', nested: true },
  moonSigns: { app: '/moon-signs', nested: false },
  chineseHoroscope: { app: '/chinese', nested: false },
  chineseSigns: { app: '/chinese', nested: true },
  moonCalendar: { app: '/moon', nested: true },
  fullMoon: { app: '/moon/year', nested: false },
  retrogradePlanets: { app: '/moon/year?tab=retrogrades', nested: true },
  ascendantCalculator: { app: '/ascendant', nested: false },
  astroProfile: { app: '/astro', nested: true },
  combinedCompatibility: { app: '/compat/analysis', nested: true },
  zodiacComparison: { app: '/compat/western', nested: false },
  chineseZodiacComparison: { app: '/compat/chinese', nested: false },
  myReadings: { app: '/journal', nested: false },
  dashboard: { app: '/foryou', nested: false },
  profile: { app: '/settings/account', nested: false },
  // The token in ?token= stays in the app's memory (mobile/src/lib/webLinks.ts, never a route param).
  resetPassword: { app: '/account/reset', nested: false },
  contact: { app: '/contact', nested: false },
  // The programme page only; the partner dashboard links and set-password (one-time token) stay on the website.
  // Not claimed: the app shows the partner programme only when EXPO_PUBLIC_PARTNER_AREA=1 (store rules), so the website keeps these pages.
  partner: { app: '/partner', nested: false, claim: false },
  about: { app: '/pages/about', nested: false },
  faq: { app: '/pages/faq', nested: false },
  whyUs: { app: '/pages/why-us', nested: false },
  privacy: { app: '/legal/privacy', nested: false },
  terms: { app: '/legal/terms', nested: false },
  imprint: { app: '/legal/imprint', nested: false },
  disclaimer: { app: '/legal/disclaimer', nested: false },
  adsDisclaimer: { app: '/legal/ads-disclaimer', nested: false },
  affiliateTerms: { app: '/legal/affiliate-terms', nested: false, claim: false },
  accountDeletion: { app: '/legal/delete-account', nested: false },
} as const satisfies Record<string, AppLinkRoute>

export type AppLinkKey = keyof typeof APP_LINK_ROUTES

/** The website path of a key without slashes ('' for the home page), or null where the page does not exist in that language. */
function sitePath(locale: Locale, key: AppLinkKey): string | null {
  const url = hrefOrNull(locale, { key } as Route) ?? (ROUTE_PATHS[locale] as Record<string, string>)[key] ?? null
  if (url === null) return null
  return url.replace(/^\/[a-z]{2}\/?/, '').replace(/\/$/, '')
}

/** Path of every claimed page per language (key → path without slashes), the table the app keeps too. */
export function appLinkPaths(): Record<Locale, Partial<Record<AppLinkKey, string>>> {
  const out = {} as Record<Locale, Partial<Record<AppLinkKey, string>>>
  for (const locale of LOCALES) {
    out[locale] = {}
    for (const key of Object.keys(APP_LINK_ROUTES) as AppLinkKey[]) {
      const path = sitePath(locale, key)
      if (path !== null) out[locale][key] = path
    }
  }
  return out
}

/** URL path patterns the app claims: the page itself (with and without the slash) and, for folders, everything below. */
export function claimedPatterns(): string[] {
  const patterns: string[] = []
  const paths = appLinkPaths()
  for (const locale of LOCALES) {
    for (const [key, path] of Object.entries(paths[locale]) as [AppLinkKey, string][]) {
      if ((APP_LINK_ROUTES[key] as AppLinkRoute).claim === false) continue
      const base = path ? `/${locale}/${path}` : `/${locale}`
      patterns.push(base, `${base}/`)
      if (APP_LINK_ROUTES[key].nested) patterns.push(`${base}/*`)
    }
  }
  return [...new Set(patterns)]
}

type Env = Record<string, string | undefined>
const value = (env: Env, name: string) => env[name]?.trim() || undefined

/** apple-app-site-association, or null without APPLE_TEAM_ID / APPLE_BUNDLE_ID. */
export function appleAppSiteAssociation(env: Env = process.env) {
  const team = value(env, 'APPLE_TEAM_ID')
  const bundle = value(env, 'APPLE_BUNDLE_ID')
  if (!team || !bundle) return null
  const appID = `${team}.${bundle}`
  return {
    applinks: {
      details: [
        {
          appIDs: [appID],
          components: claimedPatterns().map((path) => ({ '/': path })),
        },
      ],
    },
    // Saved passwords of 4mytarot.com are offered in the app's sign-in form.
    webcredentials: { apps: [appID] },
  }
}

/** SHA-256 fingerprints in the colon form Google expects (AA:BB:…), from a comma or space separated list. */
export function fingerprints(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(/[\s,]+/)
    .map((f) => f.replace(/:/g, '').toUpperCase())
    .filter((f) => /^[0-9A-F]{64}$/.test(f))
    .map((f) => f.match(/../g)!.join(':'))
}

/** assetlinks.json, or null without ANDROID_PACKAGE / a valid ANDROID_CERT_SHA256. */
export function assetLinks(env: Env = process.env) {
  const pkg = value(env, 'ANDROID_PACKAGE')
  const certs = fingerprints(value(env, 'ANDROID_CERT_SHA256'))
  if (!pkg || !certs.length) return null
  return [
    {
      relation: ['delegate_permission/common.handle_all_urls', 'delegate_permission/common.get_login_creds'],
      target: { namespace: 'android_app', package_name: pkg, sha256_cert_fingerprints: certs },
    },
  ]
}

/** JSON answer for the association files: no redirect, no cookies, short cache (a changed key reaches devices in hours). */
export function associationResponse(body: unknown): Response {
  if (!body) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' } })
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600', 'X-Robots-Tag': 'noindex' },
  })
}

/** The app's copy of the table (mobile/src/lib/webRoutes.json, scripts/app/export-web-routes.ts). */
export function webRoutesJson(): string {
  return `${JSON.stringify({ routes: APP_LINK_ROUTES, paths: appLinkPaths() }, null, 2)}\n`
}
