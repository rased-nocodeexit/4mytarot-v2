import { calculateMoonSign, calculateSunSign } from '@core/utils/moonCalculator'
import type { User } from '@/db/schemas/users'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'
import type { UserSigns } from './generators/types'

export const isWesternSign = (v: unknown): v is WesternSign =>
  typeof v === 'string' && (WESTERN_SIGNS as readonly string[]).includes(v)

/**
 * Effective signs of a user: the manual values (v1 profiles.*_sign_manual, v2
 * signOverrides) win; otherwise sun and moon are calculated from the birth date/time.
 * The rising sign needs a birth place geocode, so it is only ever the manual value.
 */
export function userSigns(user: Pick<User, 'birth' | 'signOverrides'>): UserSigns {
  const o = user.signOverrides
  let sun: WesternSign | null = o.sun
  let moon: WesternSign | null = o.moon
  if (user.birth.date) {
    if (!sun) {
      const s = calculateSunSign(user.birth.date)
      sun = isWesternSign(s) ? s : null
    }
    if (!moon) {
      const m = calculateMoonSign(user.birth.date, user.birth.time)?.sign
      moon = isWesternSign(m) ? m : null
    }
  }
  return { sun, moon, rising: o.rising }
}
