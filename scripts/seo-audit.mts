/**
 * Deep SEO audit of a running build, starting from what Google starts from: robots.txt and
 * the sitemap index. Every sitemap URL is fetched once and checked; every internal link found
 * on those pages is checked once more.
 *
 *   npx tsx scripts/seo-audit.mts --base=http://localhost:4811 [--site=https://4mytarot.com] [--limit=0] [--concurrency=8] [--production]
 *
 * --site     origin the build was made with (SITE_URL); sitemap/canonical URLs are mapped onto --base.
 *            Defaults to --base. Several origins may be given comma-separated (aliases).
 * --production  also fail on an X-Robots-Tag noindex header (staging builds send one on purpose).
 *
 * Errors (exit code 1): non-200 or redirecting sitemap URL, noindex in the sitemap, canonical not
 * self, wrong <html lang>, missing title/description/h1, several h1, broken hreflang (missing self,
 * missing x-default, target not 200, not reciprocal), invalid JSON-LD or JSON-LD missing required
 * fields, foreign origin in canonical/hreflang/og:url, sitemap URL blocked by robots.txt, internal
 * links to 4xx/5xx.
 * Warnings: title/description length, duplicate titles/descriptions, images without alt,
 * internal links that redirect, missing Open Graph tags.
 * Writes .data/seo-audit.json.
 */
import { mkdirSync, writeFileSync } from 'node:fs'

const arg = (name: string, fallback?: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const BASE = arg('base', 'http://localhost:4811')!.replace(/\/$/, '')
/** Comma-separated: the first is the canonical origin, the rest are accepted aliases. */
const SITES = arg('site', BASE)!.split(',').map((s) => s.trim().replace(/\/$/, ''))
const SITE = SITES[0]
const ORIGINS = new Set([...SITES, BASE].map((s) => new URL(s).origin))
const LIMIT = Number(arg('limit', '0'))
const CONCURRENCY = Number(arg('concurrency', '8'))
const PRODUCTION = process.argv.includes('--production')
const UA = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html) 4mytarot-audit'

type Level = 'error' | 'warn'
interface Issue {
  level: Level
  code: string
  url: string
  detail?: string
}
const issues: Issue[] = []
const report = (level: Level, code: string, url: string, detail?: string) => issues.push({ level, code, url, detail })

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Site URL → path on the audited server. Returns null for foreign origins. */
function localPath(url: string): string | null {
  try {
    const u = new URL(url, SITE)
    if (!ORIGINS.has(u.origin)) return null
    return u.pathname + u.search
  } catch {
    return null
  }
}

async function get(path: string, redirect: RequestRedirect = 'manual') {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(BASE + path, { redirect, headers: { 'User-Agent': UA } })
      const isHtml = res.headers.get('content-type')?.includes('html') ?? false
      const isText = isHtml || /xml|text|json/.test(res.headers.get('content-type') ?? '')
      return { res, body: isText ? await res.text() : (await res.arrayBuffer(), ''), isHtml }
    } catch (error) {
      if (attempt >= 2) throw error
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)))
    }
  }
}

async function pool<T>(items: T[], worker: (item: T, i: number) => Promise<void>) {
  let next = 0
  let done = 0
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (next < items.length) {
        const i = next++
        await worker(items[i], i)
        if (++done % 250 === 0) process.stdout.write(`  ${done}/${items.length}\n`)
      }
    }),
  )
}

// ── robots.txt ────────────────────────────────────────────────────────────────────────
function robotsMatcher(txt: string) {
  // Only the "User-agent: *" group matters for this site.
  const rules: { allow: boolean; re: RegExp; len: number }[] = []
  let inStar = false
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim()
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/)
    if (!m) continue
    const key = m[1].toLowerCase()
    if (key === 'user-agent') inStar = m[2].trim() === '*'
    else if (inStar && (key === 'allow' || key === 'disallow') && m[2].trim()) {
      const pattern = m[2].trim()
      const re = new RegExp(
        '^' +
          pattern
            .split('')
            .map((c) => (c === '*' ? '.*' : c === '$' ? '$' : c.replace(/[.+?^{}()|[\]\\/]/g, '\\$&')))
            .join(''),
      )
      rules.push({ allow: key === 'allow', re, len: pattern.length })
    }
  }
  // Google: the longest matching rule wins, allow wins ties.
  return (path: string) => {
    let best: { allow: boolean; len: number } | null = null
    for (const r of rules) if (r.re.test(path) && (!best || r.len > best.len || (r.len === best.len && r.allow))) best = r
    return best ? best.allow : true
  }
}

