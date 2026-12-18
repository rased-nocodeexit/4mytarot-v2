import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { api, isApiError, type ApiErrorCode } from '@/api';
import { AuthHero } from '@/features/auth/AuthHero';
import { haptics } from '@/lib/haptics';
import { isCode, isEmail } from '@/lib/validate';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';

const RESEND_WAIT = 30;

/** The 6-digit code from the confirmation mail; signs in on success. A new mail can be requested. */
export default function Verify() {
  const { lang, t } = useSettings();
  const { verifyCode } = useAuth();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const submit = async () => {
    if (!isCode(code)) {
      setError(t('account.codeInvalid'));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await verifyCode(email, code);
      haptics.success();
      router.dismissAll();
    } catch (e) {
      haptics.error();
      const c: ApiErrorCode = isApiError(e) ? e.code : 'unknown';
      setError(t(`errors.${c}`));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setResent('busy');
    try {
      await api.resendVerification(email.trim(), lang);
      setResent('sent');
      setWait(RESEND_WAIT);
    } catch {
      setResent('error');
    }
  };

  return (
    <Screen underHeader>
      <AuthHero icon="mail-unread-outline" text={t('account.verifyText', { email: email || '…' })} />
      <Panel>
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
          style={{ fontSize: 26, letterSpacing: 8, textAlign: 'center' }}
        />
        {error && <Notice tone="error" text={error} />}
        <Button label={t('account.verify')} busy={busy} disabled={code.length !== 6 || !email} onPress={submit} />
      </Panel>
      {resent === 'sent' ? <Notice tone="success" text={t('profile.settings.resendSent')} /> : null}
      {resent === 'error' ? <Notice tone="error" text={t('profile.settings.resendError')} /> : null}
      <Button
        kind="ghost"
        icon="refresh"
        label={wait > 0 ? `${t('profile.settings.resend')} (${wait})` : t('profile.settings.resend')}
        busy={resent === 'busy'}
        disabled={wait > 0 || !isEmail(email)}
        onPress={resend}
      />
    </Screen>
  );
}
