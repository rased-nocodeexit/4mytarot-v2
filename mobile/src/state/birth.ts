import { useCallback, useMemo } from 'react';

import { api } from '@/api';
import { isSign, sunSign, type Sign } from '@/lib/astro';

import { useAuth } from './auth';
import { EMPTY_BIRTH, useSettings, type Birth, type ChosenSigns } from './settings';

/**
 * The birth data behind "my sign" and the ascendant, and the signs chosen by hand. Signed in,
 * both are the account's astro profile (shared with the website, PATCH /api/me/astro: birth
 * data and sign overrides); a date kept on the device while signed out is used until the
 * account has one. Signed out, both stay on the device.
 *
 * As on the website, a chosen sign wins over the calculated one (src/features/personal/signs.ts).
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

  // The account's overrides signed in (kept stable per value), the device's choice signed out.
  const oSun = signedIn && isSign(user?.signs?.sun) ? user.signs.sun : null;
  const oMoon = signedIn && isSign(user?.signs?.moon) ? user.signs.moon : null;
  const oRising = signedIn && isSign(user?.signs?.rising) ? user.signs.rising : null;
  const chosen: ChosenSigns = useMemo(
    () => (signedIn ? { sun: oSun, moon: oMoon, rising: oRising } : settings.signs),
    [signedIn, oSun, oMoon, oRising, settings.signs],
  );

  // The website's own sign (a manual override wins there) when it has one, else computed.
  const sign: Sign | null = chosen.sun ?? sunSign(birth.date);

  /**
   * Saves the birth data on the device and, signed in, in the account. Like the website's
   * automatic mode, the sun and moon sign then follow the birth data again: chosen sun and moon
   * signs are cleared (the rising sign stays: it comes from the ascendant calculation).
   * Throws when the server refuses.
   */
  const save = useCallback(
    async (next: Birth) => {
      await update({ birth: next, signs: { ...settings.signs, sun: null, moon: null } });
      if (signedIn) {
        await api.updateAstro({ birth: next, signs: { sun: null, moon: null } });
        await refreshMe();
      }
    },
    [signedIn, update, refreshMe, settings.signs],
  );

  /** Saves signs chosen by hand (the website's manual mode); the birth data stay as they are. */
  const saveSigns = useCallback(
    async (next: ChosenSigns) => {
      if (signedIn) {
        await api.updateAstro({ signs: next });
        await refreshMe();
      } else await update({ signs: next });
    },
    [signedIn, update, refreshMe],
  );

  const clear = useCallback(() => save(EMPTY_BIRTH), [save]);

  return useMemo(() => ({ birth, chosen, sign, save, saveSigns, clear, synced: signedIn }), [birth, chosen, sign, save, saveSigns, clear, signedIn]);
}
