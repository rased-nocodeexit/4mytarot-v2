import 'server-only'
import { LIFE_AREAS, type LifeArea } from '@/routes/astro'
import { HttpError, requireUser } from '@/server/auth/guards'
import { noStore } from '@/server/http'
import { localeParam, personalError } from './http'
import { assertAccess, getOrGenerateForUser, toRow } from './server'
import { isWesternSign } from './signs'

/**
 * Shared GET handler of the personal horoscope endpoints the public horoscope pages call
 * (src/features/astro/horoscope/personal.client.tsx). Fetch-or-generate, like v1's hooks.
 */
export async function horoscopeGet(request: Request, type: 'dailyHoroscope' | 'weeklyHoroscope' | 'lifeAreaHoroscope') {
  try {
    const user = await requireUser()
    const url = new URL(request.url)
    const locale = localeParam(url, user.preferredLanguage)
    const signParam = url.searchParams.get('sign')
    const sign = signParam && isWesternSign(signParam) ? signParam : undefined
    let lifeArea: LifeArea | undefined
    if (type === 'lifeAreaHoroscope') {
      const area = url.searchParams.get('area') ?? ''
      if (!(LIFE_AREAS as readonly string[]).includes(area)) throw new HttpError(400, 'invalid_area')
      lifeArea = area as LifeArea
    }
    await assertAccess(user._id, type)
    const { doc, isNew } = await getOrGenerateForUser(user, type, locale, { sign, lifeArea })
    return Response.json({ horoscope: doc ? toRow(doc) : null, isNew }, { headers: noStore })
  } catch (error) {
    return personalError(error)
  }
}
