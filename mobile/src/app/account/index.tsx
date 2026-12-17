import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { isApiError, type ApiErrorCode } from '@/api';
import { SocialSignIn } from '@/features/SocialSignIn';
import { isEmail } from '@/lib/validate';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { space } from '@/ui/theme';

/** Sign in with email and password (or Apple / Google). */
export default function SignIn() {
  const t = useT();
  const { status, user, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  if (status === 'signedIn' && user) {
    return (
      <Screen underHeader>
        <Notice tone="success" text={t('account.signedInAs', { email: user.email })} />
        <Button label={t('common.continue')} onPress={() => router.back()} />
      </Screen>
    );
  }

  const submit = async () => {
    setError(null);
    if (!isEmail(email)) {
      setEmailError(t('account.invalidEmail'));
      return;
    }
    setEmailError(null);
    setBusy(true);
    try {
      await signIn(email, password);
      router.back();
    } catch (e) {
      setError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <AppText muted>{t('account.signInIntro')}</AppText>
      <SocialSignIn />
      <Field
        label={t('account.email')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        error={emailError}
      />
      <Field
        label={t('account.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={submit}
      />
      {error && <Notice tone="error" text={t(`errors.${error}`)} />}
      {error === 'email_not_verified' && (
        <Button kind="secondary" label={t('account.verify')} onPress={() => router.push({ pathname: '/account/verify', params: { email } })} />
      )}
      <Button label={t('account.signIn')} busy={busy} disabled={!email || !password} onPress={submit} />
      <Button kind="ghost" label={t('account.forgotLink')} onPress={() => router.push({ pathname: '/account/forgot', params: { email } })} />
      <View style={styles.switch}>
        <AppText muted center>
          {t('account.noAccount')}
        </AppText>
        <Button kind="secondary" label={t('account.createAccount')} onPress={() => router.push('/account/register')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  switch: { gap: space.sm, marginTop: space.lg },
});
