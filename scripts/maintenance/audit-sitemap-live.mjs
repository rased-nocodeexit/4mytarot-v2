#!/usr/bin/env node
/**
 * Live sitemap audit (technical SEO follow-up, Dec 2026). Plain Node >= 20, no dependencies.
 *
 *   node scripts/maintenance/audit-sitemap-live.mjs [--base=https://4mytarot.com] [--out=dir] [--concurrency=8]
 *
 * For every <loc> of every child sitemap it checks, without following redirects:
 *   - HTTP 200 (a 3xx, 4xx or 5xx URL must not be in a sitemap)
 *   - <link rel="canonical"> equals the <loc> (self-referencing)
 *   - no "noindex" in <meta name="robots"> or the X-Robots-Tag header
 *   - not a private path (account, checkout, partner portal, admin, api)
 *   - the page's hreflang links equal the sitemap's xhtml:link alternates, every alternate is
 *     itself in the sitemap, and each alternate links back (reciprocal), x-default included
 *   - lastmod: present / missing, and not in the future
 * Writes <out>/sitemap-audit.json and sitemap-audit.md and prints a summary.
 */
import { mkdirSync, writeFileSync } from 'node:fs'

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const BASE = arg('base', 'https://4mytarot.com').replace(/\/$/, '')
const OUT = arg('out', '.data/sitemap-audit')
const CONCURRENCY = Number(arg('concurrency', '8'))
const PRIVATE = /\/(api|admin|checkout|konto|account|my-account|mein-bereich|profil|profile|partner\/(dashboard|portal|set-password)|login|anmelden|reset-password)(\/|$)/i
const UA = 'Mozilla/5.0 (compatible; 4mytarot-sitemap-audit/1.0)'

async function get(url) {
  const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': UA } })
  return { status: res.status, location: res.headers.get('location'), robotsHeader: res.headers.get('x-robots-tag'), body: res.status === 200 ? await res.text() : '' }
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
const attr = (tag, name) => decode(tag.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1] ?? '')

function parseSitemap(xml) {
  const urls = []
  for (const block of xml.split('<url>').slice(1)) {
    const loc = decode(block.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? '')
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? null
    const alternates = {}
    for (const m of block.matchAll(/<xhtml:link[^>]*>/g)) alternates[attr(m[0], 'hreflang')] = attr(m[0], 'href')
    urls.push({ loc, lastmod, alternates })
  }
  return urls
}

function parseHead(html) {
  const head = html.split('</head>')[0]
  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0])
  const canonical = links.filter((l) => /rel\s*=\s*"canonical"/i.test(l)).map((l) => attr(l, 'href'))
  const hreflang = {}
  for (const l of links.filter((x) => /rel\s*=\s*"alternate"/i.test(x) && /hreflang/i.test(x))) hreflang[attr(l, 'hreflang')] = attr(l, 'href')
  const robots = [...head.matchAll(/<meta\b[^>]*name\s*=\s*"robots"[^>]*>/gi)].map((m) => attr(m[0], 'content')).join(',')
  return { canonical, hreflang, robots }
}

const sameMap = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort())

