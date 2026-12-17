import { cacheLife, cacheTag } from 'next/cache'
import { buildAppContent, type AppContent } from '@/features/app/content'
import { isLocale, type Locale } from '@/routes/locales'

/** Built once per language and day (the texts change with deploys, which empty the cache). */
async function cachedContent(lang: Locale): Promise<AppContent> {
  'use cache'
  cacheLife('days')
  cacheTag('app-content', `app-content:${lang}`)
  return buildAppContent(lang)
}

/**
 * GET /api/app/v1/content/<lang> → the app's offline content (src/features/app/content.ts):
 * public, no session, cached. The app compares `version` with its snapshot.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/content/[lang]'>) {
  const { lang } = await ctx.params
  if (!isLocale(lang)) return Response.json({ error: 'unknown_language' }, { status: 404 })
  const content = await cachedContent(lang)
  const headers = { 'Cache-Control': 'public, max-age=3600, s-maxage=86400', ETag: `"${content.version}"`, 'X-Robots-Tag': 'noindex' }
  // The app revalidates with If-None-Match: an unchanged snapshot costs one empty answer.
  if (request.headers.get('if-none-match') === headers.ETag) return new Response(null, { status: 304, headers })
  return Response.json(content, { headers })
}
