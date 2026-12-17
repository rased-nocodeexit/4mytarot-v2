/**
 * Which credential a request authenticates with. The website uses the httpOnly session
 * cookie; the mobile apps send `Authorization: Bearer <token>`. A request that carries a
 * Bearer header is an app request through and through: its cookies are never read, so a
 * browser cookie can never stand in for (or be mixed with) an app token, and an app request
 * can never set one. Pure, so the rule is unit-tested (bearer.test.ts).
 */

/** Our tokens are 43 base64url characters; anything far outside that is not one. */
const TOKEN = /^[A-Za-z0-9_-]{20,128}$/

export type SessionCredential =
  | { kind: 'bearer'; token: string | null }
  | { kind: 'cookie'; token: string | null }

/**
 * `{ kind: 'bearer' }` when the Authorization header uses the Bearer scheme (token null when it
 * is malformed: still a bearer request, so the cookie stays ignored), else the cookie.
 * `cookie` is a function so the cookie jar is only touched for cookie requests.
 */
export function pickCredential(authorization: string | null | undefined, cookie: () => string | null | undefined): SessionCredential {
  const bearer = parseBearer(authorization)
  if (bearer !== undefined) return { kind: 'bearer', token: bearer }
  return { kind: 'cookie', token: cookie() ?? null }
}

/**
 * undefined: no Bearer scheme at all (no header, or Basic …). null: the Bearer scheme with a
 * token that cannot be one of ours. Otherwise the token.
 */
export function parseBearer(authorization: string | null | undefined): string | null | undefined {
  const match = /^\s*bearer(?:\s+(.*))?$/i.exec(authorization ?? '')
  if (!match) return undefined
  const token = (match[1] ?? '').trim()
  return TOKEN.test(token) ? token : null
}

/** True when the request authenticates by an app token (no cookie involved, so no CSRF). */
export const hasBearer = (headers: Pick<Headers, 'get'>) => parseBearer(headers.get('authorization')) !== undefined
