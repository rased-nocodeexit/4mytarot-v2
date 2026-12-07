/**
 * Checks the long-form texts in content/guides/, content/pages/ and content/cards/ before
 * they ship (port of v1 scripts/audit-longform.ts): the file parses, the length is in range,
 * every internal link points at a page that answers 200 in the same language, non-German
 * files do not read as German, and guide / card title tags and descriptions have usable
 * lengths. Card files must be named after a card key and state the card's yes/no answer
 * from tarotYesNo.ts.
 *
 *   npm run audit:longform               # links checked against the routes + MongoDB slugs
 *   npm run audit:longform -- --no-db    # without a database: routes only, DB slugs not checked
 *
 * Exit code 1 when a file fails, so it can gate a deploy.
 */
import { CARD_COUNT, cardFileKey } from '../../src/core/data/tarotCardKeys'
import { TAROT_YES_NO, YES_NO_LABELS } from '../../src/core/data/tarotYesNo'
import type { Language } from '../../src/core/i18n/types'
import { looksGerman } from '../../src/core/utils/looksGerman'
import { resolvePath } from '../../src/routes/registry'
import { connect, flag, loadSlugSets, pathAnswers200, readContentFiles, type SlugSets } from './lib'

// Minimum words per file kind; Turkish needs fewer words for the same content.
const MIN_WORDS: Record<string, number> = { guides: 1000, pages: 380, chinese: 450, cards: 900 }
const TR_FACTOR = 0.7

const words = (md: string) =>
  md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .split(/\s+/)
    .filter((w) => /\p{L}/u.test(w)).length

const CARD_IDS = new Map(Array.from({ length: CARD_COUNT }, (_, id) => [cardFileKey(id), id]))

async function main() {
  let slugs: SlugSets | null = null
  if (!flag('no-db')) {
    const { client, db } = await connect()
    try {
      slugs = await loadSlugSets(db)
    } finally {
      await client.close()
    }
  }
  const exists = (href: string) => (slugs ? pathAnswers200(href, slugs) : resolvePath(href).kind === 'route')

  let failed = 0
  const rows: string[] = []
  for (const kind of ['guides', 'pages', 'cards'] as const) {
    for (const file of readContentFiles(kind)) {
      const { lang, name, rel, fix: parsed } = file
      const problems: string[] = []
      if (!parsed) {
        rows.push(`❌ ${rel}: does not parse (front matter title + body required)`)
        failed++
        continue
      }
      const n = words(parsed.content)
      const sizeKind = kind === 'pages' && name.startsWith('chinese-') ? 'chinese' : kind
      const min = Math.round(MIN_WORDS[sizeKind] * (lang === 'tr' ? TR_FACTOR : 1))
      if (n < min) problems.push(`${n} words (min ${min})`)
      if (/^#\s/m.test(parsed.content)) problems.push('has an h1 ("# ")')
      if (kind === 'pages' && /^##\s/m.test(parsed.content)) problems.push('page explainer uses "## " (use "### ")')
      if (/<[a-z][^>]*>/i.test(parsed.content)) problems.push('contains HTML')
      if (lang !== 'de' && looksGerman(parsed.content)) problems.push('reads as German')
      if (kind === 'cards') {
        const id = CARD_IDS.get(name)
        const labels = YES_NO_LABELS[lang as Language]
        if (id === undefined) problems.push('file name is not a card key (src/core/data/tarotCardKeys.ts)')
        else if (labels && !parsed.content.includes(`**${labels[TAROT_YES_NO[id]]}**`)) problems.push(`yes/no answer "**${labels[TAROT_YES_NO[id]]}**" missing`)
      }
      if (kind === 'guides' || kind === 'cards') {
        if (parsed.title.length > 65) problems.push(`title ${parsed.title.length} chars`)
        const d = parsed.metaDescription.length
        if (d < 110 || d > 160) problems.push(`description ${d} chars`)
      }
      const links = [...parsed.content.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)].map((m) => m[1])
      for (const href of links) {
        if (!href.startsWith(`/${lang}/`)) problems.push(`link to other language/external: ${href}`)
        else if (!href.endsWith('/')) problems.push(`link without trailing slash: ${href}`)
        else if (!exists(decodeURIComponent(href))) problems.push(`broken link: ${href}`)
      }
      if (links.length < 3) problems.push(`only ${links.length} internal links`)
      if (problems.length) failed++
      rows.push(`${problems.length ? '❌' : '✅'} ${rel}: ${n} words, ${links.length} links${problems.length ? ' — ' + problems.join('; ') : ''}`)
    }
  }

  if (!slugs) console.warn('⚠️  --no-db: links to lexicon entries, card articles, guides and blog posts were checked against the routes only')
  console.log(rows.filter((r) => r.startsWith('❌')).join('\n'))
  console.log(`\n${rows.length} files: ✅ ${rows.length - failed}  ❌ ${failed}`)
  process.exit(failed ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
