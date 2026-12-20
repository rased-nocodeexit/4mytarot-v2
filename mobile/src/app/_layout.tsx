import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold } from '@expo-google-fonts/geist';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import { getFocusedRouteNameFromRoute } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PARTNER_AREA_ENABLED, PURCHASES_ENABLED } from '@/config';
import type { StringKey } from '@/i18n/types';
import { routeForUrl } from '@/notifications/links';
import { cancelDailyReminder, configureNotifications, registerPush, scheduleDailyReminder, unregisterPush } from '@/notifications/reminder';
import { purchases } from '@/purchases/client';
import { AiConsentProvider } from '@/state/aiConsent';
import { AuthProvider, useAuth } from '@/state/auth';
import { ContentProvider } from '@/state/content';
import { JournalProvider } from '@/state/journal';
import { SettingsProvider, useSettings } from '@/state/settings';
import { DialogProvider } from '@/ui/Dialog';
import { OfflineBanner } from '@/ui/OfflineBanner';
import { AppThemeProvider, useTheme } from '@/ui/ThemeProvider';
import { darkPalette, fonts } from '@/ui/theme';

void SplashScreen.preventAutoHideAsync();
configureNotifications();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
  });

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: darkPalette.surface }}>
      <SettingsProvider>
        <AppThemeProvider>
          <NavigationTheme>
            <AuthProvider>
              <AiConsentProvider>
                <ContentProvider>
                  <JournalProvider>
                    <DialogProvider>
                      <RootStack fontsReady={fontsLoaded || !!fontError} />
                    </DialogProvider>
                  </JournalProvider>
                </ContentProvider>
              </AiConsentProvider>
            </AuthProvider>
          </NavigationTheme>
        </AppThemeProvider>
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}

/** React Navigation's theme and the status bar follow the app palette (night or ivory). */
function NavigationTheme({ children }: { children: ReactNode }) {
  const { colors, scheme } = useTheme();
  const value = useMemo(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: scheme === 'dark',
      colors: { ...base.colors, background: colors.surface, card: colors.surface, text: colors.ink, border: colors.line, primary: colors.accent, notification: colors.accent },
    };
  }, [colors, scheme]);
  return (
    <ThemeProvider value={value}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeProvider>
  );
}

/** Tab route → its title (the tabs layout uses the same keys). */
const TAB_TITLES: Record<string, StringKey> = { index: 'tabs.today', draw: 'tabs.draw', foryou: 'tabs.forYou', explore: 'tabs.explore', journal: 'tabs.journal' };

