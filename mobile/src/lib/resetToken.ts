/**
 * The token of a password reset link, between the incoming universal link
 * (src/app/+native-intent.tsx) and the reset screen (src/app/account/reset.tsx). It lives in
 * this module's memory only: never in a route, its params or the navigation history, never in
 * storage, logs or analytics. The screen reads it without taking it (re-renders and React's
 * strict mode read twice) and clears it once the password is set or the server refused the link;
 * a newer link replaces it, and it is not used after the website's own limit (one hour).
 */
const MAX_AGE_MS = 60 * 60_000;

/** Same shape the website accepts for password link tokens (isLinkToken). */
export const LINK_TOKEN = /^[A-Za-z0-9_-]{20,200}$/;

let pending: { token: string; at: number } | null = null;

export function stashResetToken(token: string | null, now = Date.now()): void {
  pending = token && LINK_TOKEN.test(token) ? { token, at: now } : null;
}

/** The waiting token, or null when there is none or it is too old. */
export function pendingResetToken(now = Date.now()): string | null {
  if (pending && now - pending.at > MAX_AGE_MS) pending = null;
  return pending?.token ?? null;
}

export function clearResetToken(): void {
  pending = null;
}
