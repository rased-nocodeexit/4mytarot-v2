import { z } from 'zod'
import { shareAstroChart, shareCompatibility, unshareAstroChart, unshareCompatibility } from '@/features/share/server'
import { WESTERN_SIGNS } from '@/routes/astro'
import { LOCALES } from '@/routes/locales'
import { href } from '@/routes/registry'
import { absoluteUrl } from '@/seo/site'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

/**
 * Share link for one of the signed-in user's analyses (v1 strings astroChart.share /
 * eastWest.share). Creates the share id on first use.
 *   POST { kind: 'compatibility', id, lang }                               → { url }
 *   POST { kind: 'astroChart', sunSign, moonSign, risingSign, lang }       → { url }
 *   DELETE (same body)                                                     → { ok } link withdrawn
 *   404 when the analysis does not exist or is not the user's.
 */
const Body = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('compatibility'), id: z.string().max(24), lang: z.enum(LOCALES) }),
  z.object({
    kind: z.literal('astroChart'),
    sunSign: z.enum(WESTERN_SIGNS),
    moonSign: z.enum(WESTERN_SIGNS),
    risingSign: z.enum(WESTERN_SIGNS).nullable(),
    lang: z.enum(LOCALES),
  }),
])

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = Body.parse(await readJson(request))
    const shareId =
      body.kind === 'compatibility'
        ? await shareCompatibility(user._id, body.id)
        : await shareAstroChart(user._id, { sunSign: body.sunSign, moonSign: body.moonSign, risingSign: body.risingSign, lang: body.lang })
    if (!shareId) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    const route = body.kind === 'compatibility' ? { key: 'sharedCompatibility' as const, shareId } : { key: 'sharedAstroChart' as const, shareId }
    return Response.json({ url: absoluteUrl(href(body.lang, route)) }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request)
    const user = await requireUser()
    const body = Body.parse(await readJson(request))
    const ok =
      body.kind === 'compatibility'
        ? await unshareCompatibility(user._id, body.id)
        : await unshareAstroChart(user._id, { sunSign: body.sunSign, moonSign: body.moonSign, risingSign: body.risingSign, lang: body.lang })
    if (!ok) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    return Response.json({ ok: true }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
