import { useCallback, useEffect, useState } from 'react';

import { api, isApiError, type ApiErrorCode } from '@/api';
import type { SharedAstro, SharedCompatibility, SharedKind } from '@/api/shareTypes';
import { SHARE_ID } from '@/lib/appLinks';
import { useSettings } from '@/state/settings';

export type SharedState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  /** Unknown id, or the owner withdrew the link (the website answers 404 as well). */
  | { status: 'notFound' }
  | { status: 'error'; code: ApiErrorCode };

/** A failed request as a viewer state: 404 is "not found", anything else can be retried. */
export function sharedFailure(error: unknown): SharedState<never> {
  if (isApiError(error) && error.code === 'not_found') return { status: 'notFound' };
  return { status: 'error', code: isApiError(error) ? error.code : 'unknown' };
}

/**
 * A shared analysis for the viewers (GET /api/app/v1/share/{kind}/{id}). Always read fresh and
 * never kept on the device: someone else's analysis, and a withdrawn link must stop showing.
 */
export function useShared<K extends SharedKind>(kind: K, shareId: string | undefined) {
  type Data = K extends 'astro' ? SharedAstro : SharedCompatibility;
  const { lang } = useSettings();
  const [nonce, setNonce] = useState(0);
  const valid = !!shareId && SHARE_ID.test(shareId);
  // The answer of one request (kind, id, language, retry): another request shows "loading" until its own arrives.
  const request = `${kind}/${shareId}/${lang}#${nonce}`;
  const [result, setResult] = useState<{ request: string; state: SharedState<Data> } | null>(null);
  useEffect(() => {
    if (!valid || !shareId) return;
    let alive = true;
    api
      .shared(kind, shareId, lang)
      .then((data) => alive && setResult({ request, state: { status: 'ready', data: data as Data } }))
      .catch((error: unknown) => alive && setResult({ request, state: sharedFailure(error) }));
    return () => {
      alive = false;
    };
  }, [kind, shareId, lang, valid, request]);
  const state: SharedState<Data> = !valid ? { status: 'notFound' } : result?.request === request ? result.state : { status: 'loading' };
  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { state, reload };
}
