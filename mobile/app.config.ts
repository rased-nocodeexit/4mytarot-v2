import type { ConfigContext, ExpoConfig } from 'expo/config';

import WEB_ROUTES from './src/lib/webRoutes.json';

/**
 * App configuration. Everything that differs per build or per client account comes from the
 * environment (EAS environment variables or a local `.env`, see README.md "Build and release");
 * nothing secret belongs here: the file ships with the repository, and EXPO_PUBLIC_* values end
 * up in the app bundle (RevenueCat and Google client ids are public identifiers).
 */
const env = (name: string): string | undefined => process.env[name]?.trim() || undefined;

/**
 * TODO(client): confirm before the first store build. Identifiers cannot start with a digit,
 * hence `com.fourmytarot.app` as the default; APP_BUNDLE_ID / APP_ANDROID_PACKAGE override it.
 */
const BUNDLE_ID = env('APP_BUNDLE_ID') ?? 'com.fourmytarot.app';
const ANDROID_PACKAGE = env('APP_ANDROID_PACKAGE') ?? BUNDLE_ID;

/** User-facing version (App Store "version", Play "versionName"). Build numbers are managed by EAS (remote, autoIncrement). */
const VERSION = '1.0.0';

/** EAS project (push tokens, builds, updates); set after `eas init`. */
const EAS_PROJECT_ID = env('EAS_PROJECT_ID');

/**
 * Google sign-in on iOS needs the reversed iOS client id as URL scheme
 * (`com.googleusercontent.apps.<id>`); derived from EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID unless
 * given explicitly. Without it the config plugin stays off (the button is hidden as well).
 */
function googleIosUrlScheme(): string | undefined {
  const explicit = env('EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME');
  if (explicit) return explicit;
  const clientId = env('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID');
  const match = clientId ? /^(.+)\.apps\.googleusercontent\.com$/.exec(clientId) : null;
  return match ? `com.googleusercontent.apps.${match[1]}` : undefined;
}
const googleScheme = googleIosUrlScheme();

/**
 * Universal links (iOS) and Android App Links: website pages that open the app (src/lib/webLinks.ts).
 * Off until APP_LINK_DOMAINS is set (e.g. `4mytarot.com`, comma separated) and the website serves
 * its association files (APPLE_TEAM_ID / APPLE_BUNDLE_ID, ANDROID_PACKAGE / ANDROID_CERT_SHA256 on
 * the server, docs/OPERATIONS.md): before that the OS could not verify the domain anyway.
 */
const LINK_DOMAINS = (env('APP_LINK_DOMAINS') ?? '')
  .split(',')
  .map((d) => d.trim().toLowerCase())
  .filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d));

type IntentData = { scheme: string; host: string; path?: string; pathPrefix?: string };

/** Android: one verified intent filter with the claimed pages of every language (same table as the website's assetlinks claim). */
function appLinkIntentData(): IntentData[] {
  const data: IntentData[] = [];
  const routes = WEB_ROUTES.routes as Record<string, { app: string; nested: boolean; claim?: false }>;
  for (const host of LINK_DOMAINS) {
    for (const [lang, paths] of Object.entries(WEB_ROUTES.paths as Record<string, Record<string, string>>)) {
      for (const [key, path] of Object.entries(paths)) {
        if (routes[key]?.claim === false) continue;
        const base = path ? `/${lang}/${path}` : `/${lang}`;
        data.push({ scheme: 'https', host, path: base }, { scheme: 'https', host, path: `${base}/` });
        if (routes[key]?.nested) data.push({ scheme: 'https', host, pathPrefix: `${base}/` });
      }
    }
  }
  return data;
}

/** One collected data type of the privacy manifest: always linked to the account, never tracking. */
const collected = (type: string, purposes: string[]) => ({
  NSPrivacyCollectedDataType: `NSPrivacyCollectedDataType${type}`,
  NSPrivacyCollectedDataTypeLinked: true,
  NSPrivacyCollectedDataTypeTracking: false,
  NSPrivacyCollectedDataTypePurposes: purposes.map((p) => `NSPrivacyCollectedDataTypePurpose${p}`),
});

/**
 * iOS privacy manifest (PrivacyInfo.xcprivacy of the app target).
 *
 * Required-reason APIs: Expo modules and React Native ship their own PrivacyInfo files, but Apple
 * does not reliably read them from static CocoaPods libraries (Expo docs, "Privacy manifests"),
 * so the app repeats every reason those libraries declare (checked in mobile/node_modules/*\/ios/
 * PrivacyInfo.xcprivacy, SDK 58): UserDefaults CA92.1 (React Native, expo-constants,
 * expo-localization, expo-notifications, expo-system-ui, expo-eas-client); file timestamps
 * C617.1 (React Native, AsyncStorage, expo-application), 0A2A.1 / 3B52.1 (expo-file-system);
 * system boot time 35F9.1 (React Native timing, expo-device); disk space E174.1 / 85F4.1
 * (expo-file-system). Our own JS uses none directly beyond AsyncStorage / SecureStore (Keychain,
 * no required reason). Re-check after adding a native library, and compare with Xcode's
 * "Generate Privacy Report" of the release archive.
 *
 * Collected data: the same types and purposes as the App Store privacy label
 * (docs/app/store/privacy-apple.md). No tracking, no tracking domains.
 */
