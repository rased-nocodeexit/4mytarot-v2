/**
 * SEO parity crawl: fetches every URL from v1 (live) and v2 (staging/local) and compares
 * what Google sees. The launch gate: 0 unexplained differences.
 *
 *   npx tsx scripts/seo-parity.ts --v1=https://4mytarot.com --v2=http://localhost:4810 [--urls=fixtures/v1-urls.txt] [--limit=200] [--concurrency=6] [--v2-only]
 *
 * Per URL: HTTP status (after redirects), final path, canonical path, hreflang set,
 * robots, <title>, first <h1>, visible word count in <main>/<body>, internal link count.
 * Writes .data/seo-parity.json and prints a summary. With --v2-only it audits v2 alone
 * (status 200, self canonical, one h1, title length, description, JSON-LD present).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const arg = (name: string, fallback?: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const V1 = arg('v1', 'https://4mytarot.com')!.replace(/\/$/, '')
const V2 = arg('v2', 'http://localhost:4810')!.replace(/\/$/, '')
const V2_ONLY = process.argv.includes('--v2-only')
const LIMIT = Number(arg('limit', '0'))
const CONCURRENCY = Number(arg('concurrency', '6'))
let urls = readFileSync(arg('urls', 'fixtures/v1-urls.txt')!, 'utf8').split(/\r?\n/).map((u) => u.trim()).filter((u) => u.startsWith('/'))
if (LIMIT) urls = urls.slice(0, LIMIT)

interface Snapshot {
  status: number
  finalPath: string
  canonical: string | null
  hreflang: string[]
  robots: string | null
  title: string | null
  description: string | null
  h1: string | null
  h1Count: number
  words: number
  internalLinks: number
  jsonLd: number
}

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()
const pathOf = (u: string | null, base: string) => {
  if (!u) return null
  try {
    return new URL(u, base).pathname
  } catch {
    return u
  }
}

async function snapshot(base: string, path: string): Promise<Snapshot> {
  const res = await fetch(base + path, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html) 4mytarot-audit' } })
  const html = res.headers.get('content-type')?.includes('html') ? await res.text() : ''
  const attr = (re: RegExp) => decode(html.match(re)?.[1] ?? '') || null
  const canonical = attr(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i) ?? attr(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/i)
  const hreflang = [...html.matchAll(/<link[^>]+hreflang="([^"]+)"[^>]*>/gi)].map((m) => m[1].toLowerCase()).sort()
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => decode(m[1].replace(/<[^>]+>/g, ' ')))
  const scope = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html.match(/<body[\s\S]*?<\/body>/i)?.[0] ?? ''
  const text = decode(scope.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '))
  const links = new Set([...html.matchAll(/<a[^>]+href="(\/[^"#?]*)/gi)].map((m) => m[1]))
  return {
    status: res.status,
    finalPath: new URL(res.url).pathname,
    canonical: pathOf(canonical, base),
    hreflang,
    robots: attr(/<meta[^>]+name="robots"[^>]+content="([^"]+)"/i),
    title: attr(/<title[^>]*>([\s\S]*?)<\/title>/i),
    description: attr(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i),
    h1: h1s[0] ?? null,
    h1Count: h1s.length,
    words: text ? text.split(' ').length : 0,
    internalLinks: links.size,
    jsonLd: (html.match(/application\/ld\+json/g) ?? []).length,
  }
}

function compare(a: Snapshot, b: Snapshot): string[] {
  const issues: string[] = []
  if (a.status !== b.status) issues.push(`status ${a.status} → ${b.status}`)
  if (a.finalPath !== b.finalPath) issues.push(`final path ${a.finalPath} → ${b.finalPath}`)
  if (a.canonical !== b.canonical) issues.push(`canonical ${a.canonical} → ${b.canonical}`)
  if (a.hreflang.join(',') !== b.hreflang.join(',')) issues.push(`hreflang [${a.hreflang}] → [${b.hreflang}]`)
  const idx = (r: string | null) => !/noindex/i.test(r ?? '')
  if (idx(a.robots) !== idx(b.robots)) issues.push(`indexable ${idx(a.robots)} → ${idx(b.robots)}`)
  if (a.title !== b.title) issues.push(`title "${a.title}" → "${b.title}"`)
  if (a.h1 !== b.h1) issues.push(`h1 "${a.h1}" → "${b.h1}"`)
  if (b.h1Count !== 1 && b.status === 200) issues.push(`v2 has ${b.h1Count} h1`)
  if (a.words > 0 && b.words < a.words * 0.9) issues.push(`words ${a.words} → ${b.words}`)
  if (b.internalLinks < Math.min(a.internalLinks, 3)) issues.push(`internal links ${a.internalLinks} → ${b.internalLinks}`)
  return issues
}

function audit(b: Snapshot, path: string): string[] {
  const issues: string[] = []
  if (b.status !== 200) issues.push(`status ${b.status}`)
  if (b.canonical !== path && !/noindex/i.test(b.robots ?? '')) issues.push(`canonical ${b.canonical}`)
  if (b.h1Count !== 1) issues.push(`${b.h1Count} h1`)
  if (!b.title || b.title.length > 70) issues.push(`title length ${b.title?.length ?? 0}`)
  if (!b.description) issues.push('no meta description')
  if (b.jsonLd === 0) issues.push('no JSON-LD')
  if (b.words < 150) issues.push(`thin: ${b.words} words`)
  return issues
}

async function main() {
  const results: { path: string; issues: string[]; v1?: Snapshot; v2: Snapshot }[] = []
  let i = 0
  async function worker() {
    while (i < urls.length) {
      const path = urls[i++]
      try {
        const v2 = await snapshot(V2, path)
        if (V2_ONLY) results.push({ path, issues: audit(v2, path), v2 })
        else {
          const v1 = await snapshot(V1, path)
          results.push({ path, issues: compare(v1, v2), v1, v2 })
        }
      } catch (error) {
        results.push({ path, issues: [`fetch failed: ${(error as Error).message}`], v2: {} as Snapshot })
      }
      if (results.length % 100 === 0) console.log(`${results.length}/${urls.length}`)
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  results.sort((a, b) => a.path.localeCompare(b.path))
  mkdirSync('.data', { recursive: true })
  writeFileSync('.data/seo-parity.json', JSON.stringify(results, null, 2))
  const bad = results.filter((r) => r.issues.length)
  const byKind = new Map<string, number>()
  for (const r of bad) for (const issue of r.issues) byKind.set(issue.split(' ')[0], (byKind.get(issue.split(' ')[0]) ?? 0) + 1)
  console.log(`\n${results.length} URLs, ${bad.length} with differences`)
  for (const [kind, n] of [...byKind].sort((a, b) => b[1] - a[1])) console.log(`  ${kind}: ${n}`)
  for (const r of bad.slice(0, 40)) console.log(`- ${r.path}\n    ${r.issues.join('\n    ')}`)
  process.exitCode = bad.length ? 1 : 0
}

main()
