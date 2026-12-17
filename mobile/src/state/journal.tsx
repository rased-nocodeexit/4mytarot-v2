import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { api, type ApiErrorCode, isApiError } from '@/api';
import type { SaveReadingBody, SavedReadingDto } from '@/api/types';
import type { DailyCard } from '@/lib/daily';
import { cleanNote, recurringCards, sortReadings, type JournalReading, type Mood, type RecurringCard } from '@/lib/journal';
import { randomId } from '@/lib/random';

import { useAuth } from './auth';

const LOCAL_KEY = 'journal.local.v1';
/** Note and mood of account readings (the API keeps notes, not moods; GET does not return notes yet). */
const META_KEY = 'journal.meta.v1';
const DAILY_KEY = 'journal.daily.v1';
const DAILY_KEEP = 400;

type Meta = Record<string, { note?: string | null; mood?: Mood | null }>;

interface JournalContextValue {
  readings: JournalReading[];
  accountState: 'idle' | 'loading' | 'ready' | 'error';
  accountError: ApiErrorCode | null;
  dailyCards: DailyCard[];
  recurring: RecurringCard[];
  refresh: () => Promise<void>;
  /** Saves to the account when signed in, else on the device. Returns the journal id. */
  save: (body: SaveReadingBody & { interpretation?: JournalReading['interpretation'] }) => Promise<{ id: string; source: JournalReading['source'] }>;
  setNote: (id: string, note: string | null) => Promise<void>;
  setMood: (id: string, mood: Mood | null) => Promise<void>;
  remove: (id: string) => Promise<void>;
  logDaily: (card: DailyCard) => Promise<void>;
}

const JournalContext = createContext<JournalContextValue | null>(null);

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const fromDto = (dto: SavedReadingDto, meta: Meta): JournalReading => ({
  id: dto.id,
  source: 'account',
  createdAt: dto.createdAt,
  layout: dto.layout,
  topic: dto.topic,
  question: dto.question,
  cards: dto.cards,
  note: dto.note ?? meta[dto.id]?.note ?? null,
  mood: meta[dto.id]?.mood ?? null,
  interpretation: dto.interpretation,
});

export function JournalProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const [local, setLocal] = useState<JournalReading[]>([]);
  const [meta, setMeta] = useState<Meta>({});
  // Account readings with the account they belong to (another sign-in never sees them).
  const [account, setAccount] = useState<{ userId: string; readings: SavedReadingDto[] }>({ userId: '', readings: [] });
  const [accountState, setAccountState] = useState<JournalContextValue['accountState']>('idle');
  const [accountError, setAccountError] = useState<ApiErrorCode | null>(null);
  const [dailyCards, setDailyCards] = useState<DailyCard[]>([]);
  // Latest values for the async writers.
  const store = useRef({ local, meta, dailyCards });

  useEffect(() => {
    (async () => {
      const [l, m, d] = await Promise.all([
        readJson<JournalReading[]>(LOCAL_KEY, []),
        readJson<Meta>(META_KEY, {}),
        readJson<DailyCard[]>(DAILY_KEY, []),
      ]);
      store.current = { local: l, meta: m, dailyCards: d };
      setLocal(l);
      setMeta(m);
      setDailyCards(d);
    })();
  }, []);

  const writeLocal = useCallback(async (next: JournalReading[]) => {
    store.current.local = next;
    setLocal(next);
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(next));
  }, []);

  const writeMeta = useCallback(async (next: Meta) => {
    store.current.meta = next;
    setMeta(next);
    await AsyncStorage.setItem(META_KEY, JSON.stringify(next));
  }, []);

  const userId = status === 'signedIn' ? (user?.id ?? '') : '';

  const load = useCallback(
    (forUser: string) =>
      api.readings().then(
        (res) => {
          setAccount({ userId: forUser, readings: res.readings });
          setAccountState('ready');
          setAccountError(null);
        },
        (e: unknown) => {
          setAccountState('error');
          setAccountError(isApiError(e) ? e.code : 'unknown');
        },
      ),
    [],
  );

  useEffect(() => {
    if (userId) void load(userId);
  }, [userId, load]);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setAccountState('loading');
    await load(userId);
  }, [userId, load]);

  const readings = useMemo(
    () => sortReadings([...local, ...(userId && account.userId === userId ? account.readings.map((dto) => fromDto(dto, meta)) : [])]),
    [local, account, meta, userId],
  );

  const save = useCallback<JournalContextValue['save']>(
    async (body) => {
      const { interpretation, ...rest } = body;
      if (status === 'signedIn') {
        const { id } = await api.saveReading(rest);
        await refresh();
        return { id, source: 'account' };
      }
      const reading: JournalReading = {
        id: `local:${randomId()}`,
        source: 'local',
        createdAt: new Date().toISOString(),
        layout: rest.layout,
        topic: rest.topic,
        question: rest.question ?? null,
        cards: rest.cards,
        note: null,
        mood: null,
        interpretation: interpretation ?? null,
      };
      await writeLocal([reading, ...store.current.local]);
      return { id: reading.id, source: 'local' };
    },
    [status, refresh, writeLocal],
  );

  const setNote = useCallback(
    async (id: string, value: string | null) => {
      const note = cleanNote(value);
      if (id.startsWith('local:')) {
        await writeLocal(store.current.local.map((r) => (r.id === id ? { ...r, note } : r)));
        return;
      }
      await api.updateNote(id, note);
      await writeMeta({ ...store.current.meta, [id]: { ...store.current.meta[id], note } });
    },
    [writeLocal, writeMeta],
  );

  const setMood = useCallback(
    async (id: string, mood: Mood | null) => {
      if (id.startsWith('local:')) {
        await writeLocal(store.current.local.map((r) => (r.id === id ? { ...r, mood } : r)));
        return;
      }
      await writeMeta({ ...store.current.meta, [id]: { ...store.current.meta[id], mood } });
    },
    [writeLocal, writeMeta],
  );

  const remove = useCallback(
    async (id: string) => {
      if (id.startsWith('local:')) {
        await writeLocal(store.current.local.filter((r) => r.id !== id));
        return;
      }
      await api.deleteReading(id);
      const { [id]: _removed, ...rest } = store.current.meta;
      await writeMeta(rest);
      setAccount((prev) => ({ ...prev, readings: prev.readings.filter((r) => r.id !== id) }));
    },
    [writeLocal, writeMeta],
  );

  const logDaily = useCallback(
    async (card: DailyCard) => {
      if (store.current.dailyCards.some((d) => d.day === card.day)) return;
      const next = [card, ...store.current.dailyCards].slice(0, DAILY_KEEP);
      store.current.dailyCards = next;
      setDailyCards(next);
      await AsyncStorage.setItem(DAILY_KEY, JSON.stringify(next));
      // The account's daily-card log (streak, monthly mirror on the website); best effort.
      if (status === 'signedIn') api.recordDailyCard(card.cardId, card.reversed).catch(() => undefined);
    },
    [status],
  );

  const recurring = useMemo(() => recurringCards(readings, dailyCards), [readings, dailyCards]);

  const value = useMemo(
    () => ({ readings, accountState, accountError, dailyCards, recurring, refresh, save, setNote, setMood, remove, logDaily }),
    [readings, accountState, accountError, dailyCards, recurring, refresh, save, setNote, setMood, remove, logDaily],
  );
  return <JournalContext.Provider value={value}>{children}</JournalContext.Provider>;
}

export function useJournal(): JournalContextValue {
  const value = useContext(JournalContext);
  if (!value) throw new Error('useJournal outside JournalProvider');
  return value;
}
