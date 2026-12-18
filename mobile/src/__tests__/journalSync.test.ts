import { ApiError } from '@/api/client';
import type { ApiErrorCode } from '@/api/client';
import type { JournalPatch, ReadingNoteDto, SavedReadingDto } from '@/api/types';
import type { JournalReading } from '@/lib/journal';
import { addPending, applyNote, confirmPending, flushPending, fromDto, legacyMoods, uploadBody } from '@/lib/journalSync';

const dto = (id: string, extra: Partial<SavedReadingDto> = {}): SavedReadingDto => ({
  id,
  topic: 'love',
  subtopic: null,
  question: null,
  layout: 'basic',
  cards: [{ cardId: 1, reversed: false, position: 'past' }],
  sunSign: null,
  moonSign: null,
  createdAt: '2026-12-01T08:00:00.000Z',
  interpretation: null,
  ...extra,
});

const codeOf = (e: unknown): ApiErrorCode => (e instanceof ApiError ? e.code : 'unknown');
const answer = (patch: JournalPatch): ReadingNoteDto => ({ note: patch.note ?? null, reflection: null, mood: patch.mood ?? null, noteUpdatedAt: '2026-12-17T10:00:00.000Z' });

describe('journal sync (mood and note of account readings)', () => {
  it('shows the server note and mood, a pending change on top', () => {
    const r = dto('a', { note: 'from the website', mood: 'calm' });
    expect(fromDto(r)).toMatchObject({ source: 'account', note: 'from the website', mood: 'calm' });
    expect(fromDto(r, { a: { mood: 'heavy' } })).toMatchObject({ note: 'from the website', mood: 'heavy' });
    expect(fromDto(r, { a: { note: null } })).toMatchObject({ note: null, mood: 'calm' });
    // Older servers without the fields, or an unknown mood.
    expect(fromDto(dto('b', { mood: 'angry' as never }))).toMatchObject({ note: null, mood: null });
  });

  it('merges pending changes and confirms only what was sent', () => {
    let p = addPending({}, 'a', { mood: 'calm' });
    p = addPending(p, 'a', { note: '  hello  ' });
    expect(p).toEqual({ a: { mood: 'calm', note: 'hello' } });
    const sent = p.a;
    // The mood changed again while the request ran: only the note is confirmed.
    p = addPending(p, 'a', { mood: 'hopeful' });
    expect(confirmPending(p, 'a', sent)).toEqual({ a: { mood: 'hopeful' } });
    expect(confirmPending({ a: sent }, 'a', sent)).toEqual({});
  });

  it('sends pending changes, keeps them while offline and drops refused or vanished ones', async () => {
    const pending = { a: { mood: 'calm' as const }, b: { note: 'x' }, gone: { mood: 'heavy' as const }, refused: { mood: 'curious' as const } };
    const patch = jest.fn(async (id: string, body: JournalPatch) => {
      if (id === 'b') throw new ApiError('offline');
      if (id === 'refused') throw new ApiError('not_found', 404);
      return answer(body);
    });
    const result = await flushPending(pending, new Set(['a', 'b', 'refused']), patch, codeOf);
    expect(patch).toHaveBeenCalledTimes(3);
    expect(patch).not.toHaveBeenCalledWith('gone', expect.anything());
    expect(result.pending).toEqual({ b: { note: 'x' } });
    expect(result.updated.a).toMatchObject({ mood: 'calm' });
  });

  it('applies the server answer to the stored readings', () => {
    const readings = applyNote([dto('a'), dto('b')], 'a', answer({ note: 'n', mood: 'unsure' }));
    expect(readings[0]).toMatchObject({ note: 'n', mood: 'unsure' });
    expect(readings[1].note).toBeUndefined();
  });

  it('uploads a device reading with its note, mood, time and interpretation id', () => {
    const local: JournalReading = {
      id: 'local:1',
      source: 'local',
      createdAt: '2026-11-30T20:00:00.000Z',
      layout: 'basic',
      topic: 'general',
      question: 'What now?',
      cards: [{ cardId: 3, reversed: true, position: 'past' }],
      note: ' my note ',
      mood: 'hopeful',
      interpretation: null,
      interpretationId: 'f'.repeat(64),
    };
    expect(uploadBody(local)).toEqual({
      topic: 'general',
      question: 'What now?',
      layout: 'basic',
      cards: [{ cardId: 3, reversed: true, position: 'past' }],
      interpretationId: 'f'.repeat(64),
      note: 'my note',
      mood: 'hopeful',
      createdAt: '2026-11-30T20:00:00.000Z',
    });
  });

  it('takes over the device-only moods of app 0.1 (not its notes, which the server has)', () => {
    expect(legacyMoods({ a: { mood: 'calm' }, b: { mood: 'nope' }, 'local:c': { mood: 'calm' }, d: {} })).toEqual({ a: { mood: 'calm' } });
    expect(legacyMoods(null)).toEqual({});
  });
});
