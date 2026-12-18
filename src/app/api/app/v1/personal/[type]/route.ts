import { requireAppUser } from '@/features/app/bearer'
import { personalFor } from '@/features/app/personal'
import { isPersonalSlug } from '@/features/app/personalDto'
import { personalError } from '@/features/personal/http'
import { assertNotCrossSite, noStore, readJson } from '@/server/http'

const notFound = () => Response.json({ error: 'not_found' }, { status: 404, headers: noStore })

/**
 * GET /api/app/v1/personal/<type>?lang=&area=&sign=&generate=0 (bearer) → { type, isNew, content }
 * with the content in camelCase (src/features/app/personal.ts). Same access, stored-once-per-period
 * content and AI budget as /api/personal/*. personal-summary only reads here (its generation needs
 * summaryData: use POST).
 */
export async function GET(request: Request, ctx: RouteContext<'/api/app/v1/personal/[type]'>) {
  try {
    const { type } = await ctx.params
    if (!isPersonalSlug(type)) return notFound()
    const user = await requireAppUser(request)
    const q = new URL(request.url).searchParams
    const raw = {
      lang: q.get('lang') ?? q.get('locale') ?? undefined,
      area: q.get('area') ?? undefined,
      sign: q.get('sign') ?? undefined,
      generate: type === 'personal-summary' ? false : q.get('generate') !== '0',
    }
    return Response.json(await personalFor(user, type, raw), { headers: noStore })
  } catch (error) {
    return personalError(error)
  }
}

/** POST /api/app/v1/personal/<type> (bearer) { lang?, generate?, regenerate?, area?, sign?, ...extras } → as GET. */
export async function POST(request: Request, ctx: RouteContext<'/api/app/v1/personal/[type]'>) {
  try {
    assertNotCrossSite(request)
    const { type } = await ctx.params
    if (!isPersonalSlug(type)) return notFound()
    const user = await requireAppUser(request)
    const raw = await readJson(request)
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return Response.json({ error: 'invalid_input' }, { status: 400, headers: noStore })
    return Response.json(await personalFor(user, type, raw as Record<string, unknown>), { headers: noStore })
  } catch (error) {
    return personalError(error)
  }
}
