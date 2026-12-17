import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Switch, View } from 'react-native';

import { APP_VERSION } from '@/config';
import { LANGS } from '@/content/types';
import { homeUrl, legalUrl, type LegalPage } from '@/i18n/links';
import { LANGUAGE_NAMES } from '@/i18n/translate';
import { DEFAULT_REMINDER_TIME, shiftTime } from '@/notifications/links';
import { ensurePermission } from '@/notifications/reminder';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { TimeStepper } from '@/ui/TimeStepper';
import { colors, HIT, space } from '@/ui/theme';

/** Settings: account, language, daily reminder, disclaimer, legal pages, version. */
export default function Settings() {
  const { lang, settings, update, t } = useSettings();
  const { status, user, signOut } = useAuth();
  const [denied, setDenied] = useState(false);
  const [lastTime, setLastTime] = useState(settings.reminderTime ?? DEFAULT_REMINDER_TIME);
  const [signingOut, setSigningOut] = useState(false);

  const toggleReminder = async (on: boolean) => {
    setDenied(false);
    if (!on) {
      await update({ reminderTime: null });
      return;
    }
    if (Platform.OS !== 'web' && !(await ensurePermission())) {
      setDenied(true);
      return;
    }
    await update({ reminderTime: lastTime });
  };

  const changeTime = (delta: number) => {
    const next = shiftTime(settings.reminderTime ?? lastTime, delta);
    setLastTime(next);
    void update({ reminderTime: next });
  };

  const open = (url: string) => WebBrowser.openBrowserAsync(url).catch(() => Linking.openURL(url));

  return (
    <Screen>
      <AppText variant="display">{t('settings.title')}</AppText>

      <Section title={t('settings.account')}>
        {status === 'signedIn' && user ? (
          <>
            <AppText>{t('account.signedInAs', { email: user.email })}</AppText>
            <Button
              kind="secondary"
              label={t('account.signOut')}
              busy={signingOut}
              onPress={async () => {
                setSigningOut(true);
                await signOut();
                setSigningOut(false);
              }}
            />
            <Button kind="ghost" label={t('account.deleteTitle')} onPress={() => router.push('/account/delete')} />
          </>
        ) : (
          <Button label={t('settings.signInPrompt')} onPress={() => router.push('/account')} />
        )}
      </Section>

      <Section title={t('settings.language')}>
        <View style={styles.chips}>
          {LANGS.map((code) => (
            <Chip key={code} label={LANGUAGE_NAMES[code]} selected={code === lang} onPress={() => update({ lang: code })} />
          ))}
        </View>
      </Section>

      <Section title={t('settings.reminder')}>
        <View style={styles.switchRow}>
          <AppText style={styles.switchLabel} nativeID="reminder-label">
            {t('settings.reminderSwitch')}
          </AppText>
          <Switch
            accessibilityLabel={t('settings.reminderSwitch')}
            value={settings.reminderTime !== null}
            onValueChange={toggleReminder}
            trackColor={{ false: colors.surfaceSunken, true: colors.accent }}
            thumbColor={colors.ink}
            ios_backgroundColor={colors.surfaceSunken}
            // react-native-web colours the active thumb separately.
            {...(Platform.OS === 'web' ? ({ activeThumbColor: colors.ink } as object) : {})}
          />
        </View>
        {settings.reminderTime !== null && (
          <TimeStepper
            value={settings.reminderTime}
            label={t('settings.reminderTime')}
            earlierLabel={t('settings.earlier')}
            laterLabel={t('settings.later')}
            onChange={changeTime}
          />
        )}
        {denied && (
          <>
            <Notice tone="error" text={t('settings.permissionDenied')} />
            <Button kind="secondary" label={t('settings.openSystemSettings')} onPress={() => Linking.openSettings()} />
          </>
        )}
      </Section>

      <Section title={t('disclaimer.title')}>
        <AppText variant="small">{t('disclaimer.text')}</AppText>
      </Section>

      <Section title={t('settings.about')}>
        {(['privacy', 'terms', 'imprint'] as LegalPage[]).map((page) => (
          <LinkRow key={page} label={t(`settings.${page}`)} onPress={() => open(legalUrl(lang, page))} />
        ))}
        <LinkRow label={t('settings.website')} onPress={() => open(homeUrl(lang))} />
        <AppText variant="caption">{t('settings.version', { version: APP_VERSION })}</AppText>
      </Section>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Panel>
      <AppText variant="eyebrow" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </Panel>
  );
}

function LinkRow({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <AppText style={styles.linkText}>{label}</AppText>
      <Ionicons name="open-outline" size={18} color={colors.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT },
  switchLabel: { flex: 1 },
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: HIT, borderBottomWidth: 1, borderBottomColor: colors.line },
  linkText: { color: colors.link },
  pressed: { opacity: 0.7 },
});
