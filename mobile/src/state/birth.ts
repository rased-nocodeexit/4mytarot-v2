import { useCallback, useMemo } from 'react';

import { api } from '@/api';
import { isSign, sunSign, type Sign } from '@/lib/astro';

import { useAuth } from './auth';
import { EMPTY_BIRTH, useSettings, type Birth } from './settings';

/**
 * The birth data behind "my sign" and the ascendant. Signed in, it is the account's astro
 * profile (shared with the website, PATCH /api/me/astro); a date kept on the device while
 * signed out is used until the account has one. Signed out, it stays on the device.
 */
export function useBirth() {
  const { settings, update } = useSettings();
  const { status, user, refreshMe } = useAuth();
  const signedIn = status === 'signedIn';
  const account = signedIn && user?.birth?.date ? user.birth : null;
  const birth: Birth = useMemo(
    () => (account ? { date: account.date, time: account.time?.slice(0, 5) ?? null, place: account.place } : settings.birth),
    [account, settings.birth],
  );

  // The website's own sign (a manual override wins there) when it has one, else computed.
  const accountSun = signedIn && account && isSign(user?.signs?.sun) ? (user!.signs!.sun as Sign) : null;
  const sign: Sign | null = accountSun ?? sunSign(birth.date);

  /** Saves on the device and, signed in, in the account. Throws when the server refuses. */
  const save = useCallback(
    async (next: Birth) => {
      await update({ birth: next });
      if (signedIn) {
        await api.updateBirth(next);
        await refreshMe();
      }
    },
    [signedIn, update, refreshMe],
  );

  const clear = useCallback(() => save(EMPTY_BIRTH), [save]);

  return useMemo(() => ({ birth, sign, save, clear, synced: signedIn }), [birth, sign, save, clear, signedIn]);
}
