/**
 * The only post-login targets allowed: paths on this site. Rejects other origins and the
 * spellings browsers turn into one ("//host", "/\host", tabs or newlines inside the path,
 * encoded slashes) by resolving the value against a fixed origin and checking it stayed
 * there. Pure, so the login form and the OAuth routes share it.
 */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith('/') || next.length > 300) return null
  if (/[\\\u0000-\u001f\u007f\s]/.test(next) || /%(2f|5c)/i.test(next.slice(0, 3))) return null
  try {
    const base = 'https://same-site.invalid'
    const url = new URL(next, base)
    if (url.origin !== base) return null
    return url.pathname + url.search + url.hash
  } catch {
    return null
  }
}
