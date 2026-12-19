import { connection } from 'next/server'
import { resolveAppLink } from '@/features/app/linkResolve'

/**
 * GET /api/app/v1/link?url=<website URL or path> → { url, lang, app } — the app screen of a
 * website page (universal links / App Links below a claimed folder: a lexicon card, a sign, an
 * article …), after the site's own redirects. `app` is null when the app has no such screen
 * (the app then opens `url` in the browser). Public; 400 for other hosts.
 */
export async function GET(request: Request) {
  await connection()
  const url = new URL(request.url).searchParams.get('url') ?? ''
  if (url.length > 600) return Response.json({ error: 'invalid' }, { status: 400 })
  const resolved = await resolveAppLink(url)
  if (!resolved) return Response.json({ error: 'invalid' }, { status: 400 })
  return Response.json(resolved, { headers: { 'Cache-Control': 'public, max-age=600, s-maxage=3600', 'X-Robots-Tag': 'noindex' } })
}
