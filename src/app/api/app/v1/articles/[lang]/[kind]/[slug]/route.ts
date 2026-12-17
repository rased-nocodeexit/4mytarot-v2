import { appArticle, isArticleKind } from '@/features/app/articles'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { isLocale } from '@/routes/locales'

/**
 * GET /api/app/v1/articles/<lang>/<guide|blog|card>/<slug> → one article as blocks
 * (src/features/app/articles.ts). Public, ETag. Unknown kind or slug: 404 not_found.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/articles/[lang]/[kind]/[slug]'>) {
  const { lang, kind, slug } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  const article = isArticleKind(kind) ? await appArticle(lang, kind, slug) : null
  if (!article) return Response.json({ error: 'not_found' }, { status: 404 })
  return versionedJson(request, article, 900)
}
