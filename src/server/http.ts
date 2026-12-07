import 'server-only'
import { HttpError } from '@/server/auth/guards'

/**
 * CSRF defence for state-changing requests: the Origin (or Referer) must be this site.
 * Session cookies are SameSite=Lax as a second layer.
 */
export function assertSameOrigin(request: Request): void {
  const origin = request.headers.get('origin') ?? request.headers.get('referer')
  if (!origin) throw new HttpError(403, 'origin_required')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    if (new URL(origin).host !== host) throw new HttpError(403, 'cross_origin')
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(403, 'bad_origin')
  }
}

/**
 * 303 redirect to a path on this site. The Location stays relative on purpose: behind the
 * reverse proxy `request.url` is the internal address (https://localhost:3000/…), and a
 * redirect built from it sends the browser there.
 */
export function seeOther(path: string): Response {
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error(`seeOther needs a site path, got "${path}"`)
  return new Response(null, { status: 303, headers: { Location: path } })
}

/** Largest request body the JSON APIs accept (the biggest real one is a few KB). */
export const MAX_JSON_BYTES = 128 * 1024

/**
 * Reads a request body as text, at most `limit` bytes: a declared length over the limit is
 * refused before reading, a body without one is cut off while streaming (413 either way), so
 * nobody can make the server buffer megabytes on an endpoint anyone may call.
 */
export async function readText(request: Request, limit = MAX_JSON_BYTES): Promise<string> {
  const declared = Number(request.headers.get('content-length') ?? '')
  if (Number.isFinite(declared) && declared > limit) throw new HttpError(413, 'payload_too_large')
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      throw new HttpError(413, 'payload_too_large')
    }
    chunks.push(value)
  }
  return new TextDecoder().decode(Buffer.concat(chunks))
}

export async function readJson(request: Request, limit = MAX_JSON_BYTES): Promise<unknown> {
  const text = await readText(request, limit)
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new HttpError(400, 'invalid_json')
  }
}

export const noStore = { 'Cache-Control': 'no-store' }