// ── sitemaps ──────────────────────────────────────────────────────────────────────────
const locs = (xml: string) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => decode(m[1]))

async function sitemapUrls(robotsSitemaps: string[]) {
  const pages = new Map<string, string>() // path → sitemap file
  const images = new Set<string>()
  const queue = robotsSitemaps.length ? robotsSitemaps : [`${SITE}/sitemap.xml`]
  const seen = new Set<string>()
  while (queue.length) {
    const url = queue.shift()!
    if (seen.has(url)) continue
    seen.add(url)
    const path = localPath(url)
    if (!path) {
      report('error', 'sitemap-foreign-origin', url)
      continue
    }
    const { res, body } = await get(path)
    if (res.status !== 200 || !body.includes('<')) {
      report('error', 'sitemap-unreachable', path, String(res.status))
      continue
    }
    if (/<sitemapindex/i.test(body)) {
      queue.push(...locs(body))
      continue
    }
    for (const m of body.matchAll(/<lastmod>([^<]*)<\/lastmod>/g))
      if (!/^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:\d{2}))?$/.test(m[1].trim())) report('error', 'sitemap-bad-lastmod', path, m[1])
    if (/xmlns:image/.test(body)) for (const m of body.matchAll(/<image:loc>\s*([^<\s]+)\s*<\/image:loc>/g)) images.add(decode(m[1]))
    for (const m of body.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = locs(m[1])[0]
      if (!loc) continue
      const p = localPath(loc)
      if (!p) report('error', 'sitemap-foreign-origin', loc, path)
      else if (!pages.has(p)) pages.set(p, path)
    }
  }
  return { pages, images, files: seen.size }
}

// ── page checks ───────────────────────────────────────────────────────────────────────
interface PageInfo {
  path: string
  title: string | null
  description: string | null
  hreflang: Map<string, string>
  links: Set<string>
}

const REQUIRED: Record<string, string[]> = {
  Article: ['headline', 'author', 'datePublished', 'image'],
  BlogPosting: ['headline', 'author', 'datePublished', 'image'],
  NewsArticle: ['headline', 'author', 'datePublished', 'image'],
  BreadcrumbList: ['itemListElement'],
  FAQPage: ['mainEntity'],
  Organization: ['name', 'url'],
  WebSite: ['name', 'url'],
  WebPage: ['name', 'url'],
  CollectionPage: ['name', 'url'],
  ItemList: ['itemListElement'],
  Product: ['name'],
  Offer: ['price', 'priceCurrency'],
  HowTo: ['name', 'step'],
}

