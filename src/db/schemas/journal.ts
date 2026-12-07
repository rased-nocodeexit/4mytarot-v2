/** Reading journal (new in v2): one daily-card draw per user and Zurich day, the source of the streak and the monthly mirror. */
import { z } from 'zod'
import { cardId, objectId } from './common'

export const dailyCardDrawSchema = z.object({
  _id: objectId,
  userId: objectId,
  /** Europe/Zurich calendar day (features/personal/period.ts dayKey), YYYY-MM-DD. */
  day: z.iso.date(),
  cardId,
  reversed: z.boolean(),
  createdAt: z.date(),
})

export type DailyCardDraw = z.infer<typeof dailyCardDrawSchema>
