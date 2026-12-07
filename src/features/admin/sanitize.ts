/** Pure helpers shared by admin server code (unit-tested). */
import { ObjectId } from 'mongodb'

const SECRET_KEY = /pass(word)?|secret|token|otp|iban|apikey|recovery/i

/** Input summary for the audit log: secrets masked, long strings cut, depth-limited. */
export function sanitizeDetails(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined) return value ?? null
  if (typeof value === 'string') return value.length > 200 ? `${value.slice(0, 200)}… (${value.length})` : value
  if (typeof value === 'number' || typeof value === 'boolean') return value
  if (value instanceof Date) return value
  if (value instanceof ObjectId) return value.toHexString()
  if (depth > 3) return '[…]'
  if (Array.isArray(value)) {
    const items = value.slice(0, 20).map((v) => sanitizeDetails(v, depth + 1))
    return value.length > 20 ? [...items, `… +${value.length - 20}`] : items
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SECRET_KEY.test(k) ? '[redacted]' : sanitizeDetails(v, depth + 1)
    }
    return out
  }
  return String(value)
}


/** ObjectId → string, recursively (Dates stay Dates: RSC serialises them). */
export type Serialized<T> = T extends ObjectId
  ? string
  : T extends Date
    ? Date
    : T extends (infer U)[]
      ? Serialized<U>[]
      : T extends object
        ? { [K in keyof T as K extends '_id' ? 'id' : K]: Serialized<T[K]> }
        : T

/** Makes a Mongo document safe to pass to a client component (`_id` → `id`). */
export function serialize<T>(value: T): Serialized<T> {
  return walk(value) as Serialized<T>
}

function walk(value: unknown): unknown {
  if (value instanceof ObjectId) return value.toHexString()
  if (value instanceof Date || value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(walk)
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k === '_id' ? 'id' : k] = walk(v)
  return out
}
