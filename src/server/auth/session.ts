import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { cookies, headers } from 'next/headers'
import { connection } from 'next/server'
import { getDb } from '@/db/client'
import type { User } from '@/db/schemas/users'
import { STAFF_COOKIE, STAFF_COOKIE_MAX_AGE } from '@/routes/staffCookie'
import { parseBearer, pickCredential, type SessionCredential } from './bearer'

/**
 * Database sessions. The cookie holds a random 256-bit token; MongoDB stores only its
 * SHA-256 hash, so a database leak does not leak usable sessions. 30 days, sliding
 * (refreshed when less than 15 days are left). httpOnly, SameSite=Lax, Secure in
 * production (with the __Host- prefix).
 *
 * The mobile apps get the same kind of token in the response body instead of a cookie and
 * send it as `Authorization: Bearer <token>` (./bearer.ts). Their sessions sit in the same
 * collection, marked `client: 'app'`, and slide over 90 days (a phone stays signed in far
 * longer than a browser tab). A bearer request never reads or sets a cookie, and an app
 * token is not accepted as a cookie (nor a web cookie token as a bearer token).
 */
export const SECURE = process.env.NODE_ENV === 'production' && !process.env.SITE_URL?.startsWith('http://')
export const SESSION_COOKIE = SECURE ? '__Host-4m_session' : '4m_session'
const MAX_AGE_S = 30 * 24 * 3600
const REFRESH_BELOW_MS = 15 * 24 * 3600 * 1000
export const APP_MAX_AGE_S = 90 * 24 * 3600
const APP_REFRESH_BELOW_MS = 45 * 24 * 3600 * 1000

export type SessionClient = 'web' | 'app'

interface SessionDoc {
  _id: string
  userId: ObjectId
  createdAt: Date
  expiresAt: Date
  userAgent: string | null
  /** 'app' for bearer sessions; absent on web sessions (all sessions from before the apps). */
  client?: SessionClient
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

/**
 * A session for the mobile app. The token goes back in the response body (the app keeps it
 * in the device's secure storage); no cookie is set, no staff cookie either. Returns the token.
 */
export async function createAppSession(userId: ObjectId): Promise<string> {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  const ua = (await headers()).get('user-agent')
  await (await sessions()).insertOne({
    _id: hashToken(token),
    userId,
    createdAt: new Date(now),
    expiresAt: new Date(now + APP_MAX_AGE_S * 1000),
    userAgent: ua ? ua.slice(0, 200) : null,
    client: 'app',
  })
  return token
}

/**
 * The credential of the current request: the bearer token when the Authorization header uses
 * the Bearer scheme (the cookie jar is then never opened), else the session cookie.
 */
async function currentCredential(): Promise<SessionCredential> {
  const authorization = (await headers()).get('authorization')
  const jar = parseBearer(authorization) === undefined ? await cookies() : null
  return pickCredential(authorization, () => jar?.get(SESSION_COOKIE)?.value)
}

/** Signs the caller out: an app request ends its bearer session, a browser its cookie session. */
export async function destroySession(): Promise<void> {
  const credential = await currentCredential()
  if (credential.kind === 'bearer') {
    if (credential.token) await (await sessions()).deleteOne({ _id: hashToken(credential.token), client: 'app' })
    return
  }
  if (credential.token) await (await sessions()).deleteOne({ _id: hashToken(credential.token) })
  ;(await cookies()).delete(SESSION_COOKIE)
}

/**
 * Signs the user out everywhere (password change / reset, account block). Outstanding
 * password-reset links go too: a link mailed before the change must not undo it.
 */
export async function destroyAllSessions(userId: ObjectId): Promise<void> {
  await (await sessions()).deleteMany({ userId })
  await (await getDb()).collection('authTokens').deleteMany({ userId, type: 'reset_password' })
}

/**
 * After a password change by the signed-in user: every other session ends. A browser gets a
 * fresh cookie session (new token after a credential change); an app keeps its bearer session,
 * so it does not lose its token (this request has no way to hand it a new one).
 */
export async function restartSessions(userId: ObjectId): Promise<void> {
  const credential = await currentCredential()
  if (credential.kind === 'bearer' && credential.token) {
    await (await sessions()).deleteMany({ userId, _id: { $ne: hashToken(credential.token) } })
    await (await getDb()).collection('authTokens').deleteMany({ userId, type: 'reset_password' })
    return
  }
  await destroyAllSessions(userId)
  await createSession(userId)
}

export interface SessionUser {
  user: User
  sessionId: string
  /** 'app' for the bearer sessions of the mobile apps. */
  client: SessionClient
}

/**
 * The signed-in user, or null. Always request-time: connection() marks the caller dynamic
 * before anything else runs, so route handlers and Suspense parts are never prerendered
 * with a session (the Mongo driver also reads the clock, which prerendering forbids).
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  await connection()
  const credential = await currentCredential()
  if (!credential.token) return null
  const id = hashToken(credential.token)
  const client: SessionClient = credential.kind === 'bearer' ? 'app' : 'web'
  const db = await getDb()
  const session = await db.collection<SessionDoc>('sessions').findOne({ _id: id })
  if (!session || session.expiresAt.getTime() < Date.now()) return null
  // App tokens count only as bearer tokens, web tokens only as cookies.
  if ((session.client ?? 'web') !== client) return null
  const user = await db.collection<User>('users').findOne({ _id: session.userId })
  if (!user || user.isBlocked) return null
  const [maxAge, refreshBelow] = client === 'app' ? [APP_MAX_AGE_S, APP_REFRESH_BELOW_MS] : [MAX_AGE_S, REFRESH_BELOW_MS]
  if (session.expiresAt.getTime() - Date.now() < refreshBelow) {
    await db.collection<SessionDoc>('sessions').updateOne({ _id: id }, { $set: { expiresAt: new Date(Date.now() + maxAge * 1000) } })
  }
  return { user, sessionId: id, client }
}
