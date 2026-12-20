import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { isApiError, type ApiErrorCode } from '@/api';
import { AuthHero } from '@/features/auth/AuthHero';
import { haptics } from '@/lib/haptics';
import { clearResetToken, LINK_TOKEN, pendingResetToken } from '@/lib/resetToken';
import { PASSWORD_MIN } from '@/lib/validate';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';

/**
 * New password from the reset mail (universal link to the website's reset page, mapped in
 * src/lib/incomingLinks.ts). The token comes from memory (src/lib/resetToken.ts), never from
 * this route; a token in the route's params (the app's own scheme) is read once and removed
 * from the params at once. It only ever goes to POST /api/app/v1/auth/reset, over the API's
 * HTTPS base. Same rules as the website's form: 8+ characters, typed twice. Afterwards the app
 * is signed in with the new password (every other session of the account ends).
 */
export default function ResetPassword() {
  const t = useT();
  const { resetPassword } = useAuth();
  const params = useLocalSearchParams<{ token?: string }>();
  const [token, setToken] = useState<string | null>(() => pendingResetToken() ?? (typeof params.token === 'string' && LINK_TOKEN.test(params.token) ? params.token : null));
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<'form' | 'invalid' | 'done'>(() => (token ? 'form' : 'invalid'));

  // Never keep a token in the navigation state.
  useEffect(() => {
    if (params.token !== undefined) router.setParams({ token: undefined });
  }, [params.token]);

  // A newer link while the screen is open replaces the token.
  useFocusEffect(
    useCallback(() => {
      const next = pendingResetToken();
      if (next && next !== token) {
        setToken(next);
        setState('form');
        setError(null);
      }
    }, [token]),
  );

  const submit = async () => {
    setError(null);
    if (password.length < PASSWORD_MIN) return setProblem(t('passwordReset.tooShort'));
    if (password !== confirm) return setProblem(t('passwordReset.mismatch'));
    if (!token) return setState('invalid');
    setProblem(null);
    setBusy(true);
    try {
      await resetPassword(token, password);
      clearResetToken();
      setToken(null);
      setPassword('');
      setConfirm('');
      haptics.success();
      setState('done');
    } catch (e) {
      haptics.error();
      const code: ApiErrorCode = isApiError(e) ? e.code : 'unknown';
      if (code === 'invalid_token') {
        clearResetToken();
        setToken(null);
        setState('invalid');
      } else setError(code);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t('passwordReset.title') }} />
      {state === 'done' ? (
        <>
          <AuthHero icon="checkmark-circle-outline" title={t('passwordReset.success')} text={t('passwordReset.successText')} />
          <Button label={t('passwordReset.continue')} onPress={() => router.replace('/')} />
        </>
      ) : state === 'invalid' ? (
        <>
          <AuthHero icon="key-outline" title={t('passwordReset.invalidLink')} text={t('passwordReset.invalidText')} />
          <Button icon="mail-outline" label={t('passwordReset.requestNew')} onPress={() => router.replace('/account/forgot')} />
          <Button kind="ghost" label={t('passwordReset.backToLogin')} onPress={() => router.replace('/account')} />
        </>
      ) : (
        <>
          <AuthHero icon="key-outline" title={t('passwordReset.heading')} />
          <AppText muted center>
            {t('passwordReset.intro')}
          </AppText>
          <Panel>
            <Field
              label={t('passwordReset.newPassword')}
              placeholder={t('passwordReset.newPasswordPlaceholder')}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              passwordRules={`minlength: ${PASSWORD_MIN};`}
            />
            <Field
              label={t('passwordReset.confirm')}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              error={problem}
              onSubmitEditing={submit}
            />
            {error ? <Notice tone="error" text={error === 'invalid_input' ? t('passwordReset.error') : t(`errors.${error}`)} /> : null}
            <Button label={t('passwordReset.submit')} icon="lock-closed-outline" busy={busy} disabled={!password || !confirm} onPress={submit} />
          </Panel>
          <Button kind="ghost" small label={t('passwordReset.backToLogin')} onPress={() => router.replace('/account')} />
        </>
      )}
    </Screen>
  );
}
