import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { isApiError, type ApiErrorCode } from '@/api';
import { isCode } from '@/lib/validate';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';

/** The 6-digit code from the confirmation mail; signs in on success. */
export default function Verify() {
  const t = useT();
  const { verifyCode } = useAuth();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!isCode(code)) {
      setError(t('account.codeInvalid'));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await verifyCode(email, code);
      router.dismissAll();
    } catch (e) {
      const c: ApiErrorCode = isApiError(e) ? e.code : 'unknown';
      setError(t(`errors.${c}`));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <AppText>{t('account.verifyText', { email: email || '…' })}</AppText>
      {!params.email && (
        <Field label={t('account.email')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      )}
      <Field
        label={t('account.code')}
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
      />
      {error && <Notice tone="error" text={error} />}
      <Button label={t('account.verify')} busy={busy} disabled={code.length !== 6 || !email} onPress={submit} />
    </Screen>
  );
}
