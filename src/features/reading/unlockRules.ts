import { createHash } from 'node:crypto'
import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { DECK_SIZE, LAYOUTS, MAX_CARD_COUNT, PERSPECTIVES, ZODIAC_KEYS, type Access, type LayoutType } from './logic'

/** Input and access rules of POST /api/readings/unlock (pure; the server part is unlock.ts). */

const LAYOUT_IDS = Object.keys(LAYOUTS) as [LayoutType, ...LayoutType[]]

export const UnlockBody = z
  .object({
    key: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/),
    locale: z.enum(LOCALES),
    layout: z.enum(LAYOUT_IDS),
    cards: z
      .array(z.object({ id: z.number().int().min(0).max(DECK_SIZE - 1), reversed: z.boolean(), position: z.string().max(40) }))
      .min(1)
      // The largest layout (astroHouses: 12); the refine below pins the exact count per layout.
      .max(MAX_CARD_COUNT),
    sun: z.enum(ZODIAC_KEYS).nullable(),
    perspective: z.enum(PERSPECTIVES),
    seed: z.number().int().min(0).max(1_000_000_000),
  })
  .superRefine((body, ctx) => {
    const positions = LAYOUTS[body.layout].positions
    const ids = body.cards.map((c) => c.id)
    if (body.cards.length !== positions.length || body.cards.some((c, i) => c.position !== positions[i]) || new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', message: 'cards_do_not_match_layout' })
    }
  })
export type UnlockInput = z.infer<typeof UnlockBody>

export const readingFingerprint = (input: Pick<UnlockInput, 'layout' | 'cards'>) =>
  createHash('sha256')
    .update(JSON.stringify([input.layout, input.cards.map((c) => [c.id, c.reversed, c.position])]))
    .digest('hex')

/** Whether the paid sections of this layout open with this access. */
export function isUnlocked(layout: LayoutType, access: Access): boolean {
  const config = LAYOUTS[layout]
  return access.extendedFeatures && (!config.isPremium || access.premiumLayout) && (!config.isSubscriptionOnly || access.subscriptionOnly)
}

