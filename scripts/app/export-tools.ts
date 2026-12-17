/**
 * Writes the app's offline tool data: mobile/assets/content/tools-<lang>.json for all six
 * languages, the same JSON GET /api/app/v1/tools/<lang> serves (src/features/app/tools.ts).
 * Run after changing the yes/no, love, birth-card or year-card texts, and commit the files:
 *
 *   npm run app:tools
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { buildAppTools } from '../../src/features/app/tools'
import { LOCALES } from '../../src/routes/locales'

async function main() {
  const dir = resolve('mobile/assets/content')
  mkdirSync(dir, { recursive: true })
  for (const lang of LOCALES) {
    const tools = await buildAppTools(lang)
    const file = join(dir, `tools-${lang}.json`)
    writeFileSync(file, `${JSON.stringify(tools, null, 2)}\n`)
    console.log(`${lang}: ${tools.yesNo.cards.length} yes/no, ${tools.love.cards.length} love, ${tools.birthCard.cards.length} birth, ${tools.yearCard.cards.length} year cards, version ${tools.version} → ${file}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
