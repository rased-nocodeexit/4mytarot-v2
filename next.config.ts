import type { NextConfig } from 'next'

/**
 * Staging and preview deployments must never be indexed: only the production
 * deployment (SITE_ENV=production) drops the noindex header.
 */
const isProduction = process.env.SITE_ENV === 'production'

/**
 * SITE_URL is baked into every prerendered canonical, hreflang, sitemap and JSON-LD URL.
 * A production build with a localhost or http origin would tell Google to index the wrong
 * host on 3,000+ pages, so it fails here instead. (ALLOW_LOCAL_PRODUCTION_BUILD=1 is for
 * local Lighthouse/SEO runs of a production-mode build only.)
 */
if (isProduction && process.env.ALLOW_LOCAL_PRODUCTION_BUILD !== '1') {
  const siteUrl = process.env.SITE_URL ?? 'https://4mytarot.com'
  if (!/^https:\/\/[^/]+$/.test(siteUrl.replace(/\/$/, '')) || /localhost|127\.0\.0\.1/.test(siteUrl)) {
    throw new Error(`SITE_ENV=production needs SITE_URL to be the public https origin, got "${siteUrl}"`)
  }
}

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(self)' },
  ...(isProduction ? [] : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
]

const isDev = process.env.NODE_ENV !== 'production'
const isHttps = (process.env.SITE_URL ?? '').startsWith('https://')

/**
 * Content-Security-Policy.
 * Public site: the admin injects arbitrary ad/tracking tags (Meta, TikTok … after consent)
 * and GTM loads further vendors, so script/connect/img sources cannot be pinned without
 * breaking them. The policy therefore closes the classes of attack that need no vendor list:
 * plugins, <base> hijacking, clickjacking, form posts to foreign hosts, mixed content.
 * Admin: no third-party code at all, so it gets a strict same-origin policy
 * (inline scripts stay allowed for Next's streamed RSC payload).
 */
const publicCsp = [
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  ...(isHttps ? ['upgrade-insecure-requests'] : []),
].join('; ')

const adminCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  // Media library and e-mail previews show uploaded/remote images.
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? ' ws: wss:' : ''}`,
  "frame-src 'self' blob: data:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  ...(isHttps ? ['upgrade-insecure-requests'] : []),
].join('; ')

const nextConfig: NextConfig = {
  // v1 URLs all end in a slash; keep them byte-identical.
  trailingSlash: true,
  // The proxy adds the slash itself, in the same 301 as any other correction, so a
  // legacy URL never takes two hops. It also keeps POSTs to /api/stripe-webhook from
  // being redirected (Stripe does not follow redirects).
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  // Self-contained server for the Docker image (BUILD_STANDALONE=1 there); local builds skip the 1.5 GB copy.
  output: process.env.BUILD_STANDALONE === '1' ? 'standalone' : undefined,
  // Parallel dev servers (one per workstream) need separate build folders.
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Fewer build workers on machines short of memory (NEXT_BUILD_CPUS=4); default: Next's own count.
    ...(process.env.NEXT_BUILD_CPUS ? { cpus: Number(process.env.NEXT_BUILD_CPUS) } : {}),
    // The root layout lives under app/[lang]/, so unmatched URLs need a global 404.
    globalNotFound: true,
    // forbidden() / unauthorized() for role-protected pages.
    authInterrupts: true,
    // Pages are prerendered via generateStaticParams; only validate segments that opt in with
    // `export const instant`, so awaited params don't flood the dev log with navigation warnings.
    instantInsights: { validationLevel: 'manual-warning' },
    // Not inlineCss: measured 2026-11-30 it grew the HTML from 34 KB to 92 KB (the CSS lands
    // in the <style> and again in the RSC payload) with no LCP gain.
  },
  async headers() {
    return [
      { source: '/:path*', headers: [...securityHeaders, { key: 'Content-Security-Policy', value: publicCsp }] },
      // Later entries win for the same header key, so the admin gets the strict policy.
      { source: '/admin/:path*', headers: [{ key: 'Content-Security-Policy', value: adminCsp }] },
    ]
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
