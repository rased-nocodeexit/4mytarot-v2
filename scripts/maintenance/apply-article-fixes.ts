/**
 * Copies the reviewed rewrites in content/article-fixes/ into the cardArticles collection
 * (port of v1 scripts/apply-article-fixes.ts, which wrote card_seo_articles through Supabase).
 *
 * The site already serves these rewrites (the article page reads the files), but the
 * sitemap, the admin and future regenerations read the database. Updates title,
 * metaDescription, content and the three list modules of the matching document (same
 * language + slug); the slug, the published flag and everything else stay as they are.
 * Every changed article gets a content revision first (undo from the admin's history).
 *
 *   npm run apply-article-fixes -- --dry-run
 *   npm run apply-article-fixes [-- --by=<admin email>] [--base=<site> to refresh its cache]
 */
import { clampMeta } from '../../src/features/admin/seo/text'
import { connect, flag, readArticleFixes, revalidateSite, scriptActor, snapshot } from './lib'

const DRY = flag('dry-run')

async function main() {
  const fixes = readArticleFixes()
  console.log(`${fixes.size} rewrites in content/article-fixes/`)
  if (!fixes.size) return

  const { client, db } = await connect()
  try {
    const articles = db.collection('cardArticles')
    const actor = DRY ? null : await scriptActor(db)
    let ok = 0
    let unchanged = 0
    let failed = 0
    for (const [key, fix] of fixes) {
      const [lang, slug] = key.split('/')
      const words = fix.content.split(/\s+/).filter(Boolean).length
      const doc = await articles.findOne({ lang, slug })
      if (!doc) {
        failed++
        console.warn(`   ✗ ${key}: no matching article`)
        continue
      }
      const set: Record<string, unknown> = {
        title: fix.title,
        metaDescription: clampMeta(fix.metaDescription) ?? doc.metaDescription ?? null,
        content: fix.content,
        ...(fix.reflectionQuestions ? { reflectionQuestions: fix.reflectionQuestions } : {}),
        ...(fix.notMeanings ? { notMeanings: fix.notMeanings } : {}),
        ...(fix.lifeSituations ? { lifeSituations: fix.lifeSituations } : {}),
      }
      const changed = Object.keys(set).filter((k) => JSON.stringify(doc[k] ?? null) !== JSON.stringify(set[k]))
      if (!changed.length) {
        unchanged++
        continue
      }
      if (DRY) {
        ok++
        console.log(`   ${key} — ${words} words, "${fix.title}" (${changed.join(', ')})`)
        continue
      }
      await snapshot(db, 'cardArticle', doc, actor!, 'apply-article-fixes')
      await articles.updateOne({ _id: doc._id }, { $set: { ...set, updatedAt: new Date() } })
      ok++
      console.log(`   ✓ ${key}`)
    }
    console.log(`\n${ok} ${DRY ? 'would be updated' : 'updated'}, ${unchanged} already up to date, ${failed} failed.`)
    if (!DRY && ok) await revalidateSite()
    if (failed) process.exitCode = 1
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