function checkJsonLd(path: string, node: unknown, types: Set<string>) {
  if (Array.isArray(node)) return node.forEach((n) => checkJsonLd(path, n, types))
  if (!node || typeof node !== 'object') return
  const obj = node as Record<string, unknown>
  if (Array.isArray(obj['@graph'])) checkJsonLd(path, obj['@graph'], types)
  const typeList = ([] as unknown[]).concat(obj['@type'] ?? []).map(String)
  const isReference = Object.keys(obj).every((k) => k === '@id' || k === '@type')
  for (const type of typeList) {
    types.add(type)
    if (isReference) continue
    for (const field of REQUIRED[type] ?? []) {
      const v = obj[field]
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) report('error', 'jsonld-missing-field', path, `${type}.${field}`)
    }
    if (type === 'BreadcrumbList' && Array.isArray(obj.itemListElement)) {
      obj.itemListElement.forEach((item, i) => {
        const it = item as Record<string, unknown>
        if (it.position !== i + 1) report('error', 'jsonld-breadcrumb-position', path, `item ${i + 1} has position ${String(it.position)}`)
        if (!it.name) report('error', 'jsonld-breadcrumb-name', path, `item ${i + 1}`)
        // The last crumb may omit "item" (Google uses the page URL).
        const target = typeof it.item === 'string' ? it.item : (it.item as Record<string, unknown> | undefined)?.['@id']
        if (target && !localPath(String(target))) report('error', 'jsonld-foreign-url', path, `breadcrumb ${String(target)}`)
        if (!target && i < (obj.itemListElement as unknown[]).length - 1) report('error', 'jsonld-breadcrumb-item', path, `item ${i + 1}`)
      })
    }
    if (type === 'FAQPage' && Array.isArray(obj.mainEntity)) {
      for (const q of obj.mainEntity as Record<string, unknown>[]) {
        const answer = q.acceptedAnswer as Record<string, unknown> | undefined
        if (q['@type'] !== 'Question' || !q.name || !answer?.text) report('error', 'jsonld-faq-entry', path, String(q.name ?? '?').slice(0, 60))
      }
    }
    if ((type === 'Article' || type === 'BlogPosting') && typeof obj.headline === 'string' && obj.headline.length > 110)
      report('warn', 'jsonld-headline-long', path, `${obj.headline.length} chars`)
    if (typeof obj.datePublished === 'string' && Number.isNaN(Date.parse(obj.datePublished))) report('error', 'jsonld-bad-date', path, obj.datePublished)
  }
  for (const [k, v] of Object.entries(obj)) if (k !== '@graph' && v && typeof v === 'object') checkJsonLd(path, v, types)
}

