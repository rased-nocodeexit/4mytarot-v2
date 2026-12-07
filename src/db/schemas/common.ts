import { ObjectId } from 'mongodb'
import { z } from 'zod'
import { LOCALES } from '@/routes/locales'

export const objectId = z.instanceof(ObjectId)
export const locale = z.enum(LOCALES)

export const WESTERN_SIGN_KEYS = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const
export const westernSign = z.enum(WESTERN_SIGN_KEYS)

/** Money is stored as integer minor units (cents) with an ISO currency code. */
export const money = z.object({
  amount: z.number().int(),
  currency: z.string().length(3).toLowerCase(),
})

/** Tarot card: id 0–77 in v1 deck order (0–21 Major Arcana, then wands, cups, swords, pentacles). */
export const cardId = z.number().int().min(0).max(77)
export const drawnCard = z.object({ cardId, reversed: z.boolean() })

export const timestamps = {
  createdAt: z.date(),
  updatedAt: z.date(),
}

/**
 * The v1 Postgres key, kept so migrations are idempotent and old references resolve: the row's
 * UUID, or for rows v1 kept elsewhere / without an id a composite key —
 * "<v1 table>:<uuid>" (personal AI content from twelve tables) and "<coupon uuid>:<checkout
 * session>" (coupon redemptions). See scripts/migrate/accounts.ts.
 */
export const legacyId = z.union([z.uuid(), z.string().regex(/^[a-z_]+:[0-9a-f-]{36}$/), z.string().regex(/^[0-9a-f-]{36}:[A-Za-z0-9_]+$/)]).optional()
