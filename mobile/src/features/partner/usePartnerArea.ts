import { useCallback, useEffect, useState } from 'react';

import { api, isApiError, type ApiErrorCode } from '@/api';
import type { PartnerResponse } from '@/api/partnerTypes';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';

/**
 * The partner area's data (GET /api/app/v1/partner), shared by its screens. Kept in memory only
 * for a minute (the screens of one visit reuse it) and never written to the device: it holds
 * earnings and customer lines, unlike the horoscopes and texts that useRemote keeps offline.
 */
const FRESH_MS = 60_000;
let memo: { key: string; at: number; data: PartnerResponse } | null = null;

export interface PartnerAreaState {
  /** 'signedOut': no account in the app (the screens show the programme and sign-in). */
  status: 'signedOut' | 'loading' | 'ready' | 'error';
  data: PartnerResponse | null;
  error: ApiErrorCode | null;
  refreshing: boolean;
  reload: () => void;
}

interface Loaded {
  /** `${key}#${nonce}`: the request this answer belongs to. */
  id: string;
  key: string;
  data: PartnerResponse | null;
  error: ApiErrorCode | null;
}

export function usePartnerArea(): PartnerAreaState {
  const { lang } = useSettings();
  const { status: auth, user } = useAuth();
  const key = auth === 'signedIn' && user ? `${user.id}:${lang}` : null;
  const [nonce, setNonce] = useState(0);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const id = key ? `${key}#${nonce}` : null;

  useEffect(() => {
    if (!key || !id) return;
    let alive = true;
    const done = (next: Omit<Loaded, 'id' | 'key'>) => alive && setLoaded({ id, key, ...next });
    if (nonce === 0 && memo?.key === key && Date.now() - memo.at < FRESH_MS) {
      const data = memo.data;
      void Promise.resolve().then(() => done({ data, error: null }));
    } else {
      api
        .partner(lang)
        .then((data) => {
          memo = { key, at: Date.now(), data };
          done({ data, error: null });
        })
        .catch((e: unknown) => done({ data: memo?.key === key ? memo.data : null, error: isApiError(e) ? e.code : 'unknown' }));
    }
    return () => {
      alive = false;
    };
  }, [key, id, lang, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  if (auth === 'loading') return { status: 'loading', data: null, error: null, refreshing: false, reload };
  if (!key) return { status: 'signedOut', data: null, error: null, refreshing: false, reload };
  const current = loaded?.id === id ? loaded : null;
  // While a request runs, the last answer for this account and language stays on screen.
  const data = current ? current.data : loaded?.key === key ? loaded.data : null;
  const error = current?.error ?? null;
  return { status: data ? 'ready' : error ? 'error' : 'loading', data, error, refreshing: !current && !!data, reload };
}

/** Forgets the partner data kept in memory. */
export function clearPartnerArea() {
  memo = null;
}
