import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { isApiError, type ApiErrorCode } from '@/api';
import { AuthHero } from '@/features/auth/AuthHero';
import { SocialSignIn } from '@/features/SocialSignIn';
import { haptics } from '@/lib/haptics';
import { isEmail, PASSWORD_MIN } from '@/lib/validate';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Icon } from '@/ui/Icon';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { HIT, space } from '@/ui/theme';

/** Create an account: email, password, optional name, 18+; then the 6-digit code. */
export default function Register() {
  const { t, update } = useSettings();
  const styles = useStyles();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [problems, setProblems] = useState<{ email?: string; password?: string; age?: string }>({});

  const submit = async () => {
    const next = {
      email: isEmail(email) ? undefined : t('account.invalidEmail'),
      password: password.length >= PASSWORD_MIN ? undefined : t('account.passwordTooShort'),
      age: adult ? undefined : t('account.ageRequired'),
    };
    setProblems(next);
    setError(null);
    if (next.email || next.password || next.age) {
      haptics.error();
      return;
    }
    setBusy(true);
    try {
      await register({ email, password, name });
      // The 18+ confirmation also counts for the age check before a reading on this device.
      await update({ ageConfirmed: true });
      router.replace({ pathname: '/account/verify', params: { email: email.trim() } });
    } catch (e) {
      haptics.error();
      setError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <AuthHero icon="sparkles-outline" text={t('account.signInIntro')} />
      <SocialSignIn />
      <Panel>
        <Field label={t('account.name')} value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
        <Field
          label={t('account.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          error={problems.email}
        />
        <Field
          label={t('account.password')}
          hint={t('account.passwordRule')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          error={problems.password}
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: adult }}
          accessibilityLabel={t('account.ageConfirm')}
          onPress={() => {
            haptics.select();
            setAdult(!adult);
          }}
          style={({ pressed }) => [styles.check, pressed && { opacity: 0.75 }]}
        >
          <Icon name={adult ? 'checkbox' : 'square-outline'} size={26} />
          <AppText style={styles.checkText}>{t('account.ageConfirm')}</AppText>
        </Pressable>
        {problems.age && <Notice tone="error" text={problems.age} />}
        {error && <Notice tone="error" text={t(`errors.${error}`)} />}
        <Button label={t('account.createAccount')} busy={busy} onPress={submit} />
      </Panel>
      <Button kind="ghost" label={t('account.haveAccount')} onPress={() => router.back()} />
    </Screen>
  );
}

const useStyles = makeStyles(() => ({
  check: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT },
  checkText: { flex: 1 },
}));