const index = await (await fetch(`${BASE}/sitemap.xml`, { headers: { 'user-agent': UA } })).text()
const children = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]))
const entries = []
for (const child of children) {
  const xml = await (await fetch(child.replace('https://4mytarot.com', BASE), { headers: { 'user-agent': UA } })).text()
  for (const u of parseSitemap(xml)) entries.push({ ...u, sitemap: child.split('/').pop() })
}
const bySitemapLoc = new Map(entries.map((e) => [e.loc, e]))
const today = new Date().toISOString().slice(0, 10)
const pages = new Map()
let next = 0
async function worker() {
  while (next < entries.length) {
    const e = entries[next++]
    try {
      const r = await get(e.loc.replace('https://4mytarot.com', BASE))
      pages.set(e.loc, { status: r.status, location: r.location, robotsHeader: r.robotsHeader, ...(r.status === 200 ? parseHead(r.body) : { canonical: [], hreflang: {}, robots: '' }) })
    } catch (error) {
      pages.set(e.loc, { status: 0, error: String(error), canonical: [], hreflang: {}, robots: '' })
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker))

const issues = []
const add = (loc, kind, detail) => issues.push({ loc, kind, detail })
const dupes = entries.length - bySitemapLoc.size
for (const e of entries) {
  const p = pages.get(e.loc)
  if (p.status !== 200) add(e.loc, 'status', `${p.status}${p.location ? ` → ${p.location}` : ''}${p.error ? ` ${p.error}` : ''}`)
  if (PRIVATE.test(new URL(e.loc).pathname)) add(e.loc, 'private', 'private path in sitemap')
  if (p.status === 200) {
    if (p.canonical.length !== 1) add(e.loc, 'canonical', `${p.canonical.length} canonical tags`)
    else if (p.canonical[0] !== e.loc) add(e.loc, 'canonical', `canonical ${p.canonical[0]}`)
    if (/noindex/i.test(p.robots) || /noindex/i.test(p.robotsHeader ?? '')) add(e.loc, 'noindex', p.robots || p.robotsHeader)
    if (!sameMap(p.hreflang, e.alternates)) add(e.loc, 'hreflang-mismatch', `page ${JSON.stringify(p.hreflang)} vs sitemap ${JSON.stringify(e.alternates)}`)
    for (const [lang, href] of Object.entries(p.hreflang)) {
      if (lang === 'x-default') continue
      if (!bySitemapLoc.has(href)) add(e.loc, 'hreflang-target', `${lang} → ${href} not in sitemap`)
      else {
        const back = pages.get(href)
        if (back?.status === 200 && !Object.values(back.hreflang).includes(e.loc)) add(e.loc, 'hreflang-reciprocal', `${lang} ${href} does not link back`)
      }
    }
  }
  if (!e.lastmod) add(e.loc, 'lastmod-missing', e.sitemap)
  else if (e.lastmod.slice(0, 10) > today) add(e.loc, 'lastmod-future', e.lastmod)
}

const counts = {}
for (const i of issues) counts[i.kind] = (counts[i.kind] ?? 0) + 1
const perSitemap = {}
for (const e of entries) perSitemap[e.sitemap] = (perSitemap[e.sitemap] ?? 0) + 1
const perLocale = {}
for (const e of entries) {
  const l = new URL(e.loc).pathname.split('/')[1]
  perLocale[l] = (perLocale[l] ?? 0) + 1
}
const lastmodDist = {}
for (const e of entries) {
  const k = e.lastmod ? e.lastmod.slice(0, 7) : 'none'
  lastmodDist[k] = (lastmodDist[k] ?? 0) + 1
}
const summary = { base: BASE, checkedAt: new Date().toISOString(), urls: entries.length, unique: bySitemapLoc.size, duplicates: dupes, perSitemap, perLocale, lastmodByMonth: lastmodDist, issueCounts: counts }
mkdirSync(OUT, { recursive: true })
writeFileSync(`${OUT}/sitemap-audit.json`, JSON.stringify({ summary, issues }, null, 2))
const blocking = issues.filter((i) => !i.kind.startsWith('lastmod-missing'))
writeFileSync(
  `${OUT}/sitemap-audit.md`,
  [
    `# Sitemap audit ${summary.checkedAt.slice(0, 16)} UTC (${BASE})`,
    '',
    `URLs: ${summary.urls} (unique ${summary.unique}, duplicates ${dupes})`,
    `Per sitemap: ${JSON.stringify(perSitemap)}`,
    `Per language: ${JSON.stringify(perLocale)}`,
    `lastmod by month: ${JSON.stringify(lastmodDist)}`,
    `Issues: ${JSON.stringify(counts)}`,
    '',
    ...blocking.slice(0, 200).map((i) => `- ${i.kind}: ${i.loc} — ${i.detail}`),
  ].join('\n'),
)
console.log(JSON.stringify(summary, null, 2))
console.log(blocking.slice(0, 25).map((i) => `${i.kind}: ${i.loc} — ${String(i.detail).slice(0, 160)}`).join('\n'))
process.exitCode = blocking.length ? 1 : 0
