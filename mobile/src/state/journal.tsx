import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { api, type ApiErrorCode, isApiError } from '@/api';
import type { SaveReadingBody, SavedReadingDto } from '@/api/types';
import type { DailyCard } from '@/lib/daily';
import { cleanNote, recurringCards, sortReadings, type JournalReading, type Mood, type RecurringCard } from '@/lib/journal';
import { addPending, applyNote, confirmPending, flushPending, fromDto, isRetryable, legacyMoods, uploadBody, type Pending, type SyncPatch } from '@/lib/journalSync';
import { randomId } from '@/lib/random';

import { useAuth } from './auth';

const LOCAL_KEY = 'journal.local.v1';
/** Note / mood changes of account readings the server has not confirmed yet (journalSync.ts). */
const PENDING_KEY = 'journal.pending.v1';
/** App 0.1 kept moods of account readings here (the API had no mood then): migrated once. */
const LEGACY_META_KEY = 'journal.meta.v1';
/** Accounts that answered "keep on this device" to the upload offer. */
const UPLOAD_DISMISSED_KEY = 'journal.uploadDismissed.v1';
const DAILY_KEY = 'journal.daily.v1';
const DAILY_KEEP = 400;

const codeOf = (e: unknown): ApiErrorCode => (isApiError(e) ? e.code : 'unknown');

interface JournalContextValue {
  readings: JournalReading[];
  accountState: 'idle' | 'loading' | 'ready' | 'error';
  accountError: ApiErrorCode | null;
  dailyCards: DailyCard[];
  recurring: RecurringCard[];
  refresh: () => Promise<void>;
  /** Saves to the account when signed in, else on the device. Returns the journal id. */
  save: (body: SaveBody) => Promise<{ id: string; source: JournalReading['source'] }>;
  /** 'synced' when the server has it (or a device reading), 'queued' when it is sent later (offline). */
  setNote: (id: string, note: string | null) => Promise<'synced' | 'queued'>;
  setMood: (id: string, mood: Mood | null) => Promise<'synced' | 'queued'>;
  /** The later reflection ("How did it turn out?"), same field as on the website. */
  setReflection: (id: string, reflection: string | null) => Promise<'synced' | 'queued'>;
  remove: (id: string) => Promise<void>;
  /** Keeps the day's card on the device; signed in it is also recorded in the account unless `record` is false (the caller already did). */
  logDaily: (card: DailyCard, options?: { record?: boolean }) => Promise<void>;
  /** Number of device readings to offer for upload (signed in, offer not dismissed for this account). */
  uploadOffer: number;
  /** Moves the device readings into the account; resolves with how many went through. */
  uploadLocal: () => Promise<{ uploaded: number; failed: number }>;
  dismissUpload: () => Promise<void>;
}

/** What a reading is saved with: the save body of the result (with its signs) and the personal interpretation. */
export type SaveBody = SaveReadingBody & { sunSign?: string | null; moonSign?: string | null; interpretation?: JournalReading['interpretation'] };