const PRIVACY_MANIFEST = {
  NSPrivacyTracking: false,
  NSPrivacyTrackingDomains: [] as string[],
  NSPrivacyAccessedAPITypes: [
    { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults', NSPrivacyAccessedAPITypeReasons: ['CA92.1'] },
    { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp', NSPrivacyAccessedAPITypeReasons: ['C617.1', '0A2A.1', '3B52.1'] },
    { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime', NSPrivacyAccessedAPITypeReasons: ['35F9.1'] },
    { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace', NSPrivacyAccessedAPITypeReasons: ['E174.1', '85F4.1'] },
  ],
  NSPrivacyCollectedDataTypes: [
    collected('EmailAddress', ['AppFunctionality']),
    collected('Name', ['AppFunctionality']),
    collected('OtherUserContent', ['AppFunctionality']),
    collected('UserID', ['AppFunctionality', 'Analytics']),
    collected('DeviceID', ['AppFunctionality']),
    collected('PurchaseHistory', ['AppFunctionality', 'Analytics']),
  ],
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: '4mytarot',
  slug: '4mytarot',
  ...(env('EXPO_OWNER') ? { owner: env('EXPO_OWNER') } : {}),
  version: VERSION,
  // Over-the-air updates only reach builds of the same app version: a change of native code
  // (new library, permission, SDK) needs a new store build and a new VERSION.
  runtimeVersion: { policy: 'appVersion' },
  // expo-updates is active only with an EAS project; until then the app runs its embedded bundle.
  updates: EAS_PROJECT_ID ? { url: `https://u.expo.dev/${EAS_PROJECT_ID}`, enabled: true, checkAutomatically: 'ON_LOAD', fallbackToCacheTimeout: 0 } : { enabled: false },
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  // URL schemes must start with a letter, so `4mytarot://` is not a valid scheme. Links from
  // notifications are routed by their path inside the app (src/notifications/links.ts).
  scheme: 'fourmytarot',
  // Night (default) or ivory, chosen in Settings → Appearance; "system" follows the device.
  userInterfaceStyle: 'automatic',
  backgroundColor: '#070706',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    // iPad: the same app in a centred column (two columns where a screen has room).
    supportsTablet: true,
    // Portrait only, so iPad multitasking (which needs every orientation) is declined.
    requireFullScreen: true,
    usesAppleSignIn: true,
    config: { usesNonExemptEncryption: false },
    infoPlist: { CFBundleAllowMixedLocalizations: true },
    ...(LINK_DOMAINS.length ? { associatedDomains: LINK_DOMAINS.flatMap((d) => [`applinks:${d}`, `webcredentials:${d}`]) } : {}),
    privacyManifests: PRIVACY_MANIFEST,
  },
  android: {
    package: ANDROID_PACKAGE,
    adaptiveIcon: {
      backgroundColor: '#070706',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    ...(LINK_DOMAINS.length
      ? { intentFilters: [{ action: 'VIEW', autoVerify: true, data: appLinkIntentData(), category: ['BROWSABLE', 'DEFAULT'] }] }
      : {}),
    // Daily reminder at the chosen time. In-app purchases add com.android.vending.BILLING
    // through react-native-purchases; no advertising id is used.
    permissions: ['android.permission.POST_NOTIFICATIONS'],
    blockedPermissions: ['com.google.android.gms.permission.AD_ID'],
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
    ...(googleScheme ? ([['@react-native-google-signin/google-signin', { iosUrlScheme: googleScheme }]] as [string, object][]) : []),
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    apiBase: env('EXPO_PUBLIC_API_BASE') ?? 'https://4mytarot.com',
    googleWebClientId: env('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID') ?? null,
    googleIosClientId: env('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID') ?? null,
    googleAndroidClientId: env('EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID') ?? null,
    revenueCatIosKey: env('EXPO_PUBLIC_REVENUECAT_IOS_KEY') ?? null,
    revenueCatAndroidKey: env('EXPO_PUBLIC_REVENUECAT_ANDROID_KEY') ?? null,
    // EAS project id (push tokens need it); set after `eas init`.
    eas: EAS_PROJECT_ID ? { projectId: EAS_PROJECT_ID } : undefined,
  },
});
