import { appCombinations } from '@/features/app/articles'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { isLocale } from '@/routes/locales'

/** GET /api/app/v1/combinations/<lang> → the card combinations guide (src/features/app/articles.ts). Public, ETag. */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/combinations/[lang]'>) {
  const { lang } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  return versionedJson(request, await appCombinations(lang))
}
