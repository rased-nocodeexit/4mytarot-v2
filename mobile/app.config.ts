import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * App configuration. Values that differ per build come from EXPO_PUBLIC_* / build env
 * variables (see README.md); nothing secret belongs here, the file ships with the repository.
 *
 * TODO(client): confirm the bundle identifier / package name before the first store build.
 * `com.fourmytarot.app` is a placeholder (identifiers cannot start with a digit).
 */
const BUNDLE_ID = 'com.fourmytarot.app';

/** Google sign-in needs the iOS URL scheme of the OAuth client; without it the feature stays off. */
const googleIosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: '4mytarot',
  slug: '4mytarot',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  // URL schemes must start with a letter, so `4mytarot://` is not a valid scheme. Links from
  // notifications are routed by their path inside the app (src/notifications/links.ts).
  scheme: 'fourmytarot',
  userInterfaceStyle: 'dark',
  backgroundColor: '#070706',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    supportsTablet: false,
    usesAppleSignIn: true,
    config: { usesNonExemptEncryption: false },
    infoPlist: { CFBundleAllowMixedLocalizations: true },
  },
  android: {
    package: BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#070706',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // Daily reminder at the chosen time; no other permissions are requested.
    permissions: ['android.permission.POST_NOTIFICATIONS'],
  },
  web: {
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#070706',
        image: './assets/images/splash-icon.png',
        imageWidth: 180,
      },
    ],
    'expo-secure-store',
    // The six languages of the app (system per-app language settings on iOS and Android 13+).
    ['expo-localization', { supportsRTL: false, supportedLocales: ['de', 'en', 'es', 'fr', 'it', 'tr'] }],
    'expo-apple-authentication',
    [
      'expo-notifications',
      {
        color: '#EAC871',
      },
    ],
    'expo-font',
    ...(googleIosUrlScheme
      ? ([['@react-native-google-signin/google-signin', { iosUrlScheme: googleIosUrlScheme }]] as [string, object][])
      : []),
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    apiBase: process.env.EXPO_PUBLIC_API_BASE ?? 'https://4mytarot.com',
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? null,
    googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? null,
    // EAS project id (push tokens need it); set after `eas init`.
    eas: process.env.EAS_PROJECT_ID ? { projectId: process.env.EAS_PROJECT_ID } : undefined,
  },
});
