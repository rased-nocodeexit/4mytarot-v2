import { cacheLife, cacheTag } from 'next/cache'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { buildAppSigns, type AppSigns } from '@/features/app/signs'
import { isLocale, type Locale } from '@/routes/locales'

/** Static texts: built once per language (a deploy empties the cache). */
async function cachedSigns(lang: Locale): Promise<AppSigns> {
  'use cache'
  cacheLife('days')
  cacheTag('app-signs', `app-signs:${lang}`)
  return buildAppSigns(lang)
}

/** GET /api/app/v1/signs/<lang> → western and Chinese signs (src/features/app/signs.ts). Public, ETag. */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/signs/[lang]'>) {
  const { lang } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  return versionedJson(request, await cachedSigns(lang))
}