function RootStack({ fontsReady }: { fontsReady: boolean }) {
  const { ready, settings, t } = useSettings();
  const { colors } = useTheme();
  const appReady = ready && fontsReady;

  useEffect(() => {
    if (appReady) void SplashScreen.hideAsync();
  }, [appReady]);

  useNotificationLinks(appReady && settings.onboarded);
  useReminderSync(appReady);
  usePurchasesIdentity();

  if (!appReady) return null;

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.accent,
          headerTitleStyle: { fontFamily: fonts.display, fontSize: 21, color: colors.ink },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.surface },
          animation: 'default',
        }}
      >
        {/* A blocked screen goes to the other group (without redirectTo the router falls back to an arbitrary screen: a fresh install opened the astro profile). */}
        <Stack.Protected guard={settings.onboarded} redirectTo="onboarding">
          {/* The title names the open tab: a pushed screen's back button is announced with it (it said "(tabs), back"). */}
          <Stack.Screen name="(tabs)" options={({ route }) => ({ headerShown: false, title: t(TAB_TITLES[getFocusedRouteNameFromRoute(route) ?? 'index'] ?? 'tabs.today') })} />
          <Stack.Screen name="draw/[spread]" options={{ title: '', gestureEnabled: false }} />
          <Stack.Screen name="reading/[id]" options={{ title: t('journal.title') }} />
          <Stack.Screen name="account/index" options={{ title: t('account.signInTitle') }} />
          <Stack.Screen name="account/register" options={{ title: t('account.registerTitle') }} />
          <Stack.Screen name="account/verify" options={{ title: t('account.verifyTitle') }} />
          <Stack.Screen name="account/forgot" options={{ title: t('account.forgotTitle') }} />
          <Stack.Screen name="account/delete" options={{ title: t('account.deleteTitle') }} />
          <Stack.Screen name="paywall" options={{ headerShown: false, presentation: 'modal' }} />
          <Stack.Screen name="daily-card" options={{ headerShown: false }} />
          <Stack.Screen name="horoscope/[sign]" options={{ title: t('horoscope.title') }} />
          <Stack.Screen name="signs" options={{ title: t('signs.title') }} />
          <Stack.Screen name="moon" options={{ title: t('moon.title') }} />
          <Stack.Screen name="ascendant" options={{ title: t('ascendant.title') }} />
          <Stack.Screen name="tools/yes-no" options={{ title: t('explore.yesNo') }} />
          <Stack.Screen name="tools/love" options={{ title: t('explore.love') }} />
          <Stack.Screen name="tools/birth-card" options={{ title: t('explore.birthCard') }} />
          <Stack.Screen name="tools/year-card" options={{ title: t('explore.yearCard') }} />
          <Stack.Screen name="lexicon/index" options={{ title: t('lexicon.title') }} />
          <Stack.Screen name="card/[id]" options={{ title: '' }} />
          <Stack.Screen name="insights" options={{ title: t('insights.title') }} />
          <Stack.Screen name="profile/birth" options={{ title: t('birth.title') }} />
          <Stack.Screen name="settings/index" options={{ title: t('tabs.settings') }} />
          {/* Partner programme only with EXPO_PUBLIC_PARTNER_AREA=1 (store rules, src/config.ts); a link to it otherwise lands on the tabs. */}
          <Stack.Protected guard={PARTNER_AREA_ENABLED} redirectTo="(tabs)">
            {['index', 'account', 'commissions', 'promote', 'referrals', 'signup', 'statements'].map((name) => (
              <Stack.Screen key={name} name={`partner/${name}`} />
            ))}
          </Stack.Protected>
        </Stack.Protected>
        <Stack.Protected guard={!settings.onboarded} redirectTo="(tabs)">
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
      <OfflineBanner />
    </>
  );
}

/** A tapped daily-card notification opens today's card (cold start and running app). */
function useNotificationLinks(enabled: boolean) {
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    const open = (response: Notifications.NotificationResponse | null) => {
      const url = response?.notification.request.content.data?.url;
      const route = routeForUrl(typeof url === 'string' ? url : null);
      if (route) router.navigate(route);
    };
    Notifications.getLastNotificationResponseAsync().then(open).catch(() => undefined);
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [enabled]);
}

/**
 * Keeps the daily reminder at the chosen time and in the UI language: registered with the
 * server when signed in (it pushes at that time), else scheduled locally (offline, no account).
 * Never asks for permission (that happens only when the user turns the reminder on); without
 * it, nothing is scheduled. With the reminder off, the server drops this device's push token.
 */
function useReminderSync(enabled: boolean) {
  const { settings, lang, t } = useSettings();
  const { status } = useAuth();
  const time = settings.reminderTime;
  // Back from the system settings (permission may have changed): sync again.
  const [resumed, setResumed] = useState(0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setResumed((n) => n + 1);
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    (async () => {
      // Signed in, the server sends the reminder (push); otherwise, or if that fails, a local one.
      // Without a reminder the server keeps no push token for this device (privacy label: token only with the reminder on).
      if (status === 'signedIn' && !time) await unregisterPush().catch(() => undefined);
      const byServer = status === 'signedIn' && time ? await registerPush(lang, time).catch(() => false) : false;
      if (time && !byServer) await scheduleDailyReminder(time, { title: t('settings.notificationTitle'), body: t('settings.notificationBody') });
      else await cancelDailyReminder();
    })().catch(() => undefined);
  }, [enabled, time, lang, status, t, resumed]);
}

/**
 * RevenueCat's app user id is our account id: purchases belong to the signed-in account and
 * the server's webhook grants premium to it. Signed out, the store identity is reset.
 */
function usePurchasesIdentity() {
  const { status, user } = useAuth();
  const userId = status === 'signedIn' ? (user?.id ?? null) : null;
  useEffect(() => {
    if (!PURCHASES_ENABLED || status === 'loading') return;
    purchases.identify(userId).catch(() => undefined);
  }, [status, userId]);
}
