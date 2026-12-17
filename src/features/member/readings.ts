import 'server-only'
import { z } from 'zod'
import type { SavedReading } from '@/db/schemas/readings'
import { moodValue, noteFields, noteText } from '@/features/journal/noteRules'
import { toInterpretationDto } from '@/features/reading/interpretationRules'
import { WESTERN_SIGNS, type WesternSign } from '@/routes/astro'

/** Saved readings (v1 saved_readings / useSavedReadings) — validation and browser shape. */
const signOrNull = z
  .string()
  .nullable()
  .optional()
  .transform((v): WesternSign | null => (v && (WESTERN_SIGNS as readonly string[]).includes(v) ? (v as WesternSign) : null))

export const SaveReadingBody = z.object({
  topic: z.string().trim().min(1).max(120),
  subtopic: z.string().trim().max(120).nullable().optional().transform((v) => v || null),
  question: z.string().trim().max(500).nullable().optional().transform((v) => v || null),
  layout: z.string().trim().min(1).max(60),
  cards: z
    .array(z.object({ cardId: z.number().int().min(0).max(77), reversed: z.boolean(), position: z.string().max(120) }))
    .min(1)
    .max(20),
  sunSign: signOrNull,
  moonSign: signOrNull,
  /** Id of the personal interpretation shown with it (POST /api/readings/interpretation); the text is taken from the server's cache. */
  interpretationId: z.string().regex(/^[a-f0-9]{64}$/).nullable().optional(),
  /** Journal fields sent along when the app uploads a reading from its device journal. */
  note: noteText.optional(),
  mood: moodValue.optional(),
  /** When the reading was drawn (device journal upload); see readingCreatedAt. */
  createdAt: z.iso.datetime({ offset: true }).nullable().optional(),
})

export function readingDto(r: SavedReading) {
  return {
    id: r._id.toHexString(),
    topic: r.topic,
    subtopic: r.subtopic,
    question: r.question,
    layout: r.layout,
    cards: r.cards.map((c) => ({ cardId: c.cardId, reversed: c.reversed, position: c.position })),
    sunSign: r.sunSign,
    moonSign: r.moonSign,
    createdAt: r.createdAt.toISOString(),
    interpretation: r.interpretation ? toInterpretationDto(r.interpretation) : null,
    // Journal: the same note and mood in the app and on the website.
    ...noteFields(r),
  }
}
