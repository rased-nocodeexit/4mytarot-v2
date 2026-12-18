import { ObjectId } from 'mongodb'
import { describe, expect, it, vi } from 'vitest'
import { NoteBody, noteFields, noteUpdate, readingCreatedAt, READING_MOODS } from './noteRules'

vi.mock('server-only', () => ({}))

describe('journal note rules', () => {
  it('accepts note, reflection and mood alone or together', () => {
    expect(NoteBody.parse({ mood: 'calm' })).toEqual({ mood: 'calm' })
    expect(NoteBody.parse({ mood: null })).toEqual({ mood: null })
    expect(NoteBody.parse({ note: '  Hi\r\nthere ', mood: 'heavy' })).toEqual({ note: 'Hi\nthere', mood: 'heavy' })
    expect(NoteBody.parse({ reflection: '' })).toEqual({ reflection: null })
  })

  it('refuses unknown moods, unknown fields, empty bodies and long notes', () => {
    expect(NoteBody.safeParse({ mood: 'angry' }).success).toBe(false)
    expect(NoteBody.safeParse({ mood: 'calm', extra: 1 }).success).toBe(false)
    expect(NoteBody.safeParse({}).success).toBe(false)
    expect(NoteBody.safeParse({ note: 'x'.repeat(2001) }).success).toBe(false)
  })

  it('sets only the fields sent', () => {
    const now = new Date('2026-12-17T10:00:00Z')
    expect(noteUpdate({ mood: 'hopeful' }, now)).toEqual({ mood: 'hopeful', noteUpdatedAt: now })
    expect(noteUpdate({ note: null, mood: null }, now)).toEqual({ note: null, mood: null, noteUpdatedAt: now })
  })

  it('shows missing fields as null (older rows)', () => {
    expect(noteFields({})).toEqual({ note: null, reflection: null, mood: null, noteUpdatedAt: null })
    expect(noteFields({ note: 'n', mood: 'curious', noteUpdatedAt: new Date('2026-01-02T03:04:05Z') })).toEqual({
      note: 'n',
      reflection: null,
      mood: 'curious',
      noteUpdatedAt: '2026-01-02T03:04:05.000Z',
    })
  })

  it('keeps the device time of an uploaded reading only when plausible', () => {
    const now = new Date('2026-12-17T10:00:00Z')
    expect(readingCreatedAt(undefined, now)).toBe(now)
    expect(readingCreatedAt('2026-12-01T08:00:00+01:00', now).toISOString()).toBe('2026-12-01T07:00:00.000Z')
    expect(readingCreatedAt('2027-01-01T00:00:00Z', now)).toBe(now)
    expect(readingCreatedAt('2015-01-01T00:00:00Z', now)).toBe(now)
    expect(readingCreatedAt('nonsense', now)).toBe(now)
  })

  it('has the moods of the app journal', () => {
    // mobile/src/lib/journal.ts MOODS must stay identical.
    expect([...READING_MOODS]).toEqual(['calm', 'hopeful', 'curious', 'unsure', 'heavy'])
  })
})

describe('saved reading body and DTO', () => {
  it('takes note, mood and createdAt for an upload and returns them', async () => {
    const { SaveReadingBody, readingDto } = await import('@/features/member/readings')
    const body = SaveReadingBody.parse({
      topic: 'love',
      layout: 'basic',
      cards: [{ cardId: 1, reversed: false, position: 'past' }],
      note: ' A note ',
      mood: 'unsure',
      createdAt: '2026-12-01T08:00:00.000Z',
    })
    expect(body).toMatchObject({ note: 'A note', mood: 'unsure', createdAt: '2026-12-01T08:00:00.000Z' })
    expect(SaveReadingBody.safeParse({ ...body, mood: 'sad' }).success).toBe(false)

    const dto = readingDto({
      _id: new ObjectId(),
      userId: new ObjectId(),
      topic: 'love',
      subtopic: null,
      question: null,
      layout: 'basic',
      cards: [{ cardId: 1, reversed: false, position: 'past' }],
      sunSign: null,
      moonSign: null,
      createdAt: new Date('2026-12-01T08:00:00Z'),
      note: 'A note',
      mood: 'unsure',
    })
    expect(dto).toMatchObject({ note: 'A note', reflection: null, mood: 'unsure', noteUpdatedAt: null })
  })
})
