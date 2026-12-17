import { appArticleList } from '@/features/app/articles'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { isLocale } from '@/routes/locales'

/** GET /api/app/v1/articles/<lang> → guides, blog posts and card articles (src/features/app/articles.ts). Public, ETag. */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/articles/[lang]'>) {
  const { lang } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  return versionedJson(request, await appArticleList(lang), 900)
}
