import { cacheLife, cacheTag } from 'next/cache'
import { versionedJson, unknownLanguage } from '@/features/app/http'
import { lexiconLinkContext } from '@/features/app/linkIndex'
import { buildSignEssay, type AppSignEssay } from '@/features/app/signs'
import { isLocale, type Locale } from '@/routes/locales'
import { TAGS } from '@/server/content'

async function cachedEssay(lang: Locale, sign: string): Promise<AppSignEssay | null> {
  'use cache'
  cacheLife('days')
  cacheTag('app-signs', TAGS.lexicon)
  const ctx = await lexiconLinkContext(lang)
  return buildSignEssay(lang, sign, ctx.lexiconCardId)
}

/**
 * GET /api/app/v1/signs/<lang>/<sign> → the long essay of a western sign (aries …) or Chinese
 * animal (rat …) as blocks (src/features/app/signs.ts). Public, ETag. Unknown sign: 404.
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/signs/[lang]/[sign]'>) {
  const { lang, sign } = await ctx.params
  if (!isLocale(lang)) return unknownLanguage()
  const essay = /^[a-z]{2,12}$/.test(sign) ? await cachedEssay(lang, sign) : null
  if (!essay) return Response.json({ error: 'unknown_sign' }, { status: 404 })
  return versionedJson(request, essay)
}