const JournalContext = createContext<JournalContextValue | null>(null);

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function JournalProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const [local, setLocal] = useState<JournalReading[]>([]);
  const [pending, setPendingState] = useState<Pending>({});
  const [dismissed, setDismissed] = useState<string[]>([]);
  // Account readings with the account they belong to (another sign-in never sees them).
  const [account, setAccount] = useState<{ userId: string; readings: SavedReadingDto[] }>({ userId: '', readings: [] });
  const [accountState, setAccountState] = useState<JournalContextValue['accountState']>('idle');
  const [accountError, setAccountError] = useState<ApiErrorCode | null>(null);
  const [dailyCards, setDailyCards] = useState<DailyCard[]>([]);
  const [loaded, setLoaded] = useState(false);
  // Latest values for the async writers.
  const store = useRef({ local, pending, dailyCards });

  useEffect(() => {
    (async () => {
      const [l, p, legacy, d, dis] = await Promise.all([
        readJson<JournalReading[]>(LOCAL_KEY, []),
        readJson<Pending>(PENDING_KEY, {}),
        readJson<Record<string, { mood?: unknown }> | null>(LEGACY_META_KEY, null),
        readJson<DailyCard[]>(DAILY_KEY, []),
        readJson<string[]>(UPLOAD_DISMISSED_KEY, []),
      ]);
      let nextPending = p;
      if (legacy) {
        // Moods of app 0.1 go to the server with the next sync (a newer pending change wins).
        nextPending = { ...legacyMoods(legacy), ...p };
        await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(nextPending));
        await AsyncStorage.removeItem(LEGACY_META_KEY);
      }
      store.current = { local: l, pending: nextPending, dailyCards: d };
      setLocal(l);
      setPendingState(nextPending);
      setDailyCards(d);
      setDismissed(dis);
      setLoaded(true);
    })();
  }, []);

  const writeLocal = useCallback(async (next: JournalReading[]) => {
    store.current.local = next;
    setLocal(next);
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(next));
  }, []);

  const writePending = useCallback(async (next: Pending) => {
    store.current.pending = next;
    setPendingState(next);
    await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(next));
  }, []);

  const userId = status === 'signedIn' ? (user?.id ?? '') : '';

  const load = useCallback(
    async (forUser: string) => {
      try {
        const res = await api.readings();
        let readings = res.readings;
        // Changes made offline (or moods of app 0.1) go to the server now.
        const sent = store.current.pending;
        if (Object.keys(sent).length) {
          const result = await flushPending(sent, new Set(readings.map((r) => r.id)), api.updateJournal, codeOf);
          for (const [id, note] of Object.entries(result.updated)) readings = applyNote(readings, id, note);
          // Drop what went through or was refused; keep what changed again while the requests ran.
          let next = store.current.pending;
          for (const id of Object.keys(sent)) {
            if (!(id in result.pending)) next = confirmPending(next, id, sent[id]);
          }
          await writePending(next);
        }
        setAccount({ userId: forUser, readings });
        setAccountState('ready');
        setAccountError(null);
      } catch (e) {
        setAccountState('error');
        setAccountError(codeOf(e));
      }
    },
    [writePending],
  );

  useEffect(() => {
    if (userId && loaded) void load(userId);
  }, [userId, loaded, load]);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setAccountState('loading');
    await load(userId);
  }, [userId, load]);

  const readings = useMemo(
    () => sortReadings([...local, ...(userId && account.userId === userId ? account.readings.map((dto) => fromDto(dto, pending)) : [])]),
    [local, account, pending, userId],
  );

  const save = useCallback<JournalContextValue['save']>(
    async (body) => {
      const { interpretation, ...rest } = body;
      if (status === 'signedIn') {
        const { id } = await api.saveReading(rest as SaveReadingBody);
        await refresh();
        return { id, source: 'account' };
      }
      const reading: JournalReading = {
        id: `local:${randomId()}`,
        source: 'local',
        createdAt: new Date().toISOString(),
        layout: rest.layout,
        topic: rest.topic,
        subtopic: rest.subtopic ?? null,
        question: rest.question ?? null,
        cards: rest.cards,
        sunSign: rest.sunSign ?? null,
        moonSign: rest.moonSign ?? null,
        note: null,
        reflection: null,
        mood: null,
        interpretation: interpretation ?? null,
        interpretationId: rest.interpretationId ?? null,
      };
      await writeLocal([reading, ...store.current.local]);
      return { id: reading.id, source: 'local' };
    },
    [status, refresh, writeLocal],
  );

  /** Account reading: kept as pending and sent at once; stays pending ('queued') while offline. */
  const syncAccount = useCallback(
    async (id: string, patch: SyncPatch): Promise<'synced' | 'queued'> => {
      await writePending(addPending(store.current.pending, id, patch));
      const sent = store.current.pending[id];
      try {
        const note = await api.updateJournal(id, sent);
        setAccount((prev) => ({ ...prev, readings: applyNote(prev.readings, id, note) }));
        await writePending(confirmPending(store.current.pending, id, sent));
        return 'synced';
      } catch (e) {
        if (isRetryable(codeOf(e))) return 'queued';
        // Refused (e.g. the reading was deleted on the website): drop the change, show the error.
        await writePending(confirmPending(store.current.pending, id, sent));
        throw e;
      }
    },
    [writePending],
  );

  const setNote = useCallback(
    async (id: string, value: string | null) => {
      const note = cleanNote(value);
      if (id.startsWith('local:')) {
        await writeLocal(store.current.local.map((r) => (r.id === id ? { ...r, note } : r)));
        return 'synced' as const;
      }
      return syncAccount(id, { note });
    },
    [writeLocal, syncAccount],
  );

  const setMood = useCallback(
    async (id: string, mood: Mood | null) => {
      if (id.startsWith('local:')) {
        await writeLocal(store.current.local.map((r) => (r.id === id ? { ...r, mood } : r)));
        return 'synced' as const;
      }
      return syncAccount(id, { mood });
    },
    [writeLocal, syncAccount],
  );

  const setReflection = useCallback(
    async (id: string, value: string | null) => {
      const reflection = cleanNote(value);
      if (id.startsWith('local:')) {
        await writeLocal(store.current.local.map((r) => (r.id === id ? { ...r, reflection } : r)));
        return 'synced' as const;
      }
      return syncAccount(id, { reflection });
    },
    [writeLocal, syncAccount],
  );

  const remove = useCallback(
    async (id: string) => {
      if (id.startsWith('local:')) {
        await writeLocal(store.current.local.filter((r) => r.id !== id));
        return;
      }
      await api.deleteReading(id);
      const { [id]: _removed, ...rest } = store.current.pending;
      await writePending(rest);
      setAccount((prev) => ({ ...prev, readings: prev.readings.filter((r) => r.id !== id) }));
    },
    [writeLocal, writePending],
  );

  const uploadLocal = useCallback(async () => {
    let uploaded = 0;
    let failed = 0;
    // Oldest first, so the account keeps the order they were drawn in.
    for (const reading of [...store.current.local].reverse()) {
      try {
        const { id } = await api.saveReading(uploadBody(reading));
        // The reflection is not part of the save body: sent right after (best effort).
        if (reading.reflection) await api.updateJournal(id, { reflection: reading.reflection } as SyncPatch).catch(() => undefined);
        await writeLocal(store.current.local.filter((r) => r.id !== reading.id));
        uploaded += 1;
      } catch {
        failed += 1;
      }
    }
    if (uploaded) await refresh();
    return { uploaded, failed };
  }, [writeLocal, refresh]);

  const dismissUpload = useCallback(async () => {
    if (!userId) return;
    const next = [...new Set([...dismissed, userId])];
    setDismissed(next);
    await AsyncStorage.setItem(UPLOAD_DISMISSED_KEY, JSON.stringify(next));
  }, [dismissed, userId]);

  const uploadOffer = userId && !dismissed.includes(userId) ? local.length : 0;

  const logDaily = useCallback(
    async (card: DailyCard, options?: { record?: boolean }) => {
      if (store.current.dailyCards.some((d) => d.day === card.day)) return;
      const next = [card, ...store.current.dailyCards].slice(0, DAILY_KEEP);
      store.current.dailyCards = next;
      setDailyCards(next);
      await AsyncStorage.setItem(DAILY_KEY, JSON.stringify(next));
      // The account's daily-card log (streak, monthly mirror on the website); best effort.
      if (status === 'signedIn' && options?.record !== false) api.recordDailyCard(card.cardId, card.reversed).catch(() => undefined);
    },
    [status],
  );

  const recurring = useMemo(() => recurringCards(readings, dailyCards), [readings, dailyCards]);

  const value = useMemo(
    () => ({
      readings,
      accountState,
      accountError,
      dailyCards,
      recurring,
      refresh,
      save,
      setNote,
      setMood,
      setReflection,
      remove,
      logDaily,
      uploadOffer,
      uploadLocal,
      dismissUpload,
    }),
    [readings, accountState, accountError, dailyCards, recurring, refresh, save, setNote, setMood, setReflection, remove, logDaily, uploadOffer, uploadLocal, dismissUpload],
  );
  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>;
}

export function useJournal(): JournalContextValue {
  const value = useContext(JournalContext);
  if (!value) throw new Error('useJournal outside JournalProvider');
  return value;
}
