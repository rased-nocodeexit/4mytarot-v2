import 'server-only'
import { getCardTranslation, loadTarotTranslations } from '@core/data/tarotTranslations'
import { NO_ACCESS } from '@/features/reading/logic'
import { unlockReading } from '@/features/reading/unlock'
import type { User } from '@/db/schemas/users'
import { buildReadingResult, type ReadingResult, type ReadingResultInput } from './readingResult'
import { appRaw } from './translate'

/**
 * The result of one drawn reading for the app. Signed in (bearer): the website's unlock
 * (src/features/reading/unlock.ts) decides the access for (user, key) and uses a single-reading
 * credit at most once per key and cards; anonymous: no access (free sections only).
 */
export async function readingResultFor(user: Pick<User, '_id'> | null, input: ReadingResultInput): Promise<ReadingResult> {
  const unlock = user
    ? await unlockReading(user._id, {
        key: input.key,
        locale: input.lang,
        layout: input.layout,
        cards: input.cards,
        sun: input.sun,
        perspective: input.perspective,
        seed: input.seed,
      })
    : null
  const [raw] = await Promise.all([appRaw(input.lang), loadTarotTranslations(input.lang)])
  return buildReadingResult(input, {
    raw,
    card: (id) => getCardTranslation(id, input.lang),
    access: unlock?.access ?? NO_ACCESS,
    unlocked: unlock?.unlocked ?? false,
    premium: unlock?.premium ?? null,
  })
}
