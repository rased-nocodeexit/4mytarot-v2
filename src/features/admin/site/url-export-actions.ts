'use server'

import { z } from 'zod'
import { getDb } from '@/db/client'
import type { CardArticle, LexiconEntry } from '@/db/schemas/content'
import { sitemapPart } from '@/features/sitemap/data'
import type { SitemapEntry } from '@/features/sitemap/policy'
import { LOCALES } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { adminAction } from '../server/action'
import { buildUrlExport, type ExportLine } from './urlExport'

/**
 * Port of v1 AdminUrlExport. v2 takes the URLs from the sitemap generator (registry +
 * DB), so the list has the canonical URLs (trailing slash) and honest lastmod dates;
 * "incl. noindex" adds published entries that are not indexable.
 */
const toLines = (entries: SitemapEntry[]): ExportLine[] => entries.map((e) => ({ url: e.loc, lastmod: e.lastmod ?? null }))

export const generateUrlExport = adminAction(
  'urlExport.generate',
  z.object({ lang: z.enum([...LOCALES, 'all']), includeNoindex: z.boolean().default(false) }),
  async ({ lang, includeNoindex }) => {
    const [main, astro, lexicon, articles] = await Promise.all([
      sitemapPart('main'),
      sitemapPart('astro'),
      sitemapPart('lexikon'),
      sitemapPart('seo-articles'),
    ])
    const extra = { lexicon: [] as ExportLine[], articles: [] as ExportLine[] }
    if (includeNoindex) {
      const db = await getDb()
      const filter = { isPublished: true, indexable: false }
      const [lex, art] = await Promise.all([
        db.collection<LexiconEntry>('lexiconEntries').find(filter, { projection: { lang: 1, slug: 1, updatedAt: 1 } }).toArray(),
        db.collection<CardArticle>('cardArticles').find(filter, { projection: { lang: 1, slug: 1, updatedAt: 1 } }).toArray(),
      ])
      extra.lexicon = lex.map((d) => ({ url: absoluteUrl(href(d.lang, { key: 'lexiconEntry', slug: d.slug })), lastmod: d.updatedAt.toISOString(), noindex: true }))
      extra.articles = art.map((d) => ({ url: absoluteUrl(href(d.lang, { key: 'cardArticle', slug: d.slug })), lastmod: d.updatedAt.toISOString(), noindex: true }))
    }
    return buildUrlExport(
      {
        main: [...toLines(main), ...toLines(astro)],
        lexicon: [...toLines(lexicon), ...extra.lexicon],
        articles: [...toLines(articles), ...extra.articles],
      },
      lang,
      new Date(),
    )
  },
  { audit: false },
)
