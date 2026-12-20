import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { api, getToken, isApiError, onUnauthorized, setToken } from '@/api';
import type { ApiUser, AuthResponse, Entitlements, MeResponse } from '@/api/types';
import { GOOGLE_IOS_CLIENT_ID, GOOGLE_SIGN_IN_ENABLED, GOOGLE_WEB_CLIENT_ID } from '@/config';
import { unregisterPush } from '@/notifications/reminder';

import { useSettings } from './settings';

type Status = 'loading' | 'signedIn' | 'signedOut';

interface AuthContextValue {
  status: Status;
  user: ApiUser | null;
  /** What the account may open (GET /api/me); null while unknown (signed out, or not loaded yet). */
  entitlements: Entitlements | null;
  /** Re-reads /api/me (after a purchase, on focus); null when offline or signed out. */
  refreshMe: () => Promise<MeResponse | null>;
  signIn: (email: string, password: string) => Promise<void>;
  register: (input: { email: string; password: string; name?: string }) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  forgot: (email: string) => Promise<void>;
  /** Sets the new password of a reset link (its token) and signs in with the account. */
  resetPassword: (token: string, password: string) => Promise<void>;
  /** Resolves false when the user cancelled the system sheet. */
  signInWithApple: () => Promise<boolean>;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
  /** Resolves with the store of an in-app subscription the user still has to cancel there. */
  deleteAccount: (password?: string) => Promise<'app_store' | 'play_store' | null>;
}

const USER_KEY = 'auth.user.v1';
const ENTITLEMENTS_KEY = 'auth.entitlements.v1';
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { lang } = useSettings();
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<ApiUser | null>(null);
  const [entitlements, setEntitlements] = useState<Entitlements | null>(null);
  // The register answer's signupToken binds the chosen password to this install until the code is entered.
  const signup = useRef<{ email: string; token: string } | null>(null);

  const clear = useCallback(async () => {
    await setToken(null);
    await AsyncStorage.multiRemove([USER_KEY, ENTITLEMENTS_KEY]);
    setUser(null);
    setEntitlements(null);
    setStatus('signedOut');
  }, []);

  /** Takes over an authenticated /api/me answer (user and entitlements, cached for offline starts). */
  const applyMe = useCallback(async (me: Extract<MeResponse, { status: 'authenticated' }>) => {
    setUser(me.user);
    setEntitlements(me.entitlements);
    setStatus('signedIn');
    await AsyncStorage.multiSet([
      [USER_KEY, JSON.stringify(me.user)],
      [ENTITLEMENTS_KEY, JSON.stringify(me.entitlements)],
    ]);
  }, []);

  const refreshMe = useCallback(async (): Promise<MeResponse | null> => {
    if (!(await getToken())) return null;
    try {
      const me = await api.me();
      if (me.status === 'authenticated') await applyMe(me);
      else await clear();
      return me;
    } catch {
      return null;
    }
  }, [applyMe, clear]);

  const accept = useCallback(
    async (res: AuthResponse) => {
      await setToken(res.token);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.user));
      setUser(res.user);
      setEntitlements(null);
      setStatus('signedIn');
      // The sign-in answers carry no entitlements: /api/me has them (premium from the website or a store).
      void refreshMe();
    },
    [refreshMe],
  );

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
      const cachedEntitlements = await AsyncStorage.getItem(ENTITLEMENTS_KEY);
      if (alive && cached) {
        setUser(JSON.parse(cached) as ApiUser);
        if (cachedEntitlements) setEntitlements(JSON.parse(cachedEntitlements) as Entitlements);
        setStatus('signedIn');
      }
      try {
        const me = await api.me();
        if (!alive) return;
        if (me.status === 'authenticated') await applyMe(me);
        else await clear();
      } catch (e) {
        // Offline or server trouble: stay signed in with the cached user (401 clears via onUnauthorized).
        if (alive && !cached && !(isApiError(e) && e.code === 'unauthorized')) setStatus('signedIn');
      }
    })();
    return () => {
      alive = false;
    };
  }, [clear, applyMe]);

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

  const resetPassword = useCallback(async (token: string, password: string) => accept(await api.resetPassword(token, password)), [accept]);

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
        // Exchanged by the server for a refresh token it revokes when the account is deleted (Apple rule).
        ...(credential.authorizationCode ? { authorizationCode: credential.authorizationCode } : {}),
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
    const { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } = await import('@react-native-google-signin/google-signin');
    // webClientId makes the ID token's audience our server's client (GOOGLE_CLIENT_ID); Android
    // needs its own OAuth client registered for the package and signing key, iOS passes its id.
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID ?? undefined, iosClientId: GOOGLE_IOS_CLIENT_ID ?? undefined });
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      if (!isSuccessResponse(response) || !response.data.idToken) return false;
      await accept(await api.native({ provider: 'google', idToken: response.data.idToken, locale: lang }));
      return true;
    } catch (e) {
      if (isErrorWithCode(e) && (e.code === statusCodes.SIGN_IN_CANCELLED || e.code === statusCodes.IN_PROGRESS)) return false;
      throw e;
    }
  }, [accept, lang]);

  const signOut = useCallback(async () => {
    try {
      await unregisterPush();
      await api.logout();
    } catch {
      // Offline: the token is dropped locally anyway; the server session expires on its own.
    }
    if (GOOGLE_SIGN_IN_ENABLED) {
      // So the next Google sign-in shows the account picker again.
      await import('@react-native-google-signin/google-signin').then((m) => m.GoogleSignin.signOut()).catch(() => undefined);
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
    () => ({ status, user, entitlements, refreshMe, signIn, register, verifyCode, forgot, resetPassword, signInWithApple, signInWithGoogle, signOut, deleteAccount }),
    [status, user, entitlements, refreshMe, signIn, register, verifyCode, forgot, resetPassword, signInWithApple, signInWithGoogle, signOut, deleteAccount],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth outside AuthProvider');
  return value;
}
