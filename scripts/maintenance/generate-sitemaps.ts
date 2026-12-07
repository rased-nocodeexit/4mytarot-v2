/**
 * Writes a snapshot of every sitemap file (port of v1 scripts/generate-sitemaps.ts). v1
 * built the XML in the script; v2 serves its sitemaps from the app (src/app/sitemap*,
 * src/features/sitemap), so the snapshot is taken from a running build — exactly what
 * Google gets. Useful for diffs between deploys and for Search Console uploads.
 *
 *   npm run generate-sitemaps -- --base=http://localhost:4811 [--out=.data/generated-sitemaps]
 *
 * Output (snapshot only, not served): <out>/sitemap.xml and every child sitemap it lists.
 * The default folder is git-ignored; v1 committed its snapshot under deploy/generated-sitemaps
 * (pass --out=deploy/generated-sitemaps for that).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { ROOT, arg } from './lib'

const BASE = arg('base', 'http://localhost:4811')!.replace(/\/$/, '')
const OUT = resolve(ROOT, arg('out', '.data/generated-sitemaps')!)

async function get(url: string) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return res.text()
}

async function main() {
  mkdirSync(OUT, { recursive: true })
  const index = await get(`${BASE}/sitemap.xml`)
  writeFileSync(join(OUT, 'sitemap.xml'), index)
  const children = [...index.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => new URL(m[1].replace(/&amp;/g, '&')).pathname)
  let urls = 0
  for (const path of children) {
    const xml = await get(BASE + path)
    const count = (xml.match(/<url>/g) ?? []).length
    urls += count
    writeFileSync(join(OUT, basename(path)), xml)
    console.log(`  ${basename(path)}: ${count} URLs`)
  }
  console.log(`\n${children.length} sitemaps, ${urls} URLs → ${OUT}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
