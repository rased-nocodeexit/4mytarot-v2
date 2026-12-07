/**
 * Internal-link audit of a running build (port of v1 scripts/check-links.ts, which read the
 * pre-rendered dist/). Crawls every sitemap URL and reports what Search Console would
 * otherwise tell us weeks later:
 *  - broken internal links (href to a path that does not answer 200: unknown route,
 *    unpublished slug or a redirect)
 *  - orphans / weakly linked pages (fewer than MIN_INBOUND inbound links from other pages)
 *  - non-German pages whose visible text reads as German (duplicate-content risk)
 *
 *   npm run check-links -- --base=http://localhost:4811 [--min-inbound=3] [--concurrency=8] [--limit=N]
 *
 * Exits 1 on broken links or orphans so it can gate a deploy.
 */
import { looksGerman } from '../../src/core/utils/looksGerman'
import { resolvePath } from '../../src/routes/registry'
import { arg, connect, crawl, internalLinks, loadSlugSets, pathAnswers200, sitemapPaths, visibleText } from './lib'

const BASE = arg('base', 'http://localhost:4811')!.replace(/\/$/, '')
const MIN_INBOUND = Number(arg('min-inbound', process.env.MIN_INBOUND || '3'))
const CONCURRENCY = Number(arg('concurrency', '8'))
const LIMIT = Number(arg('limit', '0'))
const LANGS = ['de', 'en', 'es', 'it', 'fr', 'tr']

async function main() {
  const { client, db } = await connect()
  const slugs = await loadSlugSets(db).finally(() => client.close())

  console.log(`Reading the sitemaps of ${BASE} …`)
  const all = await sitemapPaths(BASE)
  // --limit=N crawls only the first N URLs (a quick look; inbound counts are then partial).
  const paths = LIMIT > 0 ? all.slice(0, LIMIT) : all
  console.log(`  ${all.length} URLs${LIMIT > 0 ? `, crawling the first ${paths.length}` : ''} — crawling …`)
  // Per page only its link targets and the language verdict are kept.
  const linksOf = new Map<string, Set<string>>()
  const germanDupes: string[] = []
  const { ok: pages, failed } = await crawl(BASE, paths, CONCURRENCY, (from, page) => {
    linksOf.set(from, new Set(internalLinks(page)))
    if (from.split('/')[1] !== 'de' && looksGerman(visibleText(page))) germanDupes.push(from)
  })

  const inbound = new Map<string, Set<string>>()
  const broken = new Map<string, Set<string>>()

  for (const [from, links] of linksOf) {
    for (const href of links) {
      if (href === from) continue
      if (pages.has(href) || pathAnswers200(href, slugs)) {
        if (!inbound.has(href)) inbound.set(href, new Set())
        inbound.get(href)!.add(from)
      } else if (LANGS.includes(href.split('/')[1])) {
        if (!broken.has(href)) broken.set(href, new Set())
        broken.get(href)!.add(from)
      }
    }
  }

  const weak = [...pages]
    .filter((p) => p.split('/').length > 3) // skip language homes
    .map((p) => [p, inbound.get(p)?.size ?? 0] as const)
    .filter(([, n]) => n < MIN_INBOUND)
    .sort((a, b) => a[1] - b[1])

  console.log(`\n📄 ${pages.size} pages answered 200${failed.size ? `, ${failed.size} sitemap URLs did not (see npm run seo:deep)` : ''}`)
  for (const [p, status] of [...failed].slice(0, 10)) console.log(`   ${status || 'error'}  ${p}`)
  console.log(`🔗 broken internal links: ${broken.size}`)
  for (const [href, from] of [...broken].slice(0, 25)) {
    const why = resolvePath(href).kind === 'redirect' ? ' (redirects)' : ''
    console.log(`   ${href}${why}  ← ${[...from].slice(0, 2).join(', ')}${from.size > 2 ? ` (+${from.size - 2})` : ''}`)
  }
  console.log(`🕳️  pages with < ${MIN_INBOUND} inbound links: ${weak.length}`)
  for (const [p, n] of weak.slice(0, 25)) console.log(`   ${n}  ${p}`)
  console.log(`🇩🇪 non-German pages that read as German: ${germanDupes.length}`)
  for (const p of germanDupes.slice(0, 40)) console.log(`   ${p}`)

  const counts = [...pages].map((p) => inbound.get(p)?.size ?? 0).sort((a, b) => a - b)
  if (counts.length) console.log(`📊 inbound links per page: min ${counts[0]}, median ${counts[counts.length >> 1]}`)

  process.exit(broken.size || weak.length ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
