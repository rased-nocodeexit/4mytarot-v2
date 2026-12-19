import { connection } from 'next/server'
import { appSharedAstro, appSharedCompatibility, isAppShareKind } from '@/features/app/share'
import { appRaw } from '@/features/app/translate'
import { findSharedAstroChart, findSharedCompatibility } from '@/features/share/server'
import { isLocale } from '@/routes/locales'
import { SHARE_ID_RE } from '@/routes/registry'
import { errorResponse } from '@/server/auth/guards'

/** Read fresh every time: a link the owner withdraws (DELETE /api/share) must stop working at once. */
const HEADERS = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' }
const notFound = () => Response.json({ error: 'not_found' }, { status: 404, headers: HEADERS })

/**
 * GET /api/app/v1/share/astro/<shareId>?lang=de and /api/app/v1/share/compatibility/<shareId>?lang=de
 * → a shared analysis for the app's native viewer (src/features/app/share.ts): exactly what the
 * public page shows. Public like the page (anyone with the link); 404 not_found when the id is
 * malformed, unknown or the owner withdrew the link. Sign names and labels in `lang` (default de).
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/share/[kind]/[shareId]'>) {
  try {
    await connection()
    const { kind, shareId } = await ctx.params
    if (!isAppShareKind(kind) || !SHARE_ID_RE.test(shareId)) return notFound()
    const q = new URL(request.url).searchParams.get('lang') ?? 'de'
    const lang = isLocale(q) ? q : 'de'
    if (kind === 'astro') {
      const shared = await findSharedAstroChart(shareId)
      return shared ? Response.json(appSharedAstro(shareId, shared, lang), { headers: HEADERS }) : notFound()
    }
    const shared = await findSharedCompatibility(shareId)
    return shared ? Response.json(appSharedCompatibility(shareId, shared, lang, await appRaw(lang)), { headers: HEADERS }) : notFound()
  } catch (error) {
    return errorResponse(error)
  }
}
