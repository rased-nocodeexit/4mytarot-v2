/**
 * Requests every sitemap URL, one by one, the way Googlebot does (port of v1
 * scripts/validate-sitemap-urls.ts) and writes the result into the SEO tracker.
 *
 *   npm run validate-sitemap -- --base=https://4mytarot.com                 live site
 *   npm run validate-sitemap -- --base=http://localhost:4811 [--sitemaps=https://4mytarot.com]
 *                                                                           local build, against its own
 *                                                                           sitemaps or the live ones
 *
 * For each <loc> (path requested on --base): 200 without a redirect, HTML, canonical = the
 * sitemap URL itself (same path; the origin may be an alias given with --site, or --base),
 * no noindex (meta; X-Robots-Tag only against the live site or with --production, because
 * staging builds send it on purpose), a <title>, exactly one <h1>, and
 * <html lang> matching the URL. Results go to docs/seo/sitemap-validation-<label>.md and
 * into the SITEMAP block of docs/seo/SEO-TRACKER.md. Exits 1 if any URL fails.
 * (`npm run seo:deep` runs a wider audit — hreflang, JSON-LD, links — into .data/.)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, arg, pool } from './lib'

const OUT = join(ROOT, 'docs', 'seo')
const LIVE = 'https://4mytarot.com'
const UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html) 4mytarot-audit'
const BASE = arg('base', LIVE)!.replace(/\/$/, '')
const SITEMAPS = arg('sitemaps', BASE)!.replace(/\/$/, '')
const CONCURRENCY = Number(arg('concurrency', BASE === LIVE ? '6' : '16'))
const LABEL = arg('label', BASE === LIVE ? 'live' : 'local')!
/** Staging builds send X-Robots-Tag: noindex on purpose; only a production build must not. */
const PRODUCTION = BASE === LIVE || arg('production') === 'true'
/** Origins the build may print in canonical/sitemap URLs (its SITE_URL; --site=a,b adds aliases). */
const ORIGINS = new Set([BASE, SITEMAPS, ...(arg('site')?.split(',') ?? [])].map((s) => new URL(s.trim()).origin))

/** Same page: same path, and an origin of this site (the sitemap's own or an alias). */
function sameUrl(canonical: string | undefined, loc: string): boolean {
  if (!canonical) return false
  if (canonical === loc) return true
  try {
    const a = new URL(canonical)
    const b = new URL(loc)
    return a.pathname === b.pathname && (a.origin === b.origin || ORIGINS.has(a.origin))
  } catch {
    return false
  }
}

const decode = (s: string) => s.replace(/&amp;/g, '&')

/** Every <loc> of the sitemap index (and its child sitemaps), as full URLs. */
async function sitemapUrls(): Promise<string[]> {
  const urls = new Set<string>()
  const queue = [`${SITEMAPS}/sitemap.xml`]
  const seen = new Set<string>()
  while (queue.length) {
    const url = queue.shift()!
    if (seen.has(url)) continue
    seen.add(url)
    const xml = await (await fetch(url, { headers: { 'User-Agent': UA } })).text()
    const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => decode(m[1]))
    if (/<sitemapindex/i.test(xml)) queue.push(...locs.map((l) => SITEMAPS + new URL(l).pathname))
    else locs.forEach((l) => urls.add(l))
  }
  return [...urls]
}

