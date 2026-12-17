import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { aiConsentKey, parseAiConsent, serializeAiConsent, type AiConsentState } from '@/lib/aiConsent';

import { useAuth } from './auth';

interface AiConsentValue {
  /** The decision of the signed-in account on this device; 'unknown' while signed out. */
  consent: AiConsentState;
  /** Records the decision (the notice's "Agree" / "Not now", the Settings switch). */
  setConsent: (granted: boolean) => Promise<void>;
}

const AiConsentContext = createContext<AiConsentValue | null>(null);

/** Consent to the personal AI interpretation, per device and account (src/lib/aiConsent.ts). */
export function AiConsentProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const userId = status === 'signedIn' ? (user?.id ?? null) : null;
  const [loaded, setLoaded] = useState<{ userId: string; consent: AiConsentState } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    AsyncStorage.getItem(aiConsentKey(userId))
      .then((raw) => alive && setLoaded({ userId, consent: parseAiConsent(raw) }))
      .catch(() => alive && setLoaded({ userId, consent: 'unknown' }));
    return () => {
      alive = false;
    };
  }, [userId]);

  const consent: AiConsentState = userId && loaded?.userId === userId ? loaded.consent : 'unknown';

  const setConsent = useCallback(
    async (granted: boolean) => {
      if (!userId) return;
      setLoaded({ userId, consent: granted ? 'granted' : 'declined' });
      await AsyncStorage.setItem(aiConsentKey(userId), serializeAiConsent(granted));
    },
    [userId],
  );

  const value = useMemo(() => ({ consent, setConsent }), [consent, setConsent]);
  return <AiConsentContext.Provider value={value}>{children}</AiConsentContext.Provider>;
}

export function useAiConsent(): AiConsentValue {
  const value = useContext(AiConsentContext);
  if (!value) throw new Error('useAiConsent outside AiConsentProvider');
  return value;
}
