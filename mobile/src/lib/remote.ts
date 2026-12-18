import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import { isApiError, type ApiErrorCode } from '@/api';

/**
 * Online data with an offline copy: the last answer per key is kept on the device, shown at
 * once on the next visit (also offline) and refreshed in the background when it is older than
 * `maxAgeMs`. Used by the horoscope, moon calendar, sign profiles, lexicon texts and insights.
 */
const PREFIX = 'remote.v1.';

export interface Cached<T> {
  at: number;
  data: T;
}

export async function readCached<T>(key: string): Promise<Cached<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const value = JSON.parse(raw) as Cached<T>;
    return typeof value?.at === 'number' && value.data !== undefined ? value : null;
  } catch {
    return null;
  }
}

export async function writeCached<T>(key: string, data: T, now = Date.now()): Promise<void> {
  await AsyncStorage.setItem(PREFIX + key, JSON.stringify({ at: now, data } satisfies Cached<T>)).catch(() => undefined);
}

/** Should a copy of this age be refreshed? */
export const isStale = (cached: Cached<unknown> | null, maxAgeMs: number, now = Date.now()) => !cached || now - cached.at > maxAgeMs;

export interface RemoteState<T> {
  data: T | null;
  /** loading: nothing to show yet; ready: data (maybe a copy); error: nothing to show. */
  status: 'loading' | 'ready' | 'error';
  /** Set when the last refresh failed (offline …), also while an older copy is shown. */
  error: ApiErrorCode | null;
  /** Time of the shown copy (ms), null for fresh data of this visit. */
  cachedAt: number | null;
  refreshing: boolean;
  reload: () => void;
}

interface Loaded<T> {
  /** The request this state belongs to: `${key}#${nonce}`. */
  id: string;
  data: T | null;
  status: 'ready' | 'error';
  error: ApiErrorCode | null;
  cachedAt: number | null;
  refreshing: boolean;
}

/** `key` null = nothing to load (e.g. signed out). */
export function useRemote<T>(key: string | null, fetcher: () => Promise<T>, maxAgeMs = 30 * 60_000): RemoteState<T> {
  const [nonce, setNonce] = useState(0);
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  const fetchRef = useRef(fetcher);
  useEffect(() => {
    fetchRef.current = fetcher;
  });
  const id = key ? `${key}#${nonce}` : null;

  useEffect(() => {
    if (!key || !id) return;
    let alive = true;
    const force = nonce > 0;
    const set = (next: Omit<Loaded<T>, 'id'>) => alive && setLoaded({ id, ...next });
    (async () => {
      const cached = await readCached<T>(key);
      if (!alive) return;
      if (cached && !force && !isStale(cached, maxAgeMs)) {
        set({ data: cached.data, status: 'ready', error: null, cachedAt: null, refreshing: false });
        return;
      }
      if (cached) set({ data: cached.data, status: 'ready', error: null, cachedAt: cached.at, refreshing: true });
      try {
        const data = await fetchRef.current();
        set({ data, status: 'ready', error: null, cachedAt: null, refreshing: false });
        await writeCached(key, data);
      } catch (e) {
        const code = isApiError(e) ? e.code : 'unknown';
        set(cached ? { data: cached.data, status: 'ready', error: code, cachedAt: cached.at, refreshing: false } : { data: null, status: 'error', error: code, cachedAt: null, refreshing: false });
      }
    })();
    return () => {
      alive = false;
    };
  }, [key, id, nonce, maxAgeMs]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  if (!id) return { data: null, status: 'error', error: null, cachedAt: null, refreshing: false, reload };
  if (!loaded || loaded.id !== id) return { data: null, status: 'loading', error: null, cachedAt: null, refreshing: true, reload };
  return { data: loaded.data, status: loaded.status, error: loaded.error, cachedAt: loaded.cachedAt, refreshing: loaded.refreshing, reload };
}
