import 'server-only'
import { getDb } from '@/db/client'
import { sitemapIndex, sitemapPart } from '@/features/sitemap/data'
import { SITEMAP_PARTS, latestLastmod, sitemapFile } from '@/features/sitemap/policy'
import { LOCALES, type Locale } from '@/routes/locales'

/**
 * Sitemap figures straight from the generator the public sitemap routes use (DB +
 * route registry), instead of v1's HTTP round trip to the edge function, plus the v2
 * index-policy counts that decide what goes into the sitemap.
 */
export interface SitemapInfo {
  name: string
  urlCount: number
  lastModified: string | null
  status: 'ok' | 'error'
  error?: string
  cacheMaxAge: string
}

export interface PolicyCounts {
  kind: 'lexicon' | 'cardArticle' | 'guide' | 'blog'
  total: number
  published: number
  indexable: number
  reviewed: number
  /** Published + indexable per locale (guides and blog are not per locale). */
  perLocale: Partial<Record<Locale, number>>
}

const CACHE = '15 Min. (CDN 1 Stunde)'

export async function loadSitemapStats(): Promise<{ index: SitemapInfo; sitemaps: SitemapInfo[]; totalUrls: number; checkedAt: Date }> {
  const sitemaps = await Promise.all(
    SITEMAP_PARTS.map(async (part): Promise<SitemapInfo> => {
      try {
        const entries = await sitemapPart(part)
        return { name: sitemapFile(part), urlCount: entries.length, lastModified: latestLastmod(entries) ?? null, status: 'ok', cacheMaxAge: CACHE }
      } catch (error) {
        return { name: sitemapFile(part), urlCount: 0, lastModified: null, status: 'error', error: error instanceof Error ? error.message : String(error), cacheMaxAge: CACHE }
      }
    }),
  )
  let index: SitemapInfo
  try {
    const children = await sitemapIndex()
    index = { name: 'sitemap.xml', urlCount: children.length, lastModified: children.map((c) => c.lastmod ?? '').sort().pop() || null, status: 'ok', cacheMaxAge: CACHE }
  } catch (error) {
    index = { name: 'sitemap.xml', urlCount: 0, lastModified: null, status: 'error', error: error instanceof Error ? error.message : String(error), cacheMaxAge: CACHE }
  }
  return { index, sitemaps, totalUrls: sitemaps.reduce((s, x) => s + x.urlCount, 0), checkedAt: new Date() }
}

export async function loadPolicyCounts(): Promise<PolicyCounts[]> {
  const db = await getDb()
  const count = async (collection: string, kind: PolicyCounts['kind'], perLocale: boolean): Promise<PolicyCounts> => {
    const col = db.collection(collection)
    const [total, published, indexable, reviewed, byLocale] = await Promise.all([
      col.countDocuments({}),
      col.countDocuments({ isPublished: true }),
      col.countDocuments({ isPublished: true, indexable: true }),
      col.countDocuments({ reviewedAt: { $ne: null } }),
      perLocale
        ? col.aggregate<{ _id: Locale; n: number }>([{ $match: { isPublished: true, indexable: true } }, { $group: { _id: '$lang', n: { $sum: 1 } } }]).toArray()
        : Promise.resolve([]),
    ])
    const map: Partial<Record<Locale, number>> = {}
    for (const l of LOCALES) {
      const hit = byLocale.find((b) => b._id === l)
      if (hit) map[l] = hit.n
    }
    return { kind, total, published, indexable, reviewed, perLocale: map }
  }
  return Promise.all([
    count('lexiconEntries', 'lexicon', true),
    count('cardArticles', 'cardArticle', true),
    count('guides', 'guide', false),
    count('blogPosts', 'blog', false),
  ])
}
