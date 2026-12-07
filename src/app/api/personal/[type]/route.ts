import { z } from 'zod'
import { GENERATORS } from '@/features/personal/generators/index'
import type { PersonalContentType } from '@/features/personal/generators/types'
import { localeSchema, personalError } from '@/features/personal/http'
import { assertAccess, getOrGenerateForUser, toRow } from '@/features/personal/server'
import { requireUser } from '@/server/auth/guards'
import { assertSameOrigin, noStore, readJson } from '@/server/http'

/** URL slug → content type (the dashboard cards; horoscopes have their own GET routes). */
const SLUGS: Record<string, PersonalContentType> = {
  'daily-tarot-astro-fusion': 'dailyTarotAstroFusion',
  'morning-impulse': 'morningImpulse',
  'weekly-energy': 'weeklyEnergy',
  'weekly-impulse': 'weeklyImpulse',
  'monthly-message': 'monthlyMessage',
  'monthly-outlook': 'monthlyOutlook',
  'annual-reading': 'annualReading',
  'personal-summary': 'personalSummary',
}

const Base = z.object({
  locale: localeSchema.optional(),
  /** false = only read the stored content (v1 cards that generate on a button click). */
  generate: z.boolean().optional(),
  /** Replace the stored content of the period (v1 personal summary refresh). */
  regenerate: z.boolean().optional(),
})

/**
 * POST /api/personal/:type  { locale, generate?, regenerate?, ...extra }
 *   → { content: v1 row | null, isNew }
 * Port of the v1 generate-* edge functions: stored content of the current period, or one
 * AI generation (rate-limited) that is stored and reused.
 */
export async function POST(request: Request, ctx: RouteContext<'/api/personal/[type]'>) {
  try {
    assertSameOrigin(request)
    const { type: slug } = await ctx.params
    const type = SLUGS[slug]
    if (!type) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    const user = await requireUser()
    const raw = await readJson(request)
    const base = Base.parse(raw)
    await assertAccess(user._id, type)
    const generator = GENERATORS[type]
    const wantsGeneration = base.generate !== false
    // Extras are only needed (and validated) when something is generated.
    const extra = generator.extra && wantsGeneration ? generator.extra.parse(raw) : undefined
    const regenerate = Boolean(base.regenerate) && type === 'personalSummary'
    const { doc, isNew } = await getOrGenerateForUser(user, type, base.locale ?? user.preferredLanguage, {
      extra,
      generate: wantsGeneration,
      regenerate,
    })
    return Response.json({ content: doc ? toRow(doc) : null, isNew }, { headers: noStore })
  } catch (error) {
    return personalError(error)
  }
}
