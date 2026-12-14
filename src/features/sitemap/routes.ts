/**
 * The static routes a language publishes: every route of the registry, minus spread pages whose
 * copy is still a draft in that language (they answer noindex, follow and must not appear in the
 * sitemaps or hreflang). Pure; shared by the XML sitemap (data.ts), the HTML site map and tests.
 */
import { isSpreadLive } from '@/features/spreads/copy'
import type { Locale } from '@/routes/locales'
import { enumerateStaticRoutes, type Route } from '@/routes/registry'

export const isPublishedRoute = (locale: Locale, route: Route): boolean => route.key !== 'spread' || isSpreadLive(locale, route.spread)

export const publishedStaticRoutes = (locale: Locale): Route[] => enumerateStaticRoutes(locale).filter((route) => isPublishedRoute(locale, route))
