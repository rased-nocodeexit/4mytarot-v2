import { requireAppUser } from '@/features/app/bearer'
import { camelize } from '@/features/app/personalDto'
import { localeParam, personalError } from '@/features/personal/http'
import { assertAccess, listArchive } from '@/features/personal/server'
import { HttpError } from '@/server/auth/guards'
import { noStore } from '@/server/http'

const TYPES = { 'weekly-impulse': 'weeklyImpulse', 'monthly-message': 'monthlyMessage' } as const

/** GET /api/app/v1/personal/archive?type=weekly-impulse|monthly-message&lang=&page= (bearer) → { items (camelCase, newest first), hasMore }. */
export async function GET(request: Request) {
  try {
    const user = await requireAppUser(request)
    const url = new URL(request.url)
    const type = TYPES[(url.searchParams.get('type') ?? '') as keyof typeof TYPES]
    if (!type) throw new HttpError(400, 'invalid_type')
    const page = Math.max(0, Math.min(1000, Number.parseInt(url.searchParams.get('page') ?? '0', 10) || 0))
    await assertAccess(user._id, type)
    const { items, hasMore } = await listArchive(user._id, type, localeParam(url, user.preferredLanguage), page)
    return Response.json({ items: camelize(items), hasMore }, { headers: noStore })
  } catch (error) {
    return personalError(error)
  }
}
