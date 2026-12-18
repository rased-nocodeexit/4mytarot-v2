import { z } from 'zod'
import { READING_MOODS, type ReadingMood } from '@/db/schemas/readings'

/**
 * Journal fields of a saved reading (pure, shared by PATCH /api/readings/:id, POST
 * /api/readings and the reading DTO): the private note, the later reflection and the mood
 * the app lets the user pick. Website and app read and write the same fields.
 */

export { READING_MOODS, type ReadingMood }

export const NOTE_MAX = 2000
// Control characters other than tab / line feed / carriage return never belong in a note.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g

export const noteText = z
  .string()
  .max(NOTE_MAX * 2)
  .nullable()
  .transform((v) => (v === null ? null : v.replace(CONTROL, '').replace(/\r\n?/g, '\n').trim() || null))
  .refine((v) => v === null || v.length <= NOTE_MAX, { message: 'too_long' })

export const moodValue = z.enum(READING_MOODS).nullable()

/** PATCH /api/readings/:id body: any of the fields; null / "" clears note and reflection, null clears the mood. */
export const NoteBody = z
  .strictObject({ note: noteText.optional(), reflection: noteText.optional(), mood: moodValue.optional() })
  .refine((b) => b.note !== undefined || b.reflection !== undefined || b.mood !== undefined, { message: 'empty' })
export type NoteInput = z.infer<typeof NoteBody>

/** The journal fields as the browser and the app see them. */
export function noteFields(r: { note?: string | null; reflection?: string | null; mood?: ReadingMood | null; noteUpdatedAt?: Date | null }) {
  return {
    note: r.note ?? null,
    reflection: r.reflection ?? null,
    mood: r.mood ?? null,
    noteUpdatedAt: r.noteUpdatedAt ? r.noteUpdatedAt.toISOString() : null,
  }
}

/** The $set of a note update: only the fields sent, plus the time of the change. */
export function noteUpdate(body: NoteInput, now: Date) {
  const set: { note?: string | null; reflection?: string | null; mood?: ReadingMood | null; noteUpdatedAt: Date } = { noteUpdatedAt: now }
  if (body.note !== undefined) set.note = body.note
  if (body.reflection !== undefined) set.reflection = body.reflection
  if (body.mood !== undefined) set.mood = body.mood
  return set
}

/** Oldest creation time a reading uploaded from the app's device journal may keep. */
const IMPORT_MAX_AGE_MS = 5 * 365 * 24 * 3600 * 1000

/**
 * Creation time of a saved reading: now, or the time the app recorded on the device for a
 * reading drawn signed out and uploaded later (only within the last five years, never in
 * the future).
 */
export function readingCreatedAt(requested: string | null | undefined, now: Date): Date {
  if (!requested) return now
  const t = Date.parse(requested)
  if (!Number.isFinite(t) || t > now.getTime() || t < now.getTime() - IMPORT_MAX_AGE_MS) return now
  return new Date(t)
}
