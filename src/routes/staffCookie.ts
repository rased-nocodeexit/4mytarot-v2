/**
 * Marks a browser an admin uses: set at an admin's sign-in (src/server/auth/session.ts) and
 * by the proxy on every /admin/ request. The public pages never inject the admin-managed
 * ad/tracking tags in such a browser (src/features/adtags/AdTagInjector.client.tsx), so no
 * third-party script runs on this origin next to an admin session. Readable by scripts on
 * purpose; it grants nothing and stays after sign-out. Shared by proxy, server and client.
 */
export const STAFF_COOKIE = '4m_staff'
export const STAFF_COOKIE_MAX_AGE = 400 * 24 * 3600

export function isStaffBrowser(cookieHeader: string): boolean {
  return cookieHeader.split(';').some((part) => part.trim() === `${STAFF_COOKIE}=1`)
}
