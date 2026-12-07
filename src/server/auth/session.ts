import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { cookies, headers } from 'next/headers'
import { connection } from 'next/server'
import { getDb } from '@/db/client'
import type { User } from '@/db/schemas/users'
import { STAFF_COOKIE, STAFF_COOKIE_MAX_AGE } from '@/routes/staffCookie'

/**
 * Database sessions. The cookie holds a random 256-bit token; MongoDB stores only its
 * SHA-256 hash, so a database leak does not leak usable sessions. 30 days, sliding
 * (refreshed when less than 15 days are left). httpOnly, SameSite=Lax, Secure in
 * production (with the __Host- prefix).
 */
export const SECURE = process.env.NODE_ENV === 'production' && !process.env.SITE_URL?.startsWith('http://')
export const SESSION_COOKIE = SECURE ? '__Host-4m_session' : '4m_session'
const MAX_AGE_S = 30 * 24 * 3600
const REFRESH_BELOW_MS = 15 * 24 * 3600 * 1000

interface SessionDoc {
  _id: string
  userId: ObjectId
  createdAt: Date
  expiresAt: Date
  userAgent: string | null
}

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

async function sessions() {
  return (await getDb()).collection<SessionDoc>('sessions')
}

export async function createSession(userId: ObjectId): Promise<void> {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  const ua = (await headers()).get('user-agent')
  await (await sessions()).insertOne({
    _id: hashToken(token),
    userId,
    createdAt: new Date(now),
    expiresAt: new Date(now + MAX_AGE_S * 1000),
    userAgent: ua ? ua.slice(0, 200) : null,
  })
  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: SECURE,
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_S,
  })
  const user = await (await getDb()).collection<User>('users').findOne({ _id: userId }, { projection: { roles: 1 } })
  // No ad/tracking tags in a browser an admin signs in with (src/routes/staffCookie.ts).
  if (user?.roles?.includes('admin')) {
    jar.set(STAFF_COOKIE, '1', { httpOnly: false, secure: SECURE, sameSite: 'lax', path: '/', maxAge: STAFF_COOKIE_MAX_AGE })
  }
}

export async function destroySession(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(SESSION_COOKIE)?.value
  if (token) await (await sessions()).deleteOne({ _id: hashToken(token) })
  jar.delete(SESSION_COOKIE)
}

/**
 * Signs the user out everywhere (password change / reset, account block). Outstanding
 * password-reset links go too: a link mailed before the change must not undo it.
 */
export async function destroyAllSessions(userId: ObjectId): Promise<void> {
  await (await sessions()).deleteMany({ userId })
  await (await getDb()).collection('authTokens').deleteMany({ userId, type: 'reset_password' })
}

export interface SessionUser {
  user: User
  sessionId: string
}

/**
 * The signed-in user, or null. Always request-time: connection() marks the caller dynamic
 * before anything else runs, so route handlers and Suspense parts are never prerendered
 * with a session (the Mongo driver also reads the clock, which prerendering forbids).
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  await connection()
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  const id = hashToken(token)
  const db = await getDb()
  const session = await db.collection<SessionDoc>('sessions').findOne({ _id: id })
  if (!session || session.expiresAt.getTime() < Date.now()) return null
  const user = await db.collection<User>('users').findOne({ _id: session.userId })
  if (!user || user.isBlocked) return null
  if (session.expiresAt.getTime() - Date.now() < REFRESH_BELOW_MS) {
    await db.collection<SessionDoc>('sessions').updateOne({ _id: id }, { $set: { expiresAt: new Date(Date.now() + MAX_AGE_S * 1000) } })
  }
  return { user, sessionId: id }
}