async function check(url: string): Promise<string[]> {
  const path = new URL(url).pathname
  const target = BASE + path
  let res: Response | undefined
  for (let attempt = 0; attempt < 2 && !res; attempt++) {
    try {
      res = await fetch(target, { redirect: 'manual', headers: { 'User-Agent': UA, 'Accept-Language': 'de' }, signal: AbortSignal.timeout(30_000) })
    } catch (e) {
      if (attempt) return [`network: ${(e as Error).message}`]
    }
  }
  if (!res) return ['no response']
  const problems: string[] = []
  if (res.status !== 200) {
    const loc = res.headers.get('location')
    return [`HTTP ${res.status}${loc ? ` -> ${loc}` : ''}`]
  }
  if (!(res.headers.get('content-type') ?? '').includes('text/html')) problems.push('not text/html')
  if (PRODUCTION && /noindex/i.test(res.headers.get('x-robots-tag') ?? '')) problems.push('X-Robots-Tag noindex')
  const html = await res.text()
  const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1]
  if (!sameUrl(canonical, url)) problems.push(`canonical ${canonical ?? 'missing'}`)
  if (/<meta[^>]+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) problems.push('meta noindex')
  if (!(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '').trim()) problems.push('no title')
  const h1 = (html.match(/<h1[\s>]/gi) ?? []).length
  if (h1 !== 1) problems.push(`${h1} h1`)
  const lang = html.match(/<html[^>]*\blang=["']([^"']+)/i)?.[1] ?? ''
  if (lang.slice(0, 2) !== path.slice(1, 3)) problems.push(`html lang ${lang}`)
  return problems
}

async function main() {
  const urls = await sitemapUrls()
  console.log(`Checking ${urls.length} sitemap URLs on ${BASE} (${CONCURRENCY} at a time)…`)
  const failures: { url: string; problems: string[] }[] = []
  let done = 0
  const started = Date.now()
  await pool(urls, CONCURRENCY, async (url) => {
    const problems = await check(url)
    if (problems.length) failures.push({ url, problems })
    if (++done % 250 === 0) console.log(`  ${done}/${urls.length} (${failures.length} failing)`)
  })
  const secs = Math.round((Date.now() - started) / 1000)
  failures.sort((a, b) => a.url.localeCompare(b.url))

  const byProblem = new Map<string, number>()
  for (const f of failures)
    for (const p of f.problems) {
      const k = p.replace(/ -> .*| https?:\/\/\S+/g, '')
      byProblem.set(k, (byProblem.get(k) ?? 0) + 1)
    }
  const today = new Date().toISOString().slice(0, 10)
  const ok = urls.length - failures.length
  const report = [
    `# Sitemap validation — ${LABEL} (${today})`,
    '',
    `Base: ${BASE} · Sitemaps: ${SITEMAPS} · URLs: ${urls.length} · ✅ OK: ${ok} · ❌ failing: ${failures.length} · ${secs}s`,
    '',
    ...(byProblem.size ? ['| Problem | URLs |', '|---|---|', ...[...byProblem].map(([k, n]) => `| ${k} | ${n} |`), ''] : []),
    ...(failures.length
      ? ['| URL | Problems |', '|---|---|', ...failures.map((f) => `| ${f.url} | ${f.problems.join('; ')} |`)]
      : ['Every URL answered 200 with a self-canonical, indexable page.']),
    '',
  ].join('\n')
  mkdirSync(OUT, { recursive: true })
  writeFileSync(join(OUT, `sitemap-validation-${LABEL}.md`), report)

  const trackerPath = join(OUT, 'SEO-TRACKER.md')
  const START = `<!-- SITEMAP:${LABEL}:START -->`
  const END = `<!-- SITEMAP:${LABEL}:END -->`
  if (existsSync(trackerPath)) {
    const t = readFileSync(trackerPath, 'utf-8')
    if (t.includes(START) && t.includes(END))
      writeFileSync(
        trackerPath,
        `${t.slice(0, t.indexOf(START) + START.length)}\n_${today}_ — ${urls.length} URLs on ${BASE}: ✅ ${ok} OK, ❌ ${failures.length} failing ([details](sitemap-validation-${LABEL}.md))\n${t.slice(t.indexOf(END))}`,
      )
  }

  console.log(`\n✅ ${ok} OK   ❌ ${failures.length} failing   (${secs}s)`)
  for (const [k, n] of byProblem) console.log(`   ${String(n).padStart(5)}  ${k}`)
  for (const f of failures.slice(0, 15)) console.log(`   ${f.url}  ${f.problems.join('; ')}`)
  console.log(`\nReport: docs/seo/sitemap-validation-${LABEL}.md`)
  if (failures.length) process.exit(1)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
