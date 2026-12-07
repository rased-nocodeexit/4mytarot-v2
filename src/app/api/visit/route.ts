/**
 * POST /api/visit/ — one page view for the admin visitor statistics (src/features/visitors),
 * sent by VisitTracker on every page of the public site. Same-origin only. Crawlers, headless
 * browsers and paths that are no page of the site are ignored. Counting runs after the
 * response; the IP is turned into a keyed hash right here and never stored.
 */
import { after } from 'next/server'
import { z } from 'zod'
import { getDb } from '@/db/client'
import { browserLanguage, isBotUserAgent, normalizeVisitPath, referrerSource } from '@/features/visitors/logic'
import { recordVisit, visitorKey } from '@/features/visitors/server'
import { resolvePath } from '@/routes/registry'
import { assertSameOrigin, readJson } from '@/server/http'
import { clientIp } from '@/server/rateLimit'

const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
const done = (status = 204) => new Response(null, { status, headers: HEADERS })

const bodySchema = z.object({ path: z.string().max(2048), referrer: z.string().max(2048).optional() })

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
  } catch {
    return done(403)
  }
  let parsed: z.infer<typeof bodySchema>
  try {
    parsed = bodySchema.parse(await readJson(request))
  } catch {
    return done(400)
  }

  const path = normalizeVisitPath(parsed.path)
  if (!path) return done(400)
  // Only real pages: a 404 or a redirecting spelling is no page view.
  if (resolvePath(path).kind !== 'route') return done()
  if (isBotUserAgent(request.headers.get('user-agent'))) return done()
  const ip = await clientIp()
  if (!ip) return done()

  const key = visitorKey(ip)
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? ''
  const source = referrerSource(parsed.referrer, host)
  // Set by nginx from its GeoIP database (deploy/nginx); it overwrites any client value.
  const country = /^[A-Z]{2}$/.test(request.headers.get('x-visitor-country') ?? '') ? request.headers.get('x-visitor-country') : null
  const language = browserLanguage(request.headers.get('accept-language'))
  const siteLanguage = path.split('/')[1] || null
  after(async () => {
    try {
      await recordVisit(await getDb(), { key, path, source, country, language, siteLanguage })
    } catch (error) {
      console.error('[visit] counting failed', error)
    }
  })
  return done()
}
