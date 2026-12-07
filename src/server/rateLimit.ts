import 'server-only'
import { createHash } from 'node:crypto'
import { headers } from 'next/headers'
import { getDb } from '@/db/client'
import { pickClientIp } from './clientIp'

/**
 * Fixed-window rate limits stored in MongoDB (works across instances; a TTL index
 * removes old windows). Keys never contain a raw IP: it is hashed with a server secret.
 */
interface Window {
  _id: string
  count: number
  expiresAt: Date
}

/**
 * The caller's IP as the reverse proxy in front reports it, or null. Callers hash it; it is
 * never stored. Which header is read: src/server/clientIp.ts (docs/OPERATIONS.md).
 */
export async function clientIp(): Promise<string | null> {
  const h = await headers()
  return pickClientIp((name) => h.get(name))
}

export async function clientIpHash(): Promise<string> {
  const ip = (await clientIp()) ?? 'unknown'
  return createHash('sha256')
    .update(`${process.env.RATE_LIMIT_SALT ?? '4mytarot'}:${ip}`)
    .digest('hex')
    .slice(0, 32)
}

/** Counts one hit; returns false when `limit` hits in `windowSeconds` are exceeded. */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const now = Date.now()
  const windowStart = Math.floor(now / (windowSeconds * 1000))
  const id = `${key}:${windowStart}`
  const col = (await getDb()).collection<Window>('rateLimits')
  const res = await col.findOneAndUpdate(
    { _id: id },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((windowStart + 1) * windowSeconds * 1000) } },
    { upsert: true, returnDocument: 'after' },
  )
  return (res?.count ?? 1) <= limit
}

/** Hits counted so far in the current window of `key`, without counting one. */
export async function rateCount(key: string, windowSeconds: number): Promise<number> {
  const windowStart = Math.floor(Date.now() / (windowSeconds * 1000))
  const doc = await (await getDb()).collection<Window>('rateLimits').findOne({ _id: `${key}:${windowStart}` })
  return doc?.count ?? 0
}
