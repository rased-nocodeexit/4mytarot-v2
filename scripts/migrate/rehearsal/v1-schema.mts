/**
 * Builds the v1 database schema in PGlite (Postgres compiled to WASM, in-process): the
 * Supabase stand-ins (./supabase-stubs.sql) and then every v1 migration in order, unchanged
 * except that the pg_cron / pg_net CREATE EXTENSION lines are skipped (stubbed instead).
 *
 * Used by ./rehearse.mts. V1_MIGRATIONS points at v1's supabase/migrations (default: the
 * sibling checkout ../4mytarot/supabase/migrations).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { PGlite } from '@electric-sql/pglite'

const HERE = resolve(import.meta.dirname)
export const V1_MIGRATIONS = resolve(process.env.V1_MIGRATIONS ?? join(HERE, '../../../../4mytarot/supabase/migrations'))

const SKIP_LINE = /^[ \t]*create extension if not exists (pg_net|pg_cron)\b[^\r\n]*/gim

export async function buildV1Schema(dataDir?: string): Promise<PGlite> {
  const db = new PGlite(dataDir)
  await db.exec(readFileSync(join(HERE, 'supabase-stubs.sql'), 'utf8'))
  const files = readdirSync(V1_MIGRATIONS)
    .filter((f) => f.endsWith('.sql'))
    .sort()
  for (const file of files) {
    const sql = readFileSync(join(V1_MIGRATIONS, file), 'utf8').replace(SKIP_LINE, '-- (rehearsal) skipped: $&')
    try {
      await db.exec(sql)
    } catch (error) {
      throw new Error(`v1 migration ${file} failed: ${(error as Error).message}`)
    }
  }
  console.log(`v1 schema: ${files.length} migrations applied`)
  return db
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, '/')}`) {
  const db = await buildV1Schema()
  const { rows } = await db.query<{ table_name: string }>(`select table_name from information_schema.tables where table_schema = 'public' order by 1`)
  console.log(rows.map((r) => r.table_name).join(', '))
  await db.close()
}
