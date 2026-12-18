import { useCallback } from 'react';

import { api } from '@/api';
import type { SignsBundle } from '@/api/astroTypes';
import type { CompatBundle } from '@/api/compatTypes';
import { interpolate } from '@/i18n/translate';
import { useRemote } from '@/lib/remote';
import { useSettings } from '@/state/settings';

const DAY = 24 * 60 * 60_000;

/** The comparison tools' data and texts (kept on the device for a week; offline afterwards). */
export function useCompatBundle() {
  const { lang } = useSettings();
  return useRemote<CompatBundle>(`compat.${lang}`, () => api.compat(lang), 7 * DAY);
}

/**
 * The signs bundle with the milestone 4 parts (Chinese years, year texts). Its own cache key, so
 * a copy stored by an older app version (without those parts) is not used; refreshed daily
 * because the year texts follow the date.
 */
export function useChineseBundle() {
  const { lang } = useSettings();
  return useRemote<SignsBundle>(`signs.m4.${lang}`, () => api.signs(lang), DAY);
}

/** A text of the compat bundle by the website's key ('' when missing), with {placeholders}. */
export function useBundleText(bundle: Pick<CompatBundle, 'texts' | 'names'> | null) {
  return useCallback(
    (key: string, params?: Record<string, string | number>) => {
      const text = bundle?.texts[key] ?? bundle?.names[key] ?? '';
      return params ? interpolate(text, params) : text;
    },
    [bundle],
  );
}
