import 'server-only'
import { z } from 'zod'
import { GENERATORS } from '@/features/personal/generators/index'
import { localeSchema } from '@/features/personal/http'
import { isWesternSign } from '@/features/personal/signs'
import { assertAccess, getOrGenerateForUser, toRow, type PersonalContent } from '@/features/personal/server'
import type { User } from '@/db/schemas/users'
import { LIFE_AREAS, type LifeArea } from '@/routes/astro'
import { HttpError } from '@/server/auth/guards'
import { PERSONAL_SLUGS, camelize, type PersonalSlug } from './personalDto'

export const PersonalRequest = z.object({
  lang: localeSchema.optional(),
  /** false: only read the stored content of the period (no AI generation). */
  generate: z.boolean().optional(),
  /** personal-summary only: replace the stored text (the website's refresh). */
  regenerate: z.boolean().optional(),
  /** Horoscopes: the sign the page asks for (the text uses the member's own signs, as on the website). */
  sign: z.string().optional(),
  /** life-area-horoscope: love | career | finance | health. */
  area: z.string().optional(),
})

export interface PersonalAnswer {
  type: string
  isNew: boolean
  content: Record<string, unknown> | null
}

export const personalDto = (doc: PersonalContent | null) => (doc ? (camelize(toRow(doc)) as Record<string, unknown>) : null)

/**
 * The member's content of the current period for one type, exactly as /api/personal/* does it
 * (same access rule, same stored-once-per-period content, same AI budget; `generate: false` only
 * reads). `raw` holds the extras some generators need (personal-summary: summaryData;
 * daily-tarot-astro-fusion: sunSign/moonSign), validated only when generating.
 */
export async function personalFor(user: User, slug: PersonalSlug, raw: Record<string, unknown>): Promise<PersonalAnswer> {
  const type = PERSONAL_SLUGS[slug]
  const base = PersonalRequest.parse(raw)
  let lifeArea: LifeArea | undefined
  if (type === 'lifeAreaHoroscope') {
    if (!(LIFE_AREAS as readonly string[]).includes(base.area ?? '')) throw new HttpError(400, 'invalid_area')
    lifeArea = base.area as LifeArea
  }
  const sign = base.sign && isWesternSign(base.sign) ? base.sign : undefined
  await assertAccess(user._id, type)
  const generator = GENERATORS[type]
  const wantsGeneration = base.generate !== false
  const extra = generator.extra && wantsGeneration ? generator.extra.parse(raw) : undefined
  const { doc, isNew } = await getOrGenerateForUser(user, type, base.lang ?? user.preferredLanguage, {
    extra,
    sign,
    lifeArea,
    generate: wantsGeneration,
    regenerate: Boolean(base.regenerate) && type === 'personalSummary',
  })
  return { type, isNew, content: personalDto(doc) }
}
