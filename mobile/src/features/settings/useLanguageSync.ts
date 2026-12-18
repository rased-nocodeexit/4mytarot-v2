import { useEffect, useRef } from 'react';

import { api } from '@/api';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';

import { languageToSync } from './logic';

/**
 * Keeps the account's preferred language (e-mails, website) on the app language: when they
 * differ while signed in, the app sends its language once (PATCH /api/me/profile). Best effort.
 */
export function useLanguageSync() {
  const { lang } = useSettings();
  const { status, user, refreshMe } = useAuth();
  const sent = useRef<string | null>(null);
  const target = languageToSync(status === 'signedIn', lang, user?.preferredLanguage);
  useEffect(() => {
    if (!target || sent.current === `${user?.id}:${target}`) return;
    sent.current = `${user?.id}:${target}`;
    api
      .updateProfile({ preferredLanguage: target })
      .then(() => refreshMe())
      .catch(() => {
        sent.current = null;
      });
  }, [target, user?.id, refreshMe]);
}
