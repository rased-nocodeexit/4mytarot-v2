/**
 * Writes the app's offline content snapshot: mobile/assets/content/<lang>.json for all six
 * languages, the same JSON GET /api/app/v1/content/<lang> serves (src/features/app/content.ts).
 * Run after changing card texts, spreads or their translations, and commit the files:
 *
 *   npm run app:content
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { buildAppContent } from '../../src/features/app/content'
import { LOCALES } from '../../src/routes/locales'

async function main() {
  const dir = resolve('mobile/assets/content')
  mkdirSync(dir, { recursive: true })
  for (const lang of LOCALES) {
    const content = await buildAppContent(lang)
    const file = join(dir, `${lang}.json`)
    writeFileSync(file, `${JSON.stringify(content, null, 2)}\n`)
    console.log(`${lang}: ${content.cards.length} cards, ${content.spreads.length} spreads, version ${content.version} → ${file}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
