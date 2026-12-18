import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { api } from '@/api';
import { SettingsGroup, SettingsRow } from '@/features/settings/rows';
import { initials } from '@/features/TabHeader';
import { LANGUAGE_NAMES } from '@/i18n/translate';
import { haptics } from '@/lib/haptics';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { EmptyState } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, space } from '@/ui/theme';

/** Account information: display name, language (follows the app), e-mail verification, security. */
export default function AccountSettings() {
  const { lang, t } = useSettings();
  const { status, user, refreshMe } = useAuth();
  const styles = useStyles();
  const [name, setName] = useState(user?.displayName ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<'ok' | 'error' | null>(null);
  const [resend, setResend] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');

  if (status !== 'signedIn' || !user) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('profile.settings.profileTitle') }} />
        <EmptyState icon="person-circle-outline" title={t('profile.settings.signedOutTitle')} text={t('profile.settings.signedOutText')} action={t('account.signIn')} onAction={() => router.replace('/account')} />
      </Screen>
    );
  }

  const changed = name.trim() !== (user.displayName ?? '').trim();
  const save = async () => {
    setSaving(true);
    setSaved(null);
    try {
      await api.updateProfile({ displayName: name.trim() || null });
      await refreshMe();
      haptics.success();
      setSaved('ok');
    } catch {
      setSaved('error');
    } finally {
      setSaving(false);
    }
  };

  const resendMail = async () => {
    setResend('busy');
    try {
      await api.resendVerification(user.email, lang);
      setResend('sent');
    } catch {
      setResend('error');
    }
  };

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t('profile.settings.profileTitle') }} />
      <View style={styles.head}>
        <View style={styles.avatar}>
          <AppText style={styles.initials} maxFontSizeMultiplier={1.3}>
            {initials(user.displayName, user.email)}
          </AppText>
        </View>
        <AppText variant="title" center numberOfLines={2}>
          {user.displayName?.trim() || user.email.split('@')[0]}
        </AppText>
        <AppText muted center>
          {user.email}
        </AppText>
      </View>

      <Panel>
        <Field
          label={t('profile.settings.displayName')}
          placeholder={t('profile.settings.displayNamePlaceholder')}
          value={name}
          onChangeText={(v) => {
            setName(v);
            setSaved(null);
          }}
          maxLength={80}
          autoComplete="name"
          textContentType="name"
          returnKeyType="done"
          onSubmitEditing={() => changed && void save()}
        />
        {saved === 'ok' ? <Notice tone="success" text={t('profile.settings.saved')} /> : null}
        {saved === 'error' ? <Notice tone="error" text={t('profile.settings.saveError')} /> : null}
        <Button label={t('profile.settings.save')} busy={saving} disabled={!changed} onPress={save} />
      </Panel>

      <SettingsGroup title={t('profile.settings.language')} footer={t('profile.settings.languageHint')}>
        <SettingsRow icon="language-outline" title={LANGUAGE_NAMES[lang]} />
      </SettingsGroup>

      <SettingsGroup title={t('profile.settings.emailVerification')}>
        <View style={styles.padded}>
          <View style={styles.verifyRow}>
            <AppText style={styles.flex}>{user.emailVerified === false ? t('profile.settings.emailNotVerified') : t('profile.settings.emailVerified')}</AppText>
            <Badge
              label={user.emailVerified === false ? t('profile.settings.notVerifiedBadge') : t('profile.settings.verifiedBadge')}
              tone={user.emailVerified === false ? 'danger' : 'success'}
            />
          </View>
          {user.emailVerified === false ? (
            <>
              {resend === 'sent' ? <Notice tone="success" text={t('profile.settings.resendSent')} /> : null}
              {resend === 'error' ? <Notice tone="error" text={t('profile.settings.resendError')} /> : null}
              {resend !== 'sent' ? <Button kind="secondary" small icon="mail-outline" label={t('profile.settings.resend')} busy={resend === 'busy'} onPress={resendMail} /> : null}
            </>
          ) : null}
        </View>
      </SettingsGroup>

      <SettingsGroup title={t('profile.password.title')} footer={user.hasPassword === false ? t('profile.password.social') : undefined}>
        {user.hasPassword !== false ? <SettingsRow icon="key-outline" title={t('profile.password.title')} onPress={() => router.push('/settings/password')} /> : null}
        <SettingsRow icon="planet-outline" title={t('birth.title')} onPress={() => router.push('/profile/birth')} />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsRow icon="trash-outline" tone="danger" title={t('account.deleteTitle')} onPress={() => router.push('/account/delete')} />
      </SettingsGroup>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  head: { alignItems: 'center', gap: space.xs, paddingVertical: space.md },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.accentSoft,
    borderWidth: 1,
    borderColor: c.lineStrong,
    marginBottom: space.sm,
  },
  initials: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: c.accent },
  padded: { padding: space.lg, gap: space.md },
  verifyRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1 },
}));
