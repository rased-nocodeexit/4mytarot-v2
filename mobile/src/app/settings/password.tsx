import { router, Stack } from 'expo-router';
import { useState } from 'react';

import { api, isApiError, type ApiErrorCode } from '@/api';
import { haptics } from '@/lib/haptics';
import { PASSWORD_MIN } from '@/lib/validate';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';

/** Change the password (POST /api/me/password): other sessions end, this app stays signed in. */
export default function ChangePassword() {
  const t = useT();
  const { user } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [done, setDone] = useState(false);

  if (user?.hasPassword === false) {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('profile.password.title') }} />
        <Notice text={t('profile.password.social')} />
      </Screen>
    );
  }

  const submit = async () => {
    setError(null);
    if (next.length < PASSWORD_MIN) return setProblem(t('account.passwordTooShort'));
    if (next !== repeat) return setProblem(t('profile.password.mismatch'));
    setProblem(null);
    setBusy(true);
    try {
      await api.changePassword(current, next);
      haptics.success();
      setDone(true);
      setCurrent('');
      setNext('');
      setRepeat('');
    } catch (e) {
      haptics.error();
      setError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: t('profile.password.title') }} />
      <AppText muted>{t('profile.password.text')}</AppText>
      {done ? (
        <>
          <Notice tone="success" text={t('profile.password.done')} />
          <Button kind="secondary" label={t('ui.done')} onPress={() => router.back()} />
        </>
      ) : (
        <Panel>
          <Field label={t('profile.password.current')} value={current} onChangeText={setCurrent} secureTextEntry autoComplete="current-password" textContentType="password" />
          <Field
            label={t('profile.password.next')}
            hint={t('account.passwordRule')}
            value={next}
            onChangeText={setNext}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <Field
            label={t('profile.password.repeat')}
            value={repeat}
            onChangeText={setRepeat}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            error={problem}
            onSubmitEditing={submit}
          />
          {error ? <Notice tone="error" text={t(`errors.${error}`)} /> : null}
          <Button label={t('profile.password.submit')} busy={busy} disabled={!current || !next || !repeat} onPress={submit} />
        </Panel>
      )}
    </Screen>
  );
}
