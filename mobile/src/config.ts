import Constants from 'expo-constants';
import { Platform } from 'react-native';

type Extra = {
  apiBase?: string;
  googleWebClientId?: string | null;
  googleIosClientId?: string | null;
  eas?: { projectId?: string };
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

/** Website and API origin, without a trailing slash. EXPO_PUBLIC_API_BASE overrides app.config. */
export const API_BASE = (process.env.EXPO_PUBLIC_API_BASE || extra.apiBase || 'https://4mytarot.com').replace(/\/+$/, '');

/** Google sign-in is wired but stays hidden until the OAuth client ids exist (README.md). */
export const GOOGLE_WEB_CLIENT_ID = extra.googleWebClientId || null;
export const GOOGLE_IOS_CLIENT_ID = extra.googleIosClientId || null;
export const GOOGLE_SIGN_IN_ENABLED = Platform.OS !== 'web' && Boolean(GOOGLE_WEB_CLIENT_ID);

/** Sign in with Apple: iOS only (App Store rule 4.8 whenever Google is offered; we offer it always). */
export const APPLE_SIGN_IN_ENABLED = Platform.OS === 'ios';

/** EAS project id, needed for Expo push tokens; null until `eas init` has run. */
export const EAS_PROJECT_ID = extra.eas?.projectId ?? Constants.easConfig?.projectId ?? null;

export const APP_VERSION = Constants.expoConfig?.version ?? '0.0.0';
