import Constants from 'expo-constants';
import { Platform } from 'react-native';

type Extra = {
  apiBase?: string;
  googleWebClientId?: string | null;
  googleIosClientId?: string | null;
  googleAndroidClientId?: string | null;
  revenueCatIosKey?: string | null;
  revenueCatAndroidKey?: string | null;
  eas?: { projectId?: string };
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

/** Website and API origin, without a trailing slash. EXPO_PUBLIC_API_BASE overrides app.config. */
export const API_BASE = (process.env.EXPO_PUBLIC_API_BASE || extra.apiBase || 'https://4mytarot.com').replace(/\/+$/, '');

type Os = typeof Platform.OS;

/**
 * Google sign-in needs, per platform, the OAuth client of that platform (iOS: passed to the
 * library; Android: registered with the package name and signing key, never passed) and the
 * web client (the server-side audience of the ID token). Without them the button stays hidden.
 */
export function googleSignInAvailable(os: Os, ids: { web?: string | null; ios?: string | null; android?: string | null }): boolean {
  if (!ids.web) return false;
  if (os === 'ios') return Boolean(ids.ios);
  if (os === 'android') return Boolean(ids.android);
  return false;
}

// EXPO_PUBLIC_* are inlined at build time (literal access); app.config extra is the fallback.
export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || extra.googleWebClientId || null;
export const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || extra.googleIosClientId || null;
export const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || extra.googleAndroidClientId || null;
export const GOOGLE_SIGN_IN_ENABLED = googleSignInAvailable(Platform.OS, {
  web: GOOGLE_WEB_CLIENT_ID,
  ios: GOOGLE_IOS_CLIENT_ID,
  android: GOOGLE_ANDROID_CLIENT_ID,
});

/** Sign in with Apple: iOS only (App Store rule 4.8 whenever Google is offered; we offer it always). */
export const APPLE_SIGN_IN_ENABLED = Platform.OS === 'ios';

/**
 * RevenueCat public SDK key of this platform (in-app purchases). Without it purchases are off
 * and premium spreads keep the "coming soon in the app" panel (premium from the website still
 * opens them).
 */
export function revenueCatKey(os: Os, keys: { ios?: string | null; android?: string | null }): string | null {
  if (os === 'ios') return keys.ios || null;
  if (os === 'android') return keys.android || null;
  return null;
}

export const REVENUECAT_API_KEY = revenueCatKey(Platform.OS, {
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || extra.revenueCatIosKey,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || extra.revenueCatAndroidKey,
});

/**
 * Browser preview only (`EXPO_PUBLIC_PAYWALL_PREVIEW=1 npx expo start --web`): the paywall
 * with a made-up offering, for screenshots and design. Never active in a native build.
 */
export const PAYWALL_PREVIEW = Platform.OS === 'web' && process.env.EXPO_PUBLIC_PAYWALL_PREVIEW === '1';

export const PURCHASES_ENABLED = Boolean(REVENUECAT_API_KEY) || PAYWALL_PREVIEW;

/** EAS project id, needed for Expo push tokens; null until `eas init` has run. */
export const EAS_PROJECT_ID = extra.eas?.projectId ?? Constants.easConfig?.projectId ?? null;

export const APP_VERSION = Constants.expoConfig?.version ?? '0.0.0';

/**
 * The partner programme (referral code, commissions on website subscriptions). Off unless
 * EXPO_PUBLIC_PARTNER_AREA=1: in a store build it could read as promoting purchases outside the
 * app (App Store 3.1.1 / 3.1.3, Google Play payments policy). The client decides; the website
 * keeps the programme either way.
 */
export const PARTNER_AREA_ENABLED = process.env.EXPO_PUBLIC_PARTNER_AREA === '1';
