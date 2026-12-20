/**
 * Local demo data: `npm run seed`.
 *
 *   npm run seed                      content import (v1 snapshot) + demo accounts and data
 *   npm run seed -- --skip-content    demo accounts only (keeps the content as it is)
 *   npm run seed -- --reset-demo      remove the demo data, seed nothing
 *   npm run seed -- --force           allow a non-local MONGODB_URI (never do this for production)
 *
 * Idempotent: every run first removes the previous demo data (demo ObjectId marker, the
 * 4mytarot.test domain) and never touches anything else. Accounts and what they contain:
 * scripts/seed/README.md (rewritten on every run).
 */
import { spawnSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { MongoClient } from 'mongodb'
import { ensureIndexes } from '../../src/db/collections'
import { MAIN_ACCOUNTS, REFERRED_ACCOUNTS, allAccountSpecs, seedUsers } from './accounts'
import { seedBlog } from './blog'
import { buildCommerce, insertCommerce } from './commerce'
import type { SeedContext } from './context'
import { DEMO_DOMAIN, DEMO_PASSWORD, Rng, isLocalMongoUri, loadEnvFiles, prng, seedLog } from './lib'
import { referredCreatedAt, seedPartners } from './partners'
import { seedPersonalContent } from './personal'
import { buildReadings, insertReadings } from './readings'
import { resetDemoData } from './reset'
import { seedSystem } from './system'

const args = new Set(process.argv.slice(2))
const FORCE = args.has('--force')
const RESET_ONLY = args.has('--reset-demo')
const SKIP_CONTENT = args.has('--skip-content')

function runContentImport() {
  const script = resolve('scripts/migrate/content.ts')
  const snapshot = resolve('.data/v1-export')
  if (!existsSync(snapshot)) throw new Error(`No v1 content snapshot in ${snapshot}. Run the content migration online once, or use --skip-content.`)
  console.log('\n▸ Public content (scripts/migrate/content.ts --offline)')
  const tsxCli = join(process.cwd(), 'node_modules', 'tsx', 'dist', 'cli.mjs')
  const res = spawnSync(process.execPath, [tsxCli, script, '--offline'], { stdio: 'inherit', env: process.env })
  if (res.status !== 0) throw new Error(`Content import failed (exit ${res.status ?? res.signal})`)
}

interface Row {
  email: string
  role: string
  has: string
  /** No account to log in with (partner applications). */
  noLogin?: boolean
}

function accountRows(ctx: SeedContext): Row[] {
  const rows: Row[] = MAIN_ACCOUNTS.map((spec) => ({ email: spec.email, role: spec.role ?? spec.roles.join(', '), has: (ctx.notes.get(spec.key) ?? []).join('; ') || '—' }))
  rows.push({ email: `bewerbung@${DEMO_DOMAIN}`, role: 'partner application (pending)', noLogin: true, has: 'no account yet (approve it in /admin → Partner); abgelehnt@ is a rejected one' })
  rows.push({
    email: REFERRED_ACCOUNTS.map((s) => s.email.split('@')[0]).join(', ') + ` @${DEMO_DOMAIN}`,
    role: 'user (referred by LUNA20)',
    has: 'trial / monthly / yearly / upgrade / refunded — the partner’s 8 customers',
  })
  const extras = allAccountSpecs().filter((s) => s.key.startsWith('extra'))
  rows.push({ email: `${extras[0].email.split('@')[0]} … ${extras.at(-1)!.email.split('@')[0]} @${DEMO_DOMAIN}`, role: `user × ${extras.length}`, has: 'ordinary users over 6 months, all 6 languages, some subscriptions/purchases' })
  return rows
}

function markdownTable(rows: Row[]): string {
  const esc = (s: string) => s.replace(/\|/g, '\\|')
  return ['| E-mail | Password | Role | What the account has |', '|---|---|---|---|', ...rows.map((r) => `| ${esc(r.email)} | ${r.noLogin ? '—' : `\`${DEMO_PASSWORD}\``} | ${esc(r.role)} | ${esc(r.has)} |`)].join('\n')
}

function printTable(rows: Row[]) {
  const width = 26
  console.log(`\nDemo accounts — password for all: ${DEMO_PASSWORD}\n`)
  for (const r of rows) {
    const head = r.email.length > width ? `  ${r.email}\n  ${' '.repeat(width)}  ${r.role}` : `  ${r.email.padEnd(width)}  ${r.role}`
    console.log(`${head}\n  ${' '.repeat(width)}  ↳ ${r.has}`)
  }
}

function writeReadme(rows: Row[]) {
  const body = `# Local demo data (\`npm run seed\`)

Fills the **local** MongoDB with realistic demo data so every page and every role's
dashboard has real content. Local development only — the script refuses to run unless
\`MONGODB_URI\` points at localhost / 127.0.0.1 (override: \`--force\`, never for production).

\`\`\`bash
npm run seed                      # v1 content snapshot + demo accounts and their data
npm run seed -- --skip-content    # demo data only, keep the content collections as they are
npm run seed -- --reset-demo      # remove the demo data, seed nothing
npm run seed:verify               # counts + password check + entitlements of every demo account
npm run seed:store                # + store.<lang>@4mytarot.test: one premium account per language for the store screenshots
\`\`\`

Environment: \`.env.local\` (\`MONGODB_URI\`, \`MONGODB_DB\`). The content step runs
\`scripts/migrate/content.ts --offline\` and needs the snapshot in \`.data/v1-export\`.

## Accounts

All accounts use the reserved \`@${DEMO_DOMAIN}\` domain and the same local password.
The admin has **no 2FA** enrolled (2FA is optional; it can be enrolled in the admin's security settings).

Log in at \`/de/anmelden/\` (member area \`/de/mein-bereich/\`), \`/admin/login/\` (admin) —
the partner portal is \`/de/partner/dashboard/\` after a normal login.

${markdownTable(rows)}

The blocked account cannot log in (403 \`blocked\`), the unverified one gets 403
\`email_not_verified\` — both on purpose.

## What else is seeded

- **Commerce:** subscriptions (trialing, active monthly/yearly, past_due, canceled, manual grant),
  purchases (invoices, trial fees, premium-reading credits used/unused, a refund), coupons
  \`WILLKOMMEN10\`, \`SOMMER25\` (expired), \`WINTER5\` (amount), partner coupon \`LUNA20\` and their
  redemptions. Entitlements follow \`src/server/entitlements.ts\`.
- **Affiliate:** partner Luna Fischer (approved), 8 referrals, commissions in every status,
  one paid and one open commission statement (credit notes \`KG-<year>-…\`, counter \`creditNote\`
  raised accordingly), a pending and a rejected application.
- **Readings:** saved readings (all layouts, translated topic labels as the tool saves them),
  ~400 reading sessions over six months (dashboard charts), astro chart analyses,
  compatibility analyses computed with the real compatibility tables.
- **Personal AI content:** produced by the app's own generators (\`src/features/personal/generators\`)
  with a stand-in for the AI call, so every document has the exact v1 row shape: daily/weekly
  horoscopes, life-area horoscopes, morning impulses, tarot-astro fusion, weekly energy,
  weekly-impulse and monthly-message archives, monthly outlook, annual reading, personal summary.
- **Blog:** 3 published posts (de + en, partly es/fr/it/tr) and one draft. The public blog
  pages are cached (\`'use cache'\`): restart the dev server or rebuild to see them.
- **System:** e-mail log (every type; sent / failed / skipped), admin audit trail, cron job runs.

## How demo data is recognised

Demo documents have deterministic ObjectIds with the marker \`5eedc0ffee\` in bytes 5–9
(the timestamp part is the document's real creation time). \`--reset-demo\` and every run
delete exactly those, plus anything belonging to a \`@${DEMO_DOMAIN}\` account (e.g. readings
saved while clicking through the demo). Everything is relative to the moment of the run
(today's horoscope, this month's statement), so re-run the seed when the data looks stale.

_This file is rewritten by \`npm run seed\`._
`
  writeFileSync(resolve('scripts/seed/README.md'), body)
}

async function main() {
  loadEnvFiles()
  const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017'
  const dbName = process.env.MONGODB_DB ?? '4mytarot'
  if (!isLocalMongoUri(uri) && !FORCE) {
    throw new Error(`Refusing to seed: MONGODB_URI does not point at localhost/127.0.0.1 (${uri.replace(/\/\/[^@]*@/, '//***@')}). Pass --force only for a disposable non-local database.`)
  }
  if (process.env.SITE_ENV === 'production' && !FORCE) throw new Error('Refusing to seed: SITE_ENV=production')

  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect()
  try {
    const db = client.db(dbName)
    console.log(`Seeding ${db.databaseName} on ${uri.replace(/\/\/[^@]*@/, '//***@')}`)
    await ensureIndexes(db)
    if (!RESET_ONLY && !SKIP_CONTENT) runContentImport()

    const removed = await resetDemoData(db)
    const removedTotal = Object.values(removed).reduce((a, b) => a + b, 0)
    console.log(`\n▸ Removed previous demo data: ${removedTotal ? Object.entries(removed).map(([k, v]) => `${k} ${v}`).join(', ') : 'none'}`)
    if (RESET_ONLY) return

    const ctx: SeedContext = { db, now: new Date(), rng: new Rng(prng(20261130)), users: new Map(), notes: new Map() }
    console.log('\n▸ Demo data')
    await seedUsers(ctx, referredCreatedAt(ctx.now))
    buildCommerce(ctx)
    await seedPartners(ctx)
    await insertCommerce(ctx)
    buildReadings(ctx)
    await insertReadings(ctx)
    await seedPersonalContent(ctx)
    await seedBlog(ctx)
    await seedSystem(ctx)

    const width = Math.max(...Object.keys(seedLog.inserted).map((k) => k.length))
    for (const [name, n] of Object.entries(seedLog.inserted)) console.log(`  ${name.padEnd(width)}  ${n}`)
    const rows = accountRows(ctx)
    printTable(rows)
    writeReadme(rows)
    console.log('\nWrote scripts/seed/README.md. Check with: npm run seed:verify')
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  // A refusal is an answer, not a crash: no stack trace for it.
  console.error(error instanceof Error && error.message.startsWith('Refusing') ? error.message : error)
  process.exit(1)
})
