/**
 * Migration rehearsal without the production database: the real v1 schema (all of v1's
 * migrations, ./v1-schema.mts) in PGlite, invented data (./seed-v1.mts), served over the
 * Postgres wire protocol, migrated by the real scripts/migrate/accounts.ts into a throwaway
 * MongoDB (mongodb-memory-server) — twice, to prove it is idempotent — then checked by
 * scripts/migrate/verify.ts and by logging in with a migrated bcrypt hash. Then the same data
 * goes the way the owner will run it: a pg_dump file + a copy of the storage folder through
 * scripts/migrate/from-dump.mts (into a second database).
 *
 *   npm run migrate:rehearse            (npx tsx --conditions=react-server scripts/migrate/rehearsal/rehearse.mts)
 *
 * Touches nothing outside the process: no production data, no local dev database.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pgDump } from '@electric-sql/pglite-tools/pg_dump'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'
import { MongoClient } from 'mongodb'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { verifyPassword, type PasswordAlgo } from '../../../src/server/auth/password'
import { verify } from '../verify'
import { REHEARSAL_PASSWORD, seedV1 } from './seed-v1.mjs'
import { buildV1Schema } from './v1-schema.mjs'

const ROOT = resolve(import.meta.dirname, '../../..')
const PG_PORT = Number(process.env.REHEARSAL_PG_PORT ?? 54329)
const DB_NAME = 'rehearsal'

const pgDb = await buildV1Schema()
const seeded = await seedV1(pgDb, { users: Number(process.env.REHEARSAL_USERS ?? 60) })

// The dump the owner makes on the v1 server (docs/OPERATIONS.md), made here with PGlite's pg_dump,
// and a storage folder in both layouts (self-hosted file backend with versions, plain export).
const TMP = mkdtempSync(join(tmpdir(), '4m-rehearsal-'))
const DUMP_ARGS = ['--data-only', '--no-owner', '--no-privileges', '-t', 'public.*', '-t', 'auth.users', '-t', 'storage.objects', '-t', 'storage.buckets']
writeFileSync(join(TMP, 'v1-data.sql'), await (await pgDump({ pg: pgDb, args: DUMP_ARGS })).text())
for (const [i, f] of seeded.files.entries()) {
  const path = i === 0 ? join(TMP, 'storage', 'stub', 'stub', f.bucket, ...f.name.split('/'), 'version-1') : join(TMP, 'storage', f.bucket, ...f.name.split('/'))
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, 'FILE')
}
const pgServer = new PGLiteSocketServer({ db: pgDb, port: PG_PORT, host: '127.0.0.1' })
await pgServer.start()
const mongoServer = await MongoMemoryServer.create()
const env = {
  ...process.env,
  SUPABASE_DB_URL: `postgres://postgres:postgres@127.0.0.1:${PG_PORT}/postgres?sslmode=disable`,
  MONGODB_URI: mongoServer.getUri(),
  MONGODB_DB: DB_NAME,
  // Storage is not rehearsed here (needs the Supabase storage API).
  SUPABASE_URL: '',
  SUPABASE_SERVICE_ROLE_KEY: '',
}

let failed = false
try {
  const counts: Record<string, number>[] = []
  for (const run of [1, 2]) {
    console.log(`\n=== accounts.ts, run ${run} ===`)
    // Async on purpose: the PGlite server runs in this process and must keep answering.
    const status = await new Promise<number | null>((done) => {
      spawn(process.execPath, ['--conditions=react-server', '--import', 'tsx', 'scripts/migrate/accounts.ts'], { cwd: ROOT, env, stdio: 'inherit' }).on('exit', done)
    })
    if (status !== 0) throw new Error(`accounts.ts run ${run} exited with ${status}`)
    const client = await new MongoClient(env.MONGODB_URI).connect()
    const db = client.db(DB_NAME)
    const snapshot: Record<string, number> = {}
    for (const c of await db.listCollections().toArray()) snapshot[c.name] = await db.collection(c.name).countDocuments()
    counts.push(snapshot)
    await client.close()
  }
  const [first, second] = counts
  const changed = Object.keys({ ...first, ...second }).filter((k) => first[k] !== second[k])
  if (changed.length) {
    failed = true
    console.log(`\nNOT idempotent: ${changed.map((k) => `${k} ${first[k]} → ${second[k]}`).join(', ')}`)
  } else console.log('\nIdempotent: the second run changed no document count')

  console.log('\n=== verify.ts ===')
  const result = await verify(env.SUPABASE_DB_URL, env.MONGODB_URI, DB_NAME)
  for (const [k, v] of Object.entries(result.summary)) console.log(`${k.padEnd(42)} v1 ${String(v.v1).padStart(5)}  v2 ${String(v.v2).padStart(5)}`)
  if (!result.ok) {
    failed = true
    console.log(`\n${result.problems.length} difference(s):`)
    for (const p of result.problems.slice(0, 80)) console.log(`  - ${p}`)
  } else console.log('\nverify: counts, money sums, samples and schemas match')

  console.log('\n=== login with migrated hashes ===')
  const client = await new MongoClient(env.MONGODB_URI).connect()
  const users = await client.db(DB_NAME).collection('users').find({}).limit(8).toArray()
  for (const u of users) {
    if (!u.passwordHash) {
      console.log(`  ${u.email}: no password (v1 account without one) → must use reset / OAuth`)
      continue
    }
    const ok = await verifyPassword(REHEARSAL_PASSWORD, u.passwordHash, u.passwordAlgo as PasswordAlgo)
    const wrong = await verifyPassword('wrong-password', u.passwordHash, u.passwordAlgo as PasswordAlgo)
    console.log(`  ${u.email}: ${ok && !wrong ? 'logs in' : 'FAILED'}`)
    if (!ok || wrong) failed = true
  }
  await client.close()

  console.log('\n=== from a dump: npm run migrate:from-dump (pg_dump file + storage folder) ===')
  const dumpStatus = await new Promise<number | null>((done) => {
    spawn(process.execPath, ['--conditions=react-server', '--import', import.meta.resolve('tsx'), resolve(ROOT, 'scripts/migrate/from-dump.mts'), `--dump=${join(TMP, 'v1-data.sql')}`, `--storage-dir=${join(TMP, 'storage')}`], {
      cwd: TMP,
      env: { ...env, MONGODB_DB: 'rehearsal_dump', TSX_TSCONFIG_PATH: resolve(ROOT, 'tsconfig.json') },
      stdio: 'inherit',
    }).on('exit', done)
  })
  const copiedFiles = seeded.files.filter((f) => existsSync(join(TMP, '.data', 'storage', f.bucket, ...f.name.split('/'))))
  console.log(`storage files in v2: ${copiedFiles.length} of ${seeded.files.length}`)
  if (dumpStatus !== 0 || copiedFiles.length !== seeded.files.length) failed = true
} catch (error) {
  failed = true
  console.error(error)
} finally {
  await pgServer.stop()
  await pgDb.close()
  await mongoServer.stop()
  rmSync(TMP, { recursive: true, force: true })
}
console.log(failed ? '\nREHEARSAL FAILED' : '\nREHEARSAL PASSED')
process.exit(failed ? 1 : 0)
