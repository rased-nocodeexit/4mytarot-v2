/**
 * Loads a pg_dump of the v1 Supabase database into PGlite (Postgres in WASM, in-process), so
 * the account migration can run from a file — nobody has to hand out the database URL.
 *
 * Expected dump (plain format, data only; run on the v1 server, see docs/OPERATIONS.md):
 *   pg_dump --data-only --no-owner --no-privileges -t 'public.*' -t auth.users -t storage.objects -t storage.buckets <db> > v1-data.sql
 *
 * The target schema is v1's own (./v1/schema.sql, a snapshot of all v1 migrations + Supabase
 * stand-ins, written by `npm run migrate:schema-snapshot`). Loading is tolerant of drift:
 * tables the migration does not read are skipped, columns the dump has but the snapshot lacks
 * are added as text, triggers and foreign keys are off while loading (session_replication_role
 * = replica, like pg_restore --disable-triggers), psql meta-commands (\restrict …) are ignored.
 * COPY blocks are loaded through PGlite's /dev/blob; INSERT statements (--inserts dumps) run as
 * they are.
 */
import { createReadStream, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline'
import { PGlite } from '@electric-sql/pglite'

const HERE = resolve(import.meta.dirname)
export const SCHEMA_SNAPSHOT = join(HERE, 'v1', 'schema.sql')

/** Schemas whose tables we load; everything else in a full dump is skipped. */
const LOAD_SCHEMAS = new Set(['public', 'auth', 'storage'])
const LOAD_EXTRA = new Set(['auth.users', 'storage.objects', 'storage.buckets'])

export interface LoadReport {
  tables: Record<string, number>
  skipped: string[]
  addedColumns: string[]
  warnings: string[]
}

/** A fresh PGlite with the v1 schema snapshot. */
export async function v1Database(): Promise<PGlite> {
  const db = new PGlite()
  await db.exec(readFileSync(SCHEMA_SNAPSHOT, 'utf8'))
  return db
}

const unquote = (ident: string) => (ident.startsWith('"') ? ident.slice(1, -1).replace(/""/g, '"') : ident)
const splitIdents = (list: string) => list.split(',').map((c) => unquote(c.trim()))

function qualified(name: string): { schema: string; table: string; key: string } {
  const parts = name.match(/("([^"]|"")+"|[^.]+)/g) ?? [name]
  const [schema, table] = parts.length > 1 ? [unquote(parts[0]), unquote(parts[1])] : ['public', unquote(parts[0])]
  return { schema, table, key: `${schema}.${table}` }
}

export async function loadDump(db: PGlite, file: string): Promise<LoadReport> {
  const report: LoadReport = { tables: {}, skipped: [], addedColumns: [], warnings: [] }
  const { rows: known } = await db.query<{ key: string }>(
    `select table_schema || '.' || table_name as key from information_schema.tables where table_schema in ('public','auth','storage') and table_type = 'BASE TABLE'`,
  )
  const tables = new Set(known.map((r) => r.key))
  const wanted = (key: string) => tables.has(key) && (key.startsWith('public.') || LOAD_EXTRA.has(key))

  const columnsOf = async (schema: string, table: string) =>
    new Set(
      (await db.query<{ c: string }>(`select column_name c from information_schema.columns where table_schema = $1 and table_name = $2`, [schema, table])).rows.map(
        (r) => r.c,
      ),
    )
  const ensureColumns = async (schema: string, table: string, cols: string[]) => {
    const have = await columnsOf(schema, table)
    for (const c of cols) {
      if (have.has(c)) continue
      await db.exec(`alter table "${schema}"."${table}" add column "${c.replace(/"/g, '""')}" text`)
      report.addedColumns.push(`${schema}.${table}.${c}`)
    }
  }

  await db.exec(`set session_replication_role = replica`)
  const lines = createInterface({ input: createReadStream(file, { encoding: 'utf8' }), crlfDelay: Infinity })
  let copy: { key: string; header: string; data: string[]; load: boolean } | null = null
  let statement: string[] = []

  const runStatement = async (sql: string) => {
    const head = sql.trimStart().slice(0, 200)
    const insert = /^insert into\s+([^\s(]+)\s*\(([^)]*)\)/i.exec(head)
    if (insert) {
      const { schema, table, key } = qualified(insert[1])
      if (!wanted(key)) {
        if (!report.skipped.includes(key)) report.skipped.push(key)
        return
      }
      await ensureColumns(schema, table, splitIdents(insert[2]))
      await db.exec(sql)
      report.tables[key] = (report.tables[key] ?? 0) + 1
      return
    }
    if (/^insert into/i.test(head)) {
      // --inserts without a column list: positional, so the table must match v1's column order.
      const key = qualified(/^insert into\s+([^\s(]+)/i.exec(head)?.[1] ?? '').key
      if (!wanted(key)) return void (report.skipped.includes(key) || report.skipped.push(key))
      await db.exec(sql)
      report.tables[key] = (report.tables[key] ?? 0) + 1
      return
    }
    try {
      await db.exec(sql)
    } catch (error) {
      // SET / setval / set_config for objects that are not part of the migration: harmless.
      if (/^(set |select pg_catalog\.(setval|set_config)|alter table .* (disable|enable) trigger|comment on)/i.test(head)) {
        report.warnings.push(`ignored: ${head.split('\n')[0].slice(0, 120)} (${(error as Error).message})`)
      } else throw new Error(`dump statement failed: ${head.split('\n')[0].slice(0, 160)}: ${(error as Error).message}`)
    }
  }

  for await (const line of lines) {
    if (copy) {
      if (line === '\\.') {
        if (copy.load && copy.data.length) {
          await db.query(copy.header.replace(/from stdin;\s*$/i, `FROM '/dev/blob';`), [], { blob: new Blob([copy.data.join('\n') + '\n']) })
          report.tables[copy.key] = (report.tables[copy.key] ?? 0) + copy.data.length
        }
        copy = null
      } else if (copy.load) copy.data.push(line)
      continue
    }
    if (statement.length === 0) {
      if (line.startsWith('\\') || line.startsWith('--') || line.trim() === '') continue // psql meta-commands, comments
      const header = /^COPY\s+(\S+)\s*\(([^)]*)\)\s+FROM stdin;\s*$/i.exec(line)
      if (header) {
        const { schema, table, key } = qualified(header[1])
        const load = wanted(key)
        if (load) await ensureColumns(schema, table, splitIdents(header[2]))
        else if (!report.skipped.includes(key) && (LOAD_SCHEMAS.has(schema) || true)) report.skipped.push(key)
        copy = { key, header: line, data: [], load }
        continue
      }
    }
    statement.push(line)
    // A statement ends at a line ending in ';' — reliable for pg_dump output (each statement
    // starts on its own line; multi-line string values never end a line with ';' + newline
    // in INSERT dumps, which pg_dump writes one row per line).
    if (line.trimEnd().endsWith(';')) {
      const sql = statement.join('\n')
      statement = []
      await runStatement(sql)
    }
  }
  if (statement.length) report.warnings.push(`unterminated statement at end of dump: ${statement[0].slice(0, 120)}`)
  await db.exec(`set session_replication_role = origin`)
  return report
}
