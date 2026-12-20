import { router, Stack } from 'expo-router';
import { useState } from 'react';

import { api } from '@/api';
import type { AccountSettings, EmailOptIns, WeeklyImpulseTheme } from '@/api/accountTypes';
import { EMAIL_OPT_INS } from '@/features/settings/logic';
import { ChoiceRow, SettingsGroup, SwitchRow } from '@/features/settings/rows';
import { useRemote, writeCached } from '@/lib/remote';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { useDialog } from '@/ui/Dialog';
import { Notice } from '@/ui/Notice';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { EmptyState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import type { IconName } from '@/ui/Icon';

const ICONS: Record<keyof EmailOptIns, IconName> = {
  weeklyImpulse: 'calendar-outline',
  monthlyMessage: 'mail-open-outline',
  annualReading: 'star-outline',
  lunarEvents: 'moon-outline',
  dailyHoroscope: 'sunny-outline',
};

const THEMES: WeeklyImpulseTheme[] = ['general', 'love', 'career', 'spirituality'];

/**
 * E-mail notifications of the account (the website's settings): weekly impulse, monthly message,
 * annual reading, new moon reminders, the daily horoscope newsletter, and the weekly impulse's
 * theme. Each change is saved at once (PATCH /api/me/profile).
 */
export default function NotificationSettings() {
  const t = useT();
  const { status, user } = useAuth();
  const dialog = useDialog();
  const cacheKey = status === 'signedIn' && user ? `account.settings.${user.id}` : null;
  const remote = useRemote<AccountSettings>(cacheKey, api.accountSettings, 60_000);
  // Changes made here, shown at once and kept until the server copy has them.
  const [optInChanges, setOptInChanges] = useState<Partial<EmailOptIns>>({});
  const [themeChange, setThemeChange] = useState<WeeklyImpulseTheme | null>(null);
  const optIns: EmailOptIns | null = remote.data ? { ...remote.data.emailOptIns, ...optInChanges } : null;
  const theme: WeeklyImpulseTheme = themeChange ?? remote.data?.weeklyImpulseTheme ?? 'general';
  const [error, setError] = useState(false);

  if (status !== 'signedIn') {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('profile.settings.emails.title') }} />
        <EmptyState icon="mail-outline" title={t('profile.settings.newsletter')} text={t('profile.settings.newsletterText')} action={t('account.signIn')} onAction={() => router.replace('/account')} />
      </Screen>
    );
  }

  const toggle = async (key: keyof EmailOptIns, on: boolean) => {
    if (!optIns) return;
    const before = optInChanges;
    setOptInChanges({ ...optInChanges, [key]: on });
    setError(false);
    try {
      await api.updateProfile({ emailOptIns: { [key]: on } });
      dialog.toast(on ? t('dialog.emails.on') : t('dialog.emails.off'));
      if (remote.data && cacheKey) await writeCached(cacheKey, { ...remote.data, emailOptIns: { ...remote.data.emailOptIns, ...optInChanges, [key]: on } });
    } catch {
      setOptInChanges(before);
      setError(true);
    }
  };

  const chooseTheme = async (next: WeeklyImpulseTheme) => {
    const before = themeChange;
    setThemeChange(next);
    setError(false);
    try {
      await api.updateProfile({ weeklyImpulseTheme: next });
      if (remote.data && cacheKey) await writeCached(cacheKey, { ...remote.data, weeklyImpulseTheme: next });
    } catch {
      setThemeChange(before);
      setError(true);
    }
  };

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t('profile.settings.emails.title') }} />
      <AppText muted>{t('profile.settings.emails.intro')}</AppText>
      {error ? <Notice tone="error" text={t('profile.settings.emails.saveError')} /> : null}
      <RemoteView state={remote} skeleton={<SkeletonList count={2} lines={3} />}>
        {() =>
          optIns ? (
            <>
              <SettingsGroup title={t('profile.settings.emails.title')}>
                {EMAIL_OPT_INS.map((key) => (
                  <SwitchRow
                    key={key}
                    icon={ICONS[key]}
                    title={t(`profile.settings.emails.${key}`)}
                    text={t(`profile.settings.emails.${key}Text`)}
                    value={optIns[key]}
                    onChange={(on) => void toggle(key, on)}
                  />
                ))}
              </SettingsGroup>
              <SettingsGroup title={t('profile.settings.theme.title')} footer={t('profile.settings.theme.text')}>
                {THEMES.map((th) => (
                  <ChoiceRow key={th} title={t(`profile.settings.theme.${th}`)} selected={theme === th} onPress={() => void chooseTheme(th)} />
                ))}
              </SettingsGroup>
            </>
          ) : null
        }
      </RemoteView>
    </Screen>
  );
}