async function auditPage(path: string, isAllowed: (p: string) => boolean): Promise<PageInfo | null> {
  if (!isAllowed(path.split('?')[0])) report('error', 'sitemap-url-disallowed', path)
  const { res, body: html, isHtml } = await get(path)
  if (res.status !== 200) {
    report('error', 'sitemap-url-status', path, `${res.status}${res.headers.get('location') ? ` → ${res.headers.get('location')}` : ''}`)
    return null
  }
  if (!isHtml) {
    report('error', 'sitemap-url-not-html', path, res.headers.get('content-type') ?? '')
    return null
  }
  const xRobots = res.headers.get('x-robots-tag') ?? ''
  if (PRODUCTION && /noindex/i.test(xRobots)) report('error', 'noindex-header', path, xRobots)

  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? html
  const tags = [...head.matchAll(/<(meta|link)\b[^>]*>/gi)].map((m) => {
    const attrs: Record<string, string> = {}
    for (const a of m[0].matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) attrs[a[1].toLowerCase()] = decode(a[2])
    return { tag: m[1].toLowerCase(), attrs }
  })
  const meta = (key: string) => tags.find((t) => t.tag === 'meta' && (t.attrs.name === key || t.attrs.property === key))?.attrs.content ?? null

  const robots = meta('robots') ?? ''
  if (/noindex/i.test(robots)) report('error', 'noindex-in-sitemap', path, robots)

  const locale = path.split('/')[1]
  const htmlLang = html.match(/<html[^>]*\blang="([^"]+)"/i)?.[1]
  if (!htmlLang || htmlLang.slice(0, 2) !== locale) report('error', 'html-lang', path, String(htmlLang))

  const title = decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '') || null
  if (!title) report('error', 'title-missing', path)
  else if (title.length > 70 || title.length < 15) report('warn', 'title-length', path, `${title.length}: ${title}`)

  const description = meta('description')
  if (!description) report('error', 'description-missing', path)
  else if (description.length > 170 || description.length < 50) report('warn', 'description-length', path, `${description.length}`)

  const canonical = tags.find((t) => t.tag === 'link' && t.attrs.rel === 'canonical')?.attrs.href ?? null
  if (!canonical) report('error', 'canonical-missing', path)
  else if (localPath(canonical) === null) report('error', 'canonical-foreign-origin', path, canonical)
  else if (localPath(canonical) !== path) report('error', 'canonical-not-self', path, canonical)

  const hreflang = new Map<string, string>()
  for (const t of tags)
    if (t.tag === 'link' && t.attrs.rel === 'alternate' && t.attrs.hreflang) {
      const p = localPath(t.attrs.href)
      if (!p) report('error', 'hreflang-foreign-origin', path, t.attrs.href)
      else hreflang.set(t.attrs.hreflang.toLowerCase(), p)
    }
  if (hreflang.size) {
    if (![...hreflang.values()].includes(path)) report('error', 'hreflang-missing-self', path)
    if (!hreflang.has('x-default')) report('error', 'hreflang-missing-x-default', path)
  }

  const h1 = [...html.matchAll(/<h1[\s>]/gi)].length
  if (h1 !== 1) report('error', 'h1-count', path, String(h1))

  for (const key of ['og:title', 'og:description', 'og:image', 'og:url']) if (!meta(key)) report('warn', 'og-missing', path, key)
  const ogUrl = meta('og:url')
  if (ogUrl && canonical && ogUrl !== canonical) report('warn', 'og-url-not-canonical', path, ogUrl)
  if (!meta('twitter:card')) report('warn', 'twitter-card-missing', path)

  const types = new Set<string>()
  for (const m of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      checkJsonLd(path, JSON.parse(m[1]), types)
    } catch (error) {
      report('error', 'jsonld-invalid', path, String(error).slice(0, 120))
    }
  }
  if (!types.size) report('warn', 'jsonld-none', path)
  for (const m of html.matchAll(/"(?:url|item|@id|logo|image)":"(https?:\/\/[^"]+)"/g))
    if (localPath(m[1]) === null && !/^https:\/\/(schema\.org|www\.instagram|www\.facebook|www\.tiktok|www\.youtube|x\.com|twitter\.com|www\.pinterest|de\.pinterest)/.test(m[1]))
      report('warn', 'jsonld-foreign-url', path, m[1])

  const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? ''
  const noAlt = [...body.matchAll(/<img\b[^>]*>/gi)].filter((m) => !/\balt="/i.test(m[0])).length
  if (noAlt) report('warn', 'img-no-alt', path, String(noAlt))

  const links = new Set<string>()
  for (const m of body.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/gi)) {
    const href = decode(m[1])
    if (href.startsWith('#') || /^(mailto|tel|javascript):/i.test(href)) continue
    const p = localPath(new URL(href, SITE + path).href)
    if (!p) continue
    const clean = p.split('#')[0]
    if (/^\/(api|admin|_next)\//.test(clean)) continue
    links.add(clean)
  }
  return { path, title, description, hreflang, links }
}

// ── main ──────────────────────────────────────────────────────────────────────────────
const started = Date.now()
const robotsRes = await get('/robots.txt')
if (robotsRes.res.status !== 200) report('error', 'robots-unreachable', '/robots.txt', String(robotsRes.res.status))
const robotsTxt = robotsRes.body
const isAllowed = robotsMatcher(robotsTxt)
const robotsSitemaps = [...robotsTxt.matchAll(/^sitemap:\s*(\S+)/gim)].map((m) => m[1])
if (!robotsSitemaps.length) report('error', 'robots-no-sitemap', '/robots.txt')

const { pages, images, files } = await sitemapUrls(robotsSitemaps)
let urls = [...pages.keys()]
if (LIMIT) urls = urls.slice(0, LIMIT)
console.log(`robots.txt ok, ${files} sitemap files, ${pages.size} page URLs, ${images.size} image URLs; auditing ${urls.length}…`)

const infos = new Map<string, PageInfo>()
await pool(urls, async (path) => {
  try {
    const info = await auditPage(path, isAllowed)
    if (info) infos.set(path, info)
  } catch (error) {
    report('error', 'fetch-failed', path, String(error).slice(0, 120))
  }
})

