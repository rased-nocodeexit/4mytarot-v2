/**
 * Repairs lexicon entries that a regeneration or an edit left unpublished or under a new
 * slug — pages that silently dropped out of the sitemap or moved to a new URL (port of v1
 * scripts/restore-lexicon-rows.ts).
 *
 * v1 took "what was live" from the pre-rendered dist/. v2 takes it from the list of v1's
 * live URLs (fixtures/v1-urls.txt, or --urls=<file> with one path per line, e.g. an export
 * of the sitemap). Each entry is matched to its live URL by slug, else by card name (the
 * slug the name gives, as the admin builds it), then its slug is set back and it is
 * published again. Only the slug and isPublished are touched; the text stays. A changed
 * slug gets a 301 from the URL it had, so nothing that was reachable breaks.
 *
 *   npm run restore-lexicon-rows                  # dry run: lists what it would change
 *   npm run restore-lexicon-rows -- --apply [--by=<admin email>] [--base=<site>]
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Db } from 'mongodb'
import { tarotDE } from '../../src/core/data/tarotTranslations/de'
import { tarotEN } from '../../src/core/data/tarotTranslations/en'
import { tarotES } from '../../src/core/data/tarotTranslations/es'
import { frTarotTranslations } from '../../src/core/data/tarotTranslations/fr'
import { tarotIT } from '../../src/core/data/tarotTranslations/it'
import { trTarotTranslations } from '../../src/core/data/tarotTranslations/tr'
import type { TarotCardTranslation } from '../../src/core/data/tarotTranslations/types'
import { lexiconSlug } from '../../src/features/admin/seo/slug'
import { LOCALES, type Locale } from '../../src/routes/locales'
import { href, resolvePath } from '../../src/routes/registry'
import { ROOT, arg, connect, flag, revalidateSite, scriptActor, snapshot } from './lib'

const APPLY = flag('apply')
const URLS = arg('urls', join(ROOT, 'fixtures', 'v1-urls.txt'))!
const TABLES: Record<string, Record<number, TarotCardTranslation>> = {
  de: tarotDE,
  en: tarotEN,
  es: tarotES,
  it: tarotIT,
  fr: frTarotTranslations,
  tr: trTarotTranslations,
}

/** Live lexicon slugs per language from the URL list. */
function liveSlugs(): Map<Locale, Set<string>> {
  const out = new Map<Locale, Set<string>>(LOCALES.map((l) => [l, new Set<string>()]))
  for (const line of readFileSync(URLS, 'utf-8').split(/\r?\n/)) {
    const path = line.trim().replace(/^https?:\/\/[^/]+/, '')
    if (!path.startsWith('/')) continue
    const res = resolvePath(path)
    if (res.kind === 'route' && res.route.key === 'lexiconEntry') out.get(res.locale)!.add(res.route.slug)
  }
  return out
}

/** v2's recordSlugRedirect (src/features/admin/seo/server.ts) without the Next runtime. */
async function redirect(db: Db, from: string, to: string, reason: string) {
  if (from === to) return
  const redirects = db.collection<{ _id: string; to: string; reason: string; createdAt: Date }>('redirects')
  await redirects.deleteOne({ _id: to })
  await redirects.updateMany({ to: from }, { $set: { to } })
  await redirects.replaceOne({ _id: from }, { to, reason, createdAt: new Date() }, { upsert: true })
}

async function main() {
  const live = liveSlugs()
  const total = [...live.values()].reduce((n, s) => n + s.size, 0)
  console.log(`${total} live lexicon URLs in ${URLS}`)

  const { client, db } = await connect()
  try {
    const rows = await db.collection('lexiconEntries').find({}).sort({ lang: 1, cardId: 1 }).toArray()
    const fixes: { row: (typeof rows)[number]; label: string; slug?: string; publish: boolean }[] = []
    const unmatched: string[] = []
    for (const lang of LOCALES) {
      const liveSet = live.get(lang)!
      const langRows = rows.filter((r) => r.lang === lang)
      for (const r of langRows) {
        const names = [r.cardName, TABLES[lang]?.[r.cardId]?.name].filter(Boolean) as string[]
        const liveSlug = liveSet.has(r.slug) ? r.slug : names.map((name) => lexiconSlug(name)).find((s) => liveSet.has(s))
        if (!liveSlug) {
          // Not live before either (e.g. an entry that was always unpublished) — leave it alone.
          if (!r.isPublished) unmatched.push(`${lang} #${r.cardId} ${r.slug}`)
          continue
        }
        if (langRows.some((o) => !o._id.equals(r._id) && o.slug === liveSlug)) {
          unmatched.push(`${lang} #${r.cardId} ${r.slug} (live slug ${liveSlug} is used by another entry)`)
          continue
        }
        if (liveSlug !== r.slug || !r.isPublished)
          fixes.push({
            row: r,
            label: `${lang} #${r.cardId} ${r.cardName}: ${r.slug === liveSlug ? '' : `slug ${r.slug} → ${liveSlug}, `}${r.isPublished ? '' : 'publish'}`,
            slug: liveSlug !== r.slug ? liveSlug : undefined,
            publish: !r.isPublished,
          })
      }
    }

    console.log(`${fixes.length} entr${fixes.length === 1 ? 'y' : 'ies'} to restore:`)
    for (const f of fixes) console.log(`   ${f.label}`)
    if (unmatched.length) {
      console.log(`\n${unmatched.length} unpublished entr${unmatched.length === 1 ? 'y' : 'ies'} with no live page to restore from (left as they are):`)
      for (const u of unmatched) console.log(`   ${u}`)
    }
    if (!APPLY) {
      console.log('\nDry run. Run with -- --apply to write.')
      return
    }

    const actor = await scriptActor(db)
    let ok = 0
    for (const f of fixes) {
      try {
        await snapshot(db, 'lexicon', f.row, actor, 'restore-lexicon-rows')
        await db.collection('lexiconEntries').updateOne({ _id: f.row._id }, { $set: { isPublished: true, ...(f.slug ? { slug: f.slug } : {}) } })
        if (f.slug) {
          const lang = f.row.lang as Locale
          await redirect(db, href(lang, { key: 'lexiconEntry', slug: f.row.slug }), href(lang, { key: 'lexiconEntry', slug: f.slug }), `restore-lexicon-rows:${String(f.row._id)}`)
        }
        ok++
      } catch (error) {
        console.log(`   ❌ ${f.label} — ${error instanceof Error ? error.message : String(error)}`)
      }
    }
    console.log(`\n${ok} restored, ${fixes.length - ok} failed.`)
    if (ok) await revalidateSite()
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
