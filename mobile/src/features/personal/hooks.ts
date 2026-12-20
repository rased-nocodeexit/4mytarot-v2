import { useCallback, useState } from 'react';

import { api } from '@/api';
import type { AccountSettings } from '@/api/accountTypes';
import type { LifeArea, PersonalNew, PersonalResponse, PersonalRows, PersonalType } from '@/api/personalTypes';
import type { StringKey } from '@/i18n/types';
import { haptics } from '@/lib/haptics';
import { useRemote, writeCached, type RemoteState } from '@/lib/remote';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';

import { usePremium } from '../premium/Locked';
import { personalErrorKey } from './hub';

export interface PersonalState<T extends PersonalType> {
  remote: RemoteState<PersonalResponse<PersonalRows[T]>>;
  content: PersonalRows[T] | null;
  isNew: boolean;
  generating: boolean;
  generateError: StringKey | null;
  /** Writes the missing text (or a fresh one with `regenerate`). */
  generate: (extras?: Record<string, unknown>) => Promise<void>;
}

/**
 * One personal text: the stored one is read without AI (generate=0) and kept on the device
 * (shown offline); `generate` asks the server to write it (the website's AI budget applies).
 * Only premium members load anything.
 */
export function usePersonal<T extends PersonalType>(type: T, opts: { area?: LifeArea; enabled?: boolean } = {}): PersonalState<T> {
  const { lang } = useSettings();
  const { user } = useAuth();
  const { premium } = usePremium();
  const enabled = (opts.enabled ?? true) && premium && !!user;
  const key = enabled ? `personal.${user!.id}.${type}.${opts.area ?? '-'}.${lang}` : null;
  const remote = useRemote<PersonalResponse<PersonalRows[T]>>(
    key,
    () => api.personal(type, { lang, area: opts.area, generate: false }) as Promise<PersonalResponse<PersonalRows[T]>>,
    20 * 60_000,
  );
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<StringKey | null>(null);
  const reload = remote.reload;

  const generate = useCallback(
    async (extras: Record<string, unknown> = {}) => {
      if (!key) return;
      setGenerating(true);
      setGenerateError(null);
      try {
        const res = await api.personalPost(type, { lang, generate: true, ...(opts.area ? { area: opts.area } : {}), ...extras });
        if (res.content) {
          await writeCached(key, res);
          haptics.success();
        }
        reload();
      } catch (e) {
        haptics.error();
        setGenerateError(personalErrorKey(e));
      } finally {
        setGenerating(false);
      }
    },
    [key, type, lang, opts.area, reload],
  );

  return { remote, content: remote.data?.content ?? null, isNew: !!remote.data?.isNew, generating, generateError, generate };
}

/** New weekly impulse / monthly message flags (badges), and marking them seen. */
export function usePersonalNew() {
  const { user } = useAuth();
  const { premium } = usePremium();
  const key = premium && user ? `personalNew.${user.id}` : null;
  const remote = useRemote<PersonalNew>(key, () => api.personalNew(), 2 * 60_000);
  const reload = remote.reload;
  const markSeen = useCallback(
    async (types: ('weeklyImpulse' | 'monthlyMessage')[]) => {
      if (!key || !types.length) return;
      try {
        await api.personalSeen(types);
        const flags = remote.data;
        if (flags) {
          const next: PersonalNew = {
            hasNewWeeklyImpulse: flags.hasNewWeeklyImpulse && !types.includes('weeklyImpulse'),
            hasNewMonthlyMessage: flags.hasNewMonthlyMessage && !types.includes('monthlyMessage'),
            hasAnyNew: false,
          };
          next.hasAnyNew = next.hasNewWeeklyImpulse || next.hasNewMonthlyMessage;
          await writeCached(key, next);
        }
        reload();
      } catch {
        // Offline: the badge stays until the next visit.
      }
    },
    [key, remote.data, reload],
  );
  return { flags: remote.data, markSeen, reload };
}

/**
 * The signs the personal texts use (GET account/settings `effectiveSigns`: overrides, else
 * calculated), falling back to the signs of /api/me while offline. Signed in only.
 */
export function useAccountSettings() {
  const { status, user } = useAuth();
  // Keyed by the account's signs and birth data too: changed on another screen (chosen signs, birth
  // data, rising sign), the next read fetches the new effective signs instead of a 15-minute-old copy.
  const version = user ? [user.signs?.sun, user.signs?.moon, user.signs?.rising, user.birth?.date, user.birth?.time, user.birth?.place].join('|') : '';
  const key = status === 'signedIn' && user ? `accountSettings.${user.id}.${version}` : null;
  return useRemote<AccountSettings>(key, () => api.accountSettings(), 15 * 60_000);
}
