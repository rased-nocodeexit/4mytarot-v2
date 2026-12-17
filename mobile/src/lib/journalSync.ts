/**
 * Journal sync with the account (pure; storage and React are in src/state/journal.tsx).
 *
 * - Account readings: note and mood live on the server (GET /api/readings returns them, the
 *   website shows the same note). A change is kept as "pending" on the device until the
 *   server has it, so it survives being offline and an app restart; the pending value is
 *   shown over the server's until then.
 * - Device readings (drawn signed out) stay on the device; after sign-in the app offers to
 *   upload them to the account (with note, mood and the time they were drawn).
 */
import type { ApiErrorCode } from '@/api/client';
import type { JournalPatch, ReadingNoteDto, SaveReadingBody, SavedReadingDto } from '@/api/types';

import { cleanNote, isMood, type JournalReading, type Mood } from './journal';

/** A journal change: note, mood and the later reflection (PATCH /api/readings/[id]). */
export type SyncPatch = JournalPatch & { reflection?: string | null };

/** Changes not yet confirmed by the server, per account reading id. */
export type Pending = Record<string, SyncPatch>;

/** Errors after which a change is kept and sent again later (no connection, server trouble). */
const RETRYABLE = new Set<ApiErrorCode>(['offline', 'timeout', 'network', 'server_error', 'rate_limited', 'unknown']);
export const isRetryable = (code: ApiErrorCode) => RETRYABLE.has(code);

/** An account reading as the journal shows it: the server's fields, a pending change on top. */
export function fromDto(dto: SavedReadingDto, pending: Pending = {}): JournalReading {
  const change = pending[dto.id] ?? {};
  const serverMood = isMood(dto.mood) ? dto.mood : null;
  return {
    id: dto.id,
    source: 'account',
    createdAt: dto.createdAt,
    layout: dto.layout,
    topic: dto.topic,
    subtopic: dto.subtopic ?? null,
    question: dto.question,
    cards: dto.cards,
    sunSign: dto.sunSign ?? null,
    moonSign: dto.moonSign ?? null,
    note: change.note !== undefined ? change.note : (dto.note ?? null),
    reflection: change.reflection !== undefined ? change.reflection : (dto.reflection ?? null),
    mood: change.mood !== undefined ? change.mood : serverMood,
    interpretation: dto.interpretation,
  };
}

/** Adds a change to the pending ones (a later change of the same field wins). */
export function addPending(pending: Pending, id: string, patch: SyncPatch): Pending {
  const next: SyncPatch = { ...pending[id] };
  if (patch.note !== undefined) next.note = cleanNote(patch.note);
  if (patch.reflection !== undefined) next.reflection = cleanNote(patch.reflection);
  if (patch.mood !== undefined) next.mood = patch.mood;
  return { ...pending, [id]: next };
}

/** Removes what the server confirmed, unless that field changed again meanwhile. */
export function confirmPending(pending: Pending, id: string, sent: SyncPatch): Pending {
  const current = pending[id];
  if (!current) return pending;
  const rest: SyncPatch = { ...current };
  if (sent.note !== undefined && rest.note === sent.note) delete rest.note;
  if (sent.reflection !== undefined && rest.reflection === sent.reflection) delete rest.reflection;
  if (sent.mood !== undefined && rest.mood === sent.mood) delete rest.mood;
  const { [id]: _done, ...others } = pending;
  return Object.keys(rest).length ? { ...others, [id]: rest } : others;
}

/** Applies a server answer (PATCH) to the stored account readings. */
export function applyNote(readings: SavedReadingDto[], id: string, note: ReadingNoteDto): SavedReadingDto[] {
  return readings.map((r) =>
    r.id === id ? { ...r, note: note.note, reflection: note.reflection, mood: note.mood ?? r.mood ?? null, noteUpdatedAt: note.noteUpdatedAt } : r,
  );
}

export interface FlushResult {
  pending: Pending;
  /** Server answers for the readings whose change went through. */
  updated: Record<string, ReadingNoteDto>;
}

/**
 * Sends every pending change of the readings the account has (`knownIds`). Changes for
 * readings that are gone (deleted on the website) or refused by the server are dropped;
 * retryable failures stay pending. Never throws.
 */
export async function flushPending(
  pending: Pending,
  knownIds: ReadonlySet<string>,
  patch: (id: string, body: SyncPatch) => Promise<ReadingNoteDto>,
  errorCode: (e: unknown) => ApiErrorCode,
): Promise<FlushResult> {
  let next = pending;
  const updated: Record<string, ReadingNoteDto> = {};
  for (const [id, change] of Object.entries(pending)) {
    if (!knownIds.has(id) || Object.keys(change).length === 0) {
      const { [id]: _gone, ...rest } = next;
      next = rest;
      continue;
    }
    try {
      updated[id] = await patch(id, change);
      next = confirmPending(next, id, change);
    } catch (e) {
      if (!isRetryable(errorCode(e))) {
        const { [id]: _refused, ...rest } = next;
        next = rest;
      }
    }
  }
  return { pending: next, updated };
}

/** POST /api/readings body for a reading kept on the device. */
export function uploadBody(reading: JournalReading & { interpretationId?: string | null }): SaveReadingBody {
  return {
    topic: reading.topic,
    ...(reading.subtopic ? { subtopic: reading.subtopic } : {}),
    question: reading.question,
    layout: reading.layout,
    cards: reading.cards,
    // The reading flow's signs (POST /api/readings accepts them like the website's save body).
    ...(reading.sunSign || reading.moonSign ? ({ sunSign: reading.sunSign ?? null, moonSign: reading.moonSign ?? null } as object) : {}),
    interpretationId: reading.interpretationId ?? null,
    note: cleanNote(reading.note),
    mood: reading.mood,
    createdAt: reading.createdAt,
  };
}

/** Moods kept on the device only by app version 0.1 (before the API had them): sent once after the update. */
export function legacyMoods(meta: Record<string, { mood?: unknown }> | null | undefined): Pending {
  const out: Pending = {};
  for (const [id, entry] of Object.entries(meta ?? {})) {
    if (!id.startsWith('local:') && isMood(entry?.mood)) out[id] = { mood: entry.mood as Mood };
  }
  return out;
}
