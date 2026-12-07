import type { MetadataRoute } from 'next'
import { LOCALES } from '@/routes/locales'
import { ROUTE_PATHS } from '@/routes/paths'
import { absoluteUrl } from '@/seo/site'

/**
 * robots.txt (v1 public/robots.txt). Only areas behind a login or without search value
 * are blocked. Login, profile and dashboard pages are deliberately NOT blocked: they carry
 * noindex, and a crawler only sees that if it may fetch the page.
 *
 * Staging is kept out of the index by the X-Robots-Tag header (next.config.ts), not here,
 * so this file is identical on every deployment.
 */
export default function robots(): MetadataRoute.Robots {
  // Checkout result pages are "checkout/<localised word>" in every language.
  const checkout = [...new Set(LOCALES.map((l) => ROUTE_PATHS[l].checkoutSuccess.split('/')[0]))]
  const partner = [...new Set(LOCALES.map((l) => ROUTE_PATHS[l].partner))]
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/*/admin/',
          '/api/',
          ...partner.flatMap((p) => [`/*/${p}/dashboard/`, `/*/${p}/set-password`]),
          ...checkout.map((c) => `/*/${c}/`),
          '/*?session_id=',
          '/*&session_id=',
        ],
      },
    ],
    sitemap: [absoluteUrl('/sitemap.xml'), absoluteUrl('/image-sitemap.xml')],
  }
}
