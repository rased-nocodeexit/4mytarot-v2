import { cacheLife, cacheTag } from 'next/cache'
import { buildAppCompat, type AppCompat } from '@/features/app/compat'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { isLocale, type Locale } from '@/routes/locales'

async function cachedCompat(lang: Locale): Promise<AppCompat> {
  'use cache'
  cacheLife('days')
  cacheTag('app-compat', `app-compat:${lang}`)
  return buildAppCompat(lang)
}

/** GET /api/app/v1/compat/<lang> → compatibility tables and texts (src/features/app/compat.ts). Public, ETag. */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/compat/[lang]'>) {
  const { lang } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  return versionedJson(request, await cachedCompat(lang))
}
