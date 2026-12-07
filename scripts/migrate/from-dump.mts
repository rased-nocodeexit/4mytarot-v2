/**
 * Account migration from a v1 database dump — no access to the v1 database needed:
 *
 *   MONGODB_URI=… MONGODB_DB=… npm run migrate:from-dump -- --dump=v1-data.sql [--storage-dir=./v1-storage] [--dry-run]
 *
 * 1. loads the dump into an in-process Postgres (PGlite) with the v1 schema (./v1-dump.mts),
 * 2. serves it locally over the Postgres protocol and runs the real ./accounts.ts against it,
 * 3. runs ./verify.ts (counts, money sums, 50 random rows per table, references, v2 schemas).
 * With --storage-dir the storage files (media, e-mail assets, credit notes) are copied from a
 * copy of v1's storage folder. How to make the dump: docs/OPERATIONS.md ("Account migration").
 * Exit code 1 if loading, migrating or verifying fails.
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { resolve } from 'node:path'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'
import { verify } from './verify'
import { loadDump, v1Database } from './v1-dump.mjs'

const ROOT = resolve(import.meta.dirname, '../..')
const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const DRY = process.argv.includes('--dry-run')
const dump = arg('dump')
const storageDir = arg('storage-dir')
if (!dump || !existsSync(dump)) {
  console.error('usage: npm run migrate:from-dump -- --dump=v1-data.sql [--storage-dir=DIR] [--dry-run]')
  process.exit(2)
}
if (storageDir && !existsSync(storageDir)) {
  console.error(`--storage-dir ${storageDir} does not exist`)
  process.exit(2)
}

/** A free local port for the in-process Postgres. */
const freePort = () =>
  new Promise<number>((done) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const port = (s.address() as { port: number }).port
      s.close(() => done(port))
    })
  })

const started = Date.now()
const db = await v1Database()
console.log(`loading ${dump} …`)
const report = await loadDump(db, resolve(dump))
for (const [table, n] of Object.entries(report.tables).sort()) console.log(`  ${table.padEnd(40)} ${n}`)
if (report.skipped.length) console.log(`  skipped (not migrated): ${report.skipped.join(', ')}`)
if (report.addedColumns.length) console.log(`  columns only in the dump (kept as text): ${report.addedColumns.join(', ')}`)
for (const w of report.warnings) console.log(`  warning: ${w}`)
if (!report.tables['auth.users']) {
  console.error('\nThe dump has no auth.users rows — was it made with -t auth.users? See docs/OPERATIONS.md.')
  process.exit(1)
}

const port = await freePort()
const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1' })
await server.start()
const pgUrl = `postgres://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable`
let failed = false
try {
  console.log(`\n=== accounts.ts${DRY ? ' --dry-run' : ''} ===`)
  // Async on purpose: the in-process Postgres must keep answering while the child runs.
  const status = await new Promise<number | null>((done) => {
    // Runs in the current directory (local file storage without S3 lands in ./.data/storage).
    spawn(process.execPath, ['--conditions=react-server', '--import', import.meta.resolve('tsx'), resolve(ROOT, 'scripts/migrate/accounts.ts'), ...(DRY ? ['--dry-run'] : [])], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        TSX_TSCONFIG_PATH: process.env.TSX_TSCONFIG_PATH ?? resolve(ROOT, 'tsconfig.json'),
        SUPABASE_DB_URL: pgUrl,
        V1_STORAGE_DIR: storageDir ? resolve(storageDir) : '',
        SUPABASE_URL: '',
        SUPABASE_SERVICE_ROLE_KEY: '',
      },
      stdio: 'inherit',
    }).on('exit', done)
  })
  if (status !== 0) throw new Error(`accounts.ts exited with ${status}`)

  if (!DRY) {
    console.log('\n=== verify.ts ===')
    const result = await verify(pgUrl, process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017', process.env.MONGODB_DB ?? '4mytarot')
    for (const [k, v] of Object.entries(result.summary)) console.log(`${k.padEnd(42)} v1 ${String(v.v1).padStart(7)}  v2 ${String(v.v2).padStart(7)}`)
    if (result.ok) console.log('\nverify: counts, money sums, samples and schemas match')
    else {
      failed = true
      console.log(`\n${result.problems.length} difference(s):`)
      for (const p of result.problems) console.log(`  - ${p}`)
    }
  }
} catch (error) {
  failed = true
  console.error(error)
} finally {
  await server.stop()
  await db.close()
}
console.log(`\n${failed ? 'MIGRATION FAILED' : DRY ? 'DRY RUN OK' : 'MIGRATION OK'} (${Math.round((Date.now() - started) / 1000)} s)`)
process.exit(failed ? 1 : 0)
