import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { isApiError, type ApiErrorCode } from '@/api';
import { AuthHero } from '@/features/auth/AuthHero';
import { isEmail } from '@/lib/validate';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';

/** Forgotten password: the reset mail links to the website, then the app signs in with the new one. */
export default function Forgot() {
  const t = useT();
  const { forgot } = useAuth();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!isEmail(email)) {
      setError(t('account.invalidEmail'));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await forgot(email);
      setSent(true);
    } catch (e) {
      const c: ApiErrorCode = isApiError(e) ? e.code : 'unknown';
      setError(t(`errors.${c}`));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <AuthHero icon="key-outline" text={t('account.forgotText')} />
      <Panel>
        <Field label={t('account.email')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" onSubmitEditing={submit} />
        {error && <Notice tone="error" text={error} />}
        {sent ? <Notice tone="success" text={t('account.forgotSent')} /> : <Button label={t('account.forgotSend')} icon="mail-outline" busy={busy} onPress={submit} />}
      </Panel>
    </Screen>
  );
}
