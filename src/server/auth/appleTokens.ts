import 'server-only'
import { createPrivateKey, sign } from 'node:crypto'
import type { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import { decryptSecretValue, encryptSecret, hasEncryptionKey } from '@/features/admin/crypto'

/**
 * Sign in with Apple tokens, kept only so they can be revoked when the account is deleted
 * (App Review 5.1.1(v): "apps that support Sign in with Apple should use the Sign in with Apple
 * REST API to revoke user tokens").
 *
 * - Sign-in: the app sends the `authorizationCode` of the native sheet with its ID token
 *   (POST /api/app/v1/auth/native); the website's OIDC callback has its own code. The code is
 *   exchanged at https://appleid.apple.com/auth/token for a refresh token, which is stored
 *   AES-256-GCM encrypted with SETTINGS_ENCRYPTION_KEY (src/features/admin/crypto.ts) in the
 *   `appleTokens` collection, one row per account and client id (bundle id for the app,
 *   Services ID for the website). Nothing else reads it; without the key nothing is stored.
 * - Deletion: deleteAccountData() calls revokeAppleTokens() before the data is deleted; every
 *   stored token is revoked at https://appleid.apple.com/auth/revoke. Best effort: failures are
 *   logged and never stop the deletion; the rows are deleted either way.
 *
 * The client secret is an ES256 JWT signed with the team's key (APPLE_TEAM_ID, APPLE_KEY_ID,
 * APPLE_PRIVATE_KEY; the key must have Sign in with Apple enabled for the App ID / Services ID).
 */

const b64url = (buf: Buffer) => buf.toString('base64url')

export type AppleKeyEnv = Record<string, string | undefined> & {
  APPLE_TEAM_ID?: string
  APPLE_KEY_ID?: string
  APPLE_PRIVATE_KEY?: string
}

/** True when a client secret can be built (team, key id and private key are set). */
export function appleKeyConfigured(env: AppleKeyEnv = process.env): boolean {
  return Boolean(env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY)
}

/** Apple's client secret for `clientId`: an ES256 JWT signed with the team's private key (valid 5 minutes). */
export function appleClientSecret(clientId: string, env: AppleKeyEnv = process.env): string {
  const now = Math.floor(Date.now() / 1000)
  const header = { alg: 'ES256', kid: env.APPLE_KEY_ID! }
  const payload = { iss: env.APPLE_TEAM_ID!, iat: now, exp: now + 300, aud: 'https://appleid.apple.com', sub: clientId }
  const input = `${b64url(Buffer.from(JSON.stringify(header)))}.${b64url(Buffer.from(JSON.stringify(payload)))}`
  const key = createPrivateKey(env.APPLE_PRIVATE_KEY!.replace(/\\n/g, '\n'))
  const signature = sign('sha256', Buffer.from(input), { key, dsaEncoding: 'ieee-p1363' })
  return `${input}.${b64url(signature)}`
}

type Fetch = typeof fetch

const form = (fields: Record<string, string>) => new URLSearchParams(fields)
const FORM_HEADERS = { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }

/**
 * Exchanges an authorization code (valid 5 minutes, single use) for a refresh token.
 * Returns null when Apple answers without one; throws on transport or HTTP errors.
 */
export async function exchangeAppleCode(code: string, clientId: string, fetchImpl: Fetch = fetch): Promise<string | null> {
  const res = await fetchImpl('https://appleid.apple.com/auth/token', {
    method: 'POST',
    headers: FORM_HEADERS,
    body: form({ grant_type: 'authorization_code', code, client_id: clientId, client_secret: appleClientSecret(clientId) }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`apple_token_http_${res.status}`)
  const body = (await res.json()) as { refresh_token?: unknown }
  return typeof body.refresh_token === 'string' && body.refresh_token ? body.refresh_token : null
}

/** Revokes one refresh token. Apple answers 200 also for tokens that are already invalid. */
export async function revokeAppleToken(token: string, clientId: string, fetchImpl: Fetch = fetch): Promise<void> {
  const res = await fetchImpl('https://appleid.apple.com/auth/revoke', {
    method: 'POST',
    headers: FORM_HEADERS,
    body: form({ client_id: clientId, client_secret: appleClientSecret(clientId), token, token_type_hint: 'refresh_token' }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`apple_revoke_http_${res.status}`)
}

export interface AppleTokenDoc {
  /** `<user id>:<client id>` */
  _id: string
  userId: ObjectId
  clientId: string
  /** AES-256-GCM, src/features/admin/crypto.ts */
  refreshToken: string
  createdAt: Date
  updatedAt: Date
}

const tokensCol = async () => (await getDb()).collection<AppleTokenDoc>('appleTokens')

/** Keeps (or replaces) the account's refresh token for this client id, encrypted. */
export async function storeAppleRefreshToken(userId: ObjectId, clientId: string, refreshToken: string): Promise<boolean> {
  if (!hasEncryptionKey()) {
    console.warn('[apple-tokens] SETTINGS_ENCRYPTION_KEY not set: refresh token not stored, it cannot be revoked on deletion')
    return false
  }
  const now = new Date()
  await (await tokensCol()).updateOne(
    { _id: `${userId.toHexString()}:${clientId}` },
    { $set: { userId, clientId, refreshToken: encryptSecret(refreshToken), updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true },
  )
  return true
}

/**
 * After a Sign in with Apple: exchange the authorization code and store the refresh token.
 * Best effort (run after the response): a failure only means there is nothing to revoke later.
 */
export async function rememberAppleAuthorization(userId: ObjectId, code: string, clientId: string, fetchImpl: Fetch = fetch): Promise<void> {
  if (!appleKeyConfigured() || !hasEncryptionKey()) {
    console.warn('[apple-tokens] Apple key or SETTINGS_ENCRYPTION_KEY missing: authorization code not exchanged')
    return
  }
  try {
    const refreshToken = await exchangeAppleCode(code, clientId, fetchImpl)
    if (!refreshToken) {
      console.warn('[apple-tokens] Apple returned no refresh token')
      return
    }
    await storeAppleRefreshToken(userId, clientId, refreshToken)
  } catch (error) {
    console.warn('[apple-tokens] code exchange failed', error instanceof Error ? error.message : error)
  }
}

/**
 * Account deletion: revokes every stored Apple token of the account and deletes the rows.
 * Never throws; returns how many tokens were revoked (for the log and tests).
 */
export async function revokeAppleTokens(userId: ObjectId, fetchImpl: Fetch = fetch): Promise<number> {
  let revoked = 0
  try {
    const col = await tokensCol()
    const rows = await col.find({ userId }).toArray()
    if (rows.length > 0 && !appleKeyConfigured()) console.warn('[apple-tokens] Apple key missing: tokens cannot be revoked')
    else {
      for (const row of rows) {
        try {
          await revokeAppleToken(decryptSecretValue(row.refreshToken), row.clientId, fetchImpl)
          revoked += 1
        } catch (error) {
          console.error(`[apple-tokens] revocation failed for ${row.clientId} (continuing)`, error instanceof Error ? error.message : error)
        }
      }
    }
    await col.deleteMany({ userId })
    if (rows.length > 0) console.info(`[apple-tokens] revoked ${revoked} of ${rows.length} Apple token(s) on account deletion`)
  } catch (error) {
    console.error('[apple-tokens] revocation step failed (continuing)', error)
  }
  return revoked
}
