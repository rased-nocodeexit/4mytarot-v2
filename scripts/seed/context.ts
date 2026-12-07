import type { Db } from 'mongodb'
import type { User } from '../../src/db/schemas/users'
import type { Rng } from './lib'

/** Everything the seed modules share during one run. */
export interface SeedContext {
  db: Db
  /** The moment of the run; every demo date is relative to it, so the data always looks current. */
  now: Date
  rng: Rng
  /** Seeded users by account key (admin, premium, partner, ref1 …, extra01 …). */
  users: Map<string, User>
  /** Facts collected for the account table / README. */
  notes: Map<string, string[]>
}

export function user(ctx: SeedContext, key: string): User {
  const u = ctx.users.get(key)
  if (!u) throw new Error(`[seed] unknown account ${key}`)
  return u
}

export function note(ctx: SeedContext, key: string, text: string) {
  const list = ctx.notes.get(key) ?? []
  list.push(text)
  ctx.notes.set(key, list)
}
