import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { isApiError, type ApiErrorCode } from '@/api';
import { SocialSignIn } from '@/features/SocialSignIn';
import { isEmail, PASSWORD_MIN } from '@/lib/validate';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { colors, HIT, space } from '@/ui/theme';

/** Create an account: email, password, optional name, 18+; then the 6-digit code. */
export default function Register() {
  const t = useT();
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
    if (next.email || next.password || next.age) return;
    setBusy(true);
    try {
      await register({ email, password, name });
      router.replace({ pathname: '/account/verify', params: { email: email.trim() } });
    } catch (e) {
      setError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <SocialSignIn />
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
        onPress={() => setAdult(!adult)}
        style={styles.check}
      >
        <Ionicons name={adult ? 'checkbox' : 'square-outline'} size={26} color={colors.accent} />
        <AppText style={styles.checkText}>{t('account.ageConfirm')}</AppText>
      </Pressable>
      {problems.age && <Notice tone="error" text={problems.age} />}
      {error && <Notice tone="error" text={t(`errors.${error}`)} />}
      <Button label={t('account.createAccount')} busy={busy} onPress={submit} />
      <Button kind="ghost" label={t('account.haveAccount')} onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  check: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT },
  checkText: { flex: 1 },
});
