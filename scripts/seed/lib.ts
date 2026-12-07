/**
 * Shared helpers of the demo seed: deterministic demo ObjectIds, a seeded PRNG, date
 * arithmetic relative to "now", schema-validated inserts and .env.local loading.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ObjectId, type Db, type Document } from 'mongodb'
import type { z } from 'zod'

/** Reserved test domain of every demo account (RFC 2606: .test never resolves). */
export const DEMO_DOMAIN = '4mytarot.test'
export const DEMO_EMAIL_RE = /@4mytarot\.test$/i
/** One shared local password for every demo account (local data only). */
export const DEMO_PASSWORD = 'Demo-Passwort-2026!'

/**
 * Demo documents carry this marker in the 5 "random" bytes of their ObjectId
 * (4-byte timestamp | 5-byte marker | 3-byte key hash). The timestamp stays realistic
 * (= createdAt), no extra field is needed, and `--reset-demo` can find every demo
 * document without touching anything else. A real ObjectId hits it with p = 2^-40.
 */
export const DEMO_MARKER = '5eedc0ffee'
export const DEMO_ID_REGEX = `^[0-9a-f]{8}${DEMO_MARKER}`

/** Deterministic demo ObjectId for `key` (unique per collection), timestamped at `at`. */
export function demoId(key: string, at: Date): ObjectId {
  const ts = Math.max(0, Math.floor(at.getTime() / 1000)).toString(16).padStart(8, '0').slice(-8)
  const hash = createHash('sha1').update(key).digest('hex').slice(0, 6)
  return new ObjectId(`${ts}${DEMO_MARKER}${hash}`)
}

export const isDemoId = (id: unknown): boolean => id instanceof ObjectId && id.toHexString().slice(8, 18) === DEMO_MARKER

/** Mongo filter matching documents whose ObjectId _id carries the demo marker. */
export const demoIdFilter = (): Document => ({
  $expr: { $and: [{ $eq: [{ $type: '$_id' }, 'objectId'] }, { $regexMatch: { input: { $toString: '$_id' }, regex: DEMO_ID_REGEX } }] },
})

// ---- Random -------------------------------------------------------------------------

/** mulberry32: small, fast, deterministic PRNG. */
export function prng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Rng {
  constructor(public next: () => number) {}
  int(min: number, max: number) {
    return min + Math.floor(this.next() * (max - min + 1))
  }
  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.next() * list.length)]
  }
  chance(p: number) {
    return this.next() < p
  }
  /** `count` distinct items. */
  sample<T>(list: readonly T[], count: number): T[] {
    const copy = [...list]
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy.slice(0, count)
  }
  hex(len: number) {
    let s = ''
    while (s.length < len) s += Math.floor(this.next() * 16).toString(16)
    return s
  }
  alnum(len: number) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let s = ''
    while (s.length < len) s += chars[Math.floor(this.next() * chars.length)]
    return s
  }
}

// ---- Dates --------------------------------------------------------------------------

export const DAY = 86_400_000
export const HOUR = 3_600_000

/** `days` days (and optional hours/minutes) before `now`. */
export const ago = (now: Date, days: number, hours = 0, minutes = 0) => new Date(now.getTime() - days * DAY - hours * HOUR - minutes * 60_000)
export const later = (now: Date, days: number, hours = 0) => new Date(now.getTime() + days * DAY + hours * HOUR)
/** A UTC calendar day at a fixed time. */
export const utc = (y: number, m: number, d: number, h = 9, min = 0) => new Date(Date.UTC(y, m - 1, d, h, min))
export const addMonths = (date: Date, months: number) => {
  const d = new Date(date.getTime())
  d.setUTCMonth(d.getUTCMonth() + months)
  return d
}

// ---- Validated writes ---------------------------------------------------------------

export interface SeedLog {
  inserted: Record<string, number>
}

export const seedLog: SeedLog = { inserted: {} }

/**
 * Parses every document with its Zod schema (a mismatch throws with the collection, the
 * document key and the issues) and inserts them. Zod output is inserted, so transforms
 * such as email lower-casing apply exactly as in the app.
 */
export async function insertValidated<S extends z.ZodType>(db: Db, collection: string, schema: S | null, docs: Document[]): Promise<Document[]> {
  if (docs.length === 0) return []
  const parsed = docs.map((doc, i) => {
    if (!schema) return doc
    const res = schema.safeParse(doc)
    if (!res.success) {
      const id = doc._id instanceof ObjectId ? doc._id.toHexString() : String(doc._id ?? i)
      throw new Error(`[seed] ${collection} document ${id} does not match its schema:\n${JSON.stringify(res.error.issues, null, 2)}`)
    }
    return res.data as Document
  })
  await db.collection(collection).insertMany(parsed, { ordered: true })
  seedLog.inserted[collection] = (seedLog.inserted[collection] ?? 0) + parsed.length
  return parsed
}

// ---- Environment --------------------------------------------------------------------

/** Loads .env.local (then .env) without overriding variables that are already set. */
export function loadEnvFiles(files = ['.env.local', '.env']) {
  for (const name of files) {
    const file = resolve(name)
    if (!existsSync(file)) continue
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
      if (!match || line.trimStart().startsWith('#')) continue
      const value = match[2].replace(/^(['"])(.*)\1$/, '$2')
      if (process.env[match[1]] === undefined) process.env[match[1]] = value
    }
  }
}

/** True when the URI only names local hosts (mongodb://localhost, 127.0.0.1, ::1). */
export function isLocalMongoUri(uri: string): boolean {
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/(?:[^@/]*@)?([^/?]+)/i)
  if (!match || uri.toLowerCase().startsWith('mongodb+srv:')) return false
  return match[1].split(',').every((hostPort) => {
    const host = hostPort.replace(/^\[(.*)\](:\d+)?$/, '$1').replace(/:\d+$/, '').toLowerCase()
    return host === 'localhost' || host === '127.0.0.1' || host === '::1'
  })
}
