import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { api, getToken, isApiError, onUnauthorized, setToken } from '@/api';
import type { ApiUser, AuthResponse } from '@/api/types';
import { GOOGLE_IOS_CLIENT_ID, GOOGLE_SIGN_IN_ENABLED, GOOGLE_WEB_CLIENT_ID } from '@/config';
import { unregisterPush } from '@/notifications/reminder';

import { useSettings } from './settings';

type Status = 'loading' | 'signedIn' | 'signedOut';

interface AuthContextValue {
  status: Status;
  user: ApiUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  register: (input: { email: string; password: string; name?: string }) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  forgot: (email: string) => Promise<void>;
  /** Resolves false when the user cancelled the system sheet. */
  signInWithApple: () => Promise<boolean>;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
  /** Resolves with the store of an in-app subscription the user still has to cancel there. */
  deleteAccount: (password?: string) => Promise<'app_store' | 'play_store' | null>;
}

const USER_KEY = 'auth.user.v1';
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { lang } = useSettings();
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<ApiUser | null>(null);
  // The register answer's signupToken binds the chosen password to this install until the code is entered.
  const signup = useRef<{ email: string; token: string } | null>(null);

  const clear = useCallback(async () => {
    await setToken(null);
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
    setStatus('signedOut');
  }, []);

  const accept = useCallback(async (res: AuthResponse) => {
    await setToken(res.token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.user));
    setUser(res.user);
    setStatus('signedIn');
  }, []);

  // Start: a stored token signs in at once (offline too); /api/me then confirms it.
  useEffect(() => {
    let alive = true;
    (async () => {
      const token = await getToken();
      if (!token) {
        if (alive) setStatus('signedOut');
        return;
      }
      const cached = await AsyncStorage.getItem(USER_KEY);
      if (alive && cached) {
        setUser(JSON.parse(cached) as ApiUser);
        setStatus('signedIn');
      }
      try {
        const me = await api.me();
        if (!alive) return;
        if (me.status === 'authenticated') {
          setUser(me.user);
          setStatus('signedIn');
          await AsyncStorage.setItem(USER_KEY, JSON.stringify(me.user));
        } else await clear();
      } catch (e) {
        // Offline or server trouble: stay signed in with the cached user (401 clears via onUnauthorized).
        if (alive && !cached && !(isApiError(e) && e.code === 'unauthorized')) setStatus('signedIn');
      }
    })();
    return () => {
      alive = false;
    };
  }, [clear]);

  useEffect(() => {
    onUnauthorized(() => void clear());
    return () => onUnauthorized(null);
  }, [clear]);

  const signIn = useCallback(async (email: string, password: string) => accept(await api.login(email.trim(), password)), [accept]);

  const register = useCallback(
    async (input: { email: string; password: string; name?: string }) => {
      const email = input.email.trim();
      const res = await api.register({ email, password: input.password, name: input.name?.trim() || undefined, locale: lang, ageVerified: true });
      signup.current = res.signupToken ? { email: email.toLowerCase(), token: res.signupToken } : null;
    },
    [lang],
  );

  const verifyCode = useCallback(
    async (email: string, code: string) => {
      const pending = signup.current?.email === email.trim().toLowerCase() ? signup.current.token : null;
      await accept(await api.verifyCode(email.trim(), code.trim(), pending));
      signup.current = null;
    },
    [accept],
  );

  const forgot = useCallback(async (email: string) => {
    await api.forgot(email.trim(), lang);
  }, [lang]);

  const signInWithApple = useCallback(async () => {
    // Apple gets the SHA-256 of the nonce, the server the nonce itself (it checks the token's claim).
    const nonce = Crypto.randomUUID();
    const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
        nonce: hashed,
      });
      if (!credential.identityToken) return false;
      const res = await api.native({
        provider: 'apple',
        idToken: credential.identityToken,
        nonce,
        fullName: credential.fullName
          ? { given: credential.fullName.givenName ?? undefined, family: credential.fullName.familyName ?? undefined }
          : undefined,
        locale: lang,
      });
      await accept(res);
      return true;
    } catch (e) {
      if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'ERR_REQUEST_CANCELED') return false;
      throw e;
    }
  }, [accept, lang]);

  const signInWithGoogle = useCallback(async () => {
    if (!GOOGLE_SIGN_IN_ENABLED) return false;
    // Loaded only when configured: the native module is not part of Expo Go or the web build.
    const { GoogleSignin, isSuccessResponse } = await import('@react-native-google-signin/google-signin');
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID ?? undefined, iosClientId: GOOGLE_IOS_CLIENT_ID ?? undefined });
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response) || !response.data.idToken) return false;
    await accept(await api.native({ provider: 'google', idToken: response.data.idToken, locale: lang }));
    return true;
  }, [accept, lang]);

  const signOut = useCallback(async () => {
    try {
      await unregisterPush();
      await api.logout();
    } catch {
      // Offline: the token is dropped locally anyway; the server session expires on its own.
    }
    await clear();
  }, [clear]);

  const deleteAccount = useCallback(
    async (password?: string) => {
      const res = await api.deleteAccount(password);
      await clear();
      return res.storeSubscription ?? null;
    },
    [clear],
  );

  const value = useMemo(
    () => ({ status, user, signIn, register, verifyCode, forgot, signInWithApple, signInWithGoogle, signOut, deleteAccount }),
    [status, user, signIn, register, verifyCode, forgot, signInWithApple, signInWithGoogle, signOut, deleteAccount],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth outside AuthProvider');
  return value;
}
