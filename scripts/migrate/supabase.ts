/**
 * Reads tables from the v1 Supabase REST API.
 *
 * Credentials: SUPABASE_URL + SUPABASE_KEY. The anon key is enough for public content;
 * user, payment and partner tables need the service-role key (cutover day only).
 * Falls back to the v1 checkout's .env (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
 *
 * Every fetched table is also written to .data/v1-export/<table>.json, so a migration
 * can be re-run offline with --offline.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const EXPORT_DIR = resolve('.data/v1-export')
const PAGE = 1000

function readEnvFile(file: string): Record<string, string> {
  if (!existsSync(file)) return {}
  const out: Record<string, string> = {}
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (match) out[match[1]] = match[2].replace(/^["']|["']$/g, '')
  }
  return out
}

function credentials() {
  const v1 = readEnvFile(process.env.V1_ENV_FILE ?? resolve('../4mytarot/.env'))
  const url = process.env.SUPABASE_URL ?? v1.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_KEY ?? v1.VITE_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_KEY (or V1_ENV_FILE)')
  return { url, key }
}

export const offline = process.argv.includes('--offline')

export async function fetchTable<T = Record<string, unknown>>(table: string): Promise<T[]> {
  const file = join(EXPORT_DIR, `${table}.json`)
  if (offline) {
    if (!existsSync(file)) throw new Error(`No offline export for ${table}`)
    return JSON.parse(readFileSync(file, 'utf8')) as T[]
  }
  const { url, key } = credentials()
  const rows: T[] = []
  for (let offset = 0; ; offset += PAGE) {
    const res = await fetch(`${url}/rest/v1/${table}?select=*&order=id&limit=${PAGE}&offset=${offset}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    })
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${await res.text()}`)
    const page = (await res.json()) as T[]
    rows.push(...page)
    if (page.length < PAGE) break
  }
  mkdirSync(EXPORT_DIR, { recursive: true })
  writeFileSync(file, JSON.stringify(rows))
  return rows
}

export const toDate = (value: unknown): Date => (value ? new Date(String(value)) : new Date(0))
export const toDateOrNull = (value: unknown): Date | null => (value ? new Date(String(value)) : null)
export const arr = <T>(value: T[] | null | undefined): T[] => (Array.isArray(value) ? value : [])
