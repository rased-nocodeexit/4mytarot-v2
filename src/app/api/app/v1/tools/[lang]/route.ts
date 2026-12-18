import { cacheLife, cacheTag } from 'next/cache'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { buildAppTools, type AppTools } from '@/features/app/tools'
import { isLocale, type Locale } from '@/routes/locales'

/** Static texts: built once per language and day (a deploy empties the cache). */
async function cachedTools(lang: Locale): Promise<AppTools> {
  'use cache'
  cacheLife('days')
  cacheTag('app-tools', `app-tools:${lang}`)
  return buildAppTools(lang)
}

/**
 * GET /api/app/v1/tools/<lang> → the offline data of the yes/no, love, birth-card and year-card
 * tools (src/features/app/tools.ts). Public, ETag = version (304 on If-None-Match).
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/tools/[lang]'>) {
  const { lang } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  return versionedJson(request, await cachedTools(lang))
}