// hreflang: every target must be a 200 page that links back.
const hreflangTargets = new Set<string>()
for (const info of infos.values()) for (const target of info.hreflang.values()) if (!infos.has(target)) hreflangTargets.add(target)
const extraInfos = new Map<string, PageInfo | null>()
if (!LIMIT) {
  await pool([...hreflangTargets], async (path) => {
    const { res } = await get(path)
    if (res.status !== 200) report('error', 'hreflang-target-status', path, String(res.status))
    else report('warn', 'hreflang-target-not-in-sitemap', path)
    extraInfos.set(path, null)
  })
  for (const info of infos.values())
    for (const [lang, target] of info.hreflang) {
      const other = infos.get(target)
      if (other && other.hreflang.size && ![...other.hreflang.values()].includes(info.path))
        report('error', 'hreflang-not-reciprocal', info.path, `${lang} → ${target} does not link back`)
    }
}

// Duplicates among indexable pages.
const dupes = (key: 'title' | 'description', code: string) => {
  const by = new Map<string, string[]>()
  for (const info of infos.values()) if (info[key]) by.set(info[key]!, [...(by.get(info[key]!) ?? []), info.path])
  for (const [value, list] of by) if (list.length > 1) report('warn', code, list[0], `${list.length}× "${value.slice(0, 70)}" (${list.slice(1, 4).join(', ')}${list.length > 4 ? ', …' : ''})`)
}
dupes('title', 'title-duplicate')
dupes('description', 'description-duplicate')

// Internal links found on the pages.
const linkSources = new Map<string, string>()
for (const info of infos.values()) for (const l of info.links) if (!linkSources.has(l)) linkSources.set(l, info.path)
const toCheck = [...linkSources.keys()].filter((l) => !infos.has(l))
console.log(`checking ${toCheck.length} internal link targets not in the sitemap…`)
await pool(toCheck, async (link) => {
  try {
    const { res, body, isHtml } = await get(link)
    const from = linkSources.get(link)
    if (res.status >= 400) report('error', 'link-broken', link, `${res.status} (linked from ${from})`)
    else if (res.status >= 300) report('warn', 'link-redirects', link, `${res.status} → ${res.headers.get('location')} (linked from ${from})`)
    else if (isHtml && !link.includes('?')) {
      // A crawlable, indexable, self-canonical page that the sitemap leaves out.
      const head = body.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? ''
      const robots = head.match(/<meta[^>]+name="robots"[^>]+content="([^"]*)"/i)?.[1] ?? ''
      const canonical = head.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1]
      if (!/noindex/i.test(robots) && canonical && localPath(decode(canonical)) === link && isAllowed(link))
        report('warn', 'indexable-not-in-sitemap', link, `linked from ${from}`)
    }
  } catch (error) {
    report('error', 'fetch-failed', link, String(error).slice(0, 120))
  }
})

// Image sitemap: a sample must load.
const imageSample = [...images].filter((_, i) => i % Math.max(1, Math.floor(images.size / 60)) === 0)
await pool(imageSample, async (url) => {
  const p = localPath(url)
  if (!p) {
    report('error', 'image-sitemap-foreign', url)
    return
  }
  const { res } = await get(p, 'follow')
  if (res.status !== 200 || !(res.headers.get('content-type') ?? '').startsWith('image/')) report('error', 'image-sitemap-broken', p, String(res.status))
})

const errors = issues.filter((i) => i.level === 'error')
const warns = issues.filter((i) => i.level === 'warn')
const byCode = new Map<string, Issue[]>()
for (const i of issues) byCode.set(`${i.level} ${i.code}`, [...(byCode.get(`${i.level} ${i.code}`) ?? []), i])
mkdirSync('.data', { recursive: true })
writeFileSync('.data/seo-audit.json', JSON.stringify({ base: BASE, site: SITE, pages: infos.size, links: toCheck.length, images: imageSample.length, issues }, null, 2))

console.log(`\n${infos.size} pages, ${toCheck.length} extra link targets, ${imageSample.length} sitemap images in ${Math.round((Date.now() - started) / 1000)} s`)
console.log(`${errors.length} errors, ${warns.length} warnings`)
for (const [key, list] of [...byCode].sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(`  ${key}: ${list.length}`)
  for (const i of list.slice(0, 3)) console.log(`      ${i.url}${i.detail ? `  ${i.detail}` : ''}`)
}
process.exit(errors.length ? 1 : 0)
