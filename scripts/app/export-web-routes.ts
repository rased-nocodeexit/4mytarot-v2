/**
 * Writes mobile/src/lib/webRoutes.json: the website pages that open in the app (universal links,
 * Android App Links) with their path in every language, from src/features/app/universalLinks.ts.
 * The app maps incoming URLs with it and app.config.ts builds the Android intent filters from
 * it. Run after changing APP_LINK_ROUTES or a slug in src/routes/paths.ts (a test fails until then):
 *
 *   npm run app:web-routes
 */
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { webRoutesJson } from '../../src/features/app/universalLinks'

const file = resolve('mobile/src/lib/webRoutes.json')
writeFileSync(file, webRoutesJson())
console.log(`web routes → ${file}`)
