import { localeParam, personalError } from '@/features/personal/http'
import { assertAccess, listArchive } from '@/features/personal/server'
import { HttpError, requireUser } from '@/server/auth/guards'
import { noStore } from '@/server/http'

const TYPES = { 'weekly-impulse': 'weeklyImpulse', 'monthly-message': 'monthlyMessage' } as const

/** GET ?type=weekly-impulse|monthly-message&locale=&page= → { items: v1 rows (newest first), hasMore }. */
export async function GET(request: Request) {
  try {
    const user = await requireUser()
    const url = new URL(request.url)
    const type = TYPES[(url.searchParams.get('type') ?? '') as keyof typeof TYPES]
    if (!type) throw new HttpError(400, 'invalid_type')
    const page = Math.max(0, Math.min(1000, Number.parseInt(url.searchParams.get('page') ?? '0', 10) || 0))
    await assertAccess(user._id, type)
    return Response.json(await listArchive(user._id, type, localeParam(url, user.preferredLanguage), page), { headers: noStore })
  } catch (error) {
    return personalError(error)
  }
}
