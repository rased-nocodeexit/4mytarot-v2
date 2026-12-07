/**
 * Shared helpers of the content maintenance scripts (ports of v1 scripts/*.ts, which read
 * Supabase and the pre-rendered dist/). v2 has no dist/: page checks crawl a running build
 * from its sitemaps, and "does this internal URL exist?" is answered by the route registry
 * plus the published slugs in MongoDB (the same rule the proxy applies).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { MongoClient, ObjectId, type Db, type Document } from 'mongodb'
import { parseArticleFix, type ArticleFix } from '../../src/core/utils/articleFixes'
import { resolvePath } from '../../src/routes/registry'
import { loadEnvFiles } from '../seed/lib'

export const ROOT = resolve(import.meta.dirname, '../..')

// ── command line ─────────────────────────────────────────────────────────────

const argv = process.argv.slice(2)
/** `--name=value` → "value", bare `--name` → "true", absent → fallback. */
export function arg(name: string, fallback?: string): string | undefined {
  const hit = argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`))
  if (!hit) return fallback
  return hit.includes('=') ? hit.slice(hit.indexOf('=') + 1) : 'true'
}
export const flag = (name: string) => arg(name) === 'true'

// ── database ─────────────────────────────────────────────────────────────────

/** Connects with MONGODB_URI / MONGODB_DB (.env.local, .env or the environment). */
export async function connect(): Promise<{ client: MongoClient; db: Db }> {
  loadEnvFiles([join(ROOT, '.env.local'), join(ROOT, '.env')])
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set (.env.local or the environment)')
  const client = await new MongoClient(uri).connect()
  return { client, db: client.db(process.env.MONGODB_DB ?? '4mytarot') }
}

/** Published slugs per collection and language (the proxy's slug index, src/server/slugIndex.ts). */
export interface SlugSets {
  lexicon: Map<string, Set<string>>
  cardArticles: Map<string, Set<string>>
  guides: Set<string>
  blog: Map<string, Set<string>>
}

export async function loadSlugSets(db: Db): Promise<SlugSets> {
  const group = async (name: string) => {
    const map = new Map<string, Set<string>>()
    for (const r of await db.collection(name).find({ isPublished: true }, { projection: { lang: 1, slug: 1 } }).toArray())
      map.set(r.lang, (map.get(r.lang) ?? new Set<string>()).add(r.slug))
    return map
  }
  const posts = await db
    .collection<{ slug: string; translations?: { lang: string; title?: string; content?: string | null }[] }>('blogPosts')
    .find({ isPublished: true })
    .toArray()
  const blog = new Map<string, Set<string>>()
  for (const p of posts)
    for (const tr of p.translations ?? [])
      if (tr.title?.trim() && tr.content?.trim()) blog.set(tr.lang, (blog.get(tr.lang) ?? new Set<string>()).add(p.slug))
  const guides = await db.collection('guides').find({ isPublished: true }, { projection: { slug: 1 } }).toArray()
  return {
    lexicon: await group('lexiconEntries'),
    cardArticles: await group('cardArticles'),
    guides: new Set(guides.map((g) => g.slug as string)),
    blog,
  }
}

/**
 * True when an internal path answers 200 (no redirect): a route of the registry and, for
 * database pages, a published slug. Stands in for v1's "dist/<path>/index.html exists".
 */
export function pathAnswers200(pathname: string, slugs: SlugSets): boolean {
  const res = resolvePath(pathname)
  if (res.kind !== 'route') return false
  const { locale, route } = res
  switch (route.key) {
    case 'lexiconEntry':
      return slugs.lexicon.get(locale)?.has(route.slug) ?? false
    case 'cardArticle':
      return slugs.cardArticles.get(locale)?.has(route.slug) ?? false
    case 'guideArticle':
      return slugs.guides.has(route.slug)
    case 'blog':
      return (slugs.blog.get(locale)?.size ?? 0) > 0
    case 'blogPost':
      return slugs.blog.get(locale)?.has(route.slug) ?? false
    default:
      return true
  }
}

// ── files in content/ ────────────────────────────────────────────────────────

/**
 * content/<kind>/<lang>/<name>.md parsed like the site parses them. Unparsable files are
 * returned with `fix: null` so callers can report them.
 */
export function readContentFiles(kind: 'guides' | 'pages' | 'cards' | 'article-fixes'): { lang: string; name: string; rel: string; fix: ArticleFix | null }[] {
  const base = join(ROOT, 'content', kind)
  const out: { lang: string; name: string; rel: string; fix: ArticleFix | null }[] = []
  if (!existsSync(base)) return out
  for (const lang of readdirSync(base).sort()) {
    const dir = join(base, lang)
    if (!statSync(dir).isDirectory()) continue
    for (const file of readdirSync(dir).sort()) {
      if (!file.endsWith('.md')) continue
      out.push({ lang, name: file.slice(0, -3), rel: `content/${kind}/${lang}/${file}`, fix: parseArticleFix(readFileSync(join(dir, file), 'utf-8')) })
    }
  }
  return out
}

/** "<lang>/<slug>" → reviewed rewrite in content/article-fixes/ (v1 scripts/lib/articleFixesDisk). */
export function readArticleFixes(): Map<string, ArticleFix> {
  const out = new Map<string, ArticleFix>()
  for (const f of readContentFiles('article-fixes')) {
    if (f.fix) out.set(`${f.lang}/${f.name}`, f.fix)
    else console.warn(`  ⚠️  ${f.rel} could not be parsed — skipped`)
  }
  return out
}

// ── crawling a running build ─────────────────────────────────────────────────

const UA = 'Mozilla/5.0 (compatible; 4mytarot-maintenance)'

export async function pool<T>(items: T[], concurrency: number, worker: (item: T, i: number) => Promise<void>) {
  let next = 0
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (next < items.length) {
        const i = next++
        await worker(items[i], i)
      }
    }),
  )
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

/** Every <loc> of the sitemap index at `base` (following child sitemaps), as paths. */
export async function sitemapPaths(base: string): Promise<string[]> {
  const out = new Set<string>()
  const queue = [`${base}/sitemap.xml`]
  const seen = new Set<string>()
  while (queue.length) {
    const url = queue.shift()!
    if (seen.has(url)) continue
    seen.add(url)
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (!res.ok) throw new Error(`${url} answered ${res.status}`)
    const xml = await res.text()
    const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => decode(m[1]))
    for (const loc of locs) {
      const u = new URL(loc)
      const local = `${base}${u.pathname}${u.search}`
      if (/<sitemapindex/i.test(xml)) queue.push(local)
      else out.add(u.pathname)
    }
  }
  return [...out]
}

/**
 * Fetches every path (no redirects followed) and hands the HTML of each 200 answer to
 * `onPage`, which keeps only what it needs: a whole site's HTML does not fit in memory.
 */
export async function crawl(
  base: string,
  paths: string[],
  concurrency: number,
  onPage: (path: string, html: string) => void,
): Promise<{ ok: Set<string>; failed: Map<string, number> }> {
  const ok = new Set<string>()
  const failed = new Map<string, number>()
  let done = 0
  await pool(paths, concurrency, async (p) => {
    try {
      const res = await fetch(base + p, { redirect: 'manual', headers: { 'User-Agent': UA } })
      if (res.status === 200) {
        onPage(p, await res.text())
        ok.add(p)
      } else {
        await res.body?.cancel()
        failed.set(p, res.status)
      }
    } catch {
      failed.set(p, 0)
    }
    if (++done % 250 === 0) console.log(`  … ${done}/${paths.length}`)
  })
  return { ok, failed }
}

/** Internal link targets of a page (paths, without query/hash), from the HTML body. */
export function internalLinks(page: string): string[] {
  const body = page.slice(Math.max(0, page.indexOf('<body')))
  const out: string[] = []
  for (const m of body.matchAll(/<a\b[^>]*\bhref=["'](\/[^"'#?]*)/gi)) out.push(m[1].endsWith('/') ? m[1] : `${m[1]}/`)
  return out
}

/** Visible text of a page's <main> (or body): scripts, styles and tags removed. */
export function visibleText(page: string): string {
  const main = page.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? page.slice(Math.max(0, page.indexOf('<body')))
  return decode(
    main
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim()
}

// ── writing ──────────────────────────────────────────────────────────────────

/**
 * The admin account a script's writes are recorded under (content revisions): --by=<email>,
 * else the first admin, else "maintenance-script". The admin's history shows that name.
 */
export async function scriptActor(db: Db): Promise<{ _id: ObjectId; email: string }> {
  const email = arg('by')
  const user = await db
    .collection<{ _id: ObjectId; email: string; roles: string[] }>('users')
    .findOne(email ? { email: email.toLowerCase() } : { roles: 'admin' }, { projection: { email: 1 } })
  if (user) return { _id: user._id, email: user.email }
  if (email) throw new Error(`No user ${email}`)
  return { _id: new ObjectId('000000000000000000000000'), email: 'maintenance-script' }
}

/**
 * Stores the current version of a lexicon entry / card article before a script overwrites it,
 * like the admin does (src/features/admin/server/revisions.ts), so the change can be undone
 * from the admin's history.
 */
export async function snapshot(db: Db, kind: 'lexicon' | 'cardArticle', doc: Document, actor: { _id: ObjectId; email: string }, reason: string) {
  await db.collection('contentRevisions').insertOne({
    _id: new ObjectId(),
    kind,
    collection: kind === 'lexicon' ? 'lexiconEntries' : 'cardArticles',
    docId: doc._id,
    snapshot: doc,
    reason,
    savedAt: new Date(),
    savedBy: actor._id,
    savedByEmail: actor.email,
  })
}

// ── after writing ────────────────────────────────────────────────────────────

/**
 * Asks the running site to drop its cached lexicon / card-article pages and slug index
 * (POST /api/cron/revalidate-content). Needs --base (or SITE_URL) and CRON_SECRET; without
 * them it prints what to do instead.
 */
export async function revalidateSite(): Promise<void> {
  const base = (arg('base') ?? process.env.SITE_URL ?? '').replace(/\/$/, '')
  const secret = process.env.CRON_SECRET
  if (!base || !secret) {
    console.log('ℹ️  Cached pages were not refreshed (no --base / SITE_URL or CRON_SECRET).')
    console.log('   Run: curl -X POST -H "Authorization: Bearer $CRON_SECRET" <site>/api/cron/revalidate-content')
    return
  }
  const res = await fetch(`${base}/api/cron/revalidate-content`, { method: 'POST', headers: { Authorization: `Bearer ${secret}` } })
  console.log(res.ok ? `🔄 ${base}: cached lexicon and article pages refreshed` : `⚠️  revalidate-content answered ${res.status}`)
}

/** Simple word count (letters only), the v1 scripts' measure. */
export const countWords = (text: string) => text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length
