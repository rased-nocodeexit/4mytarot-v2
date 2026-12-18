import { router } from 'expo-router';
import { useState } from 'react';

import { AuthHero } from '@/features/auth/AuthHero';

import { isApiError, type ApiErrorCode } from '@/api';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { haptics } from '@/lib/haptics';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';

const STORE_NAMES = { app_store: 'App Store', play_store: 'Google Play' } as const;

/**
 * Account deletion inside the app (App Store 5.1.1(v)): explain, confirm with the password
 * (accounts with one), confirm once more, delete.
 */
export default function DeleteAccount() {
  const t = useT();
  const { status, user, entitlements, deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [done, setDone] = useState<null | { store: keyof typeof STORE_NAMES | null }>(null);

  if (done) {
    return (
      <Screen underHeader>
        <AuthHero icon="checkmark-circle-outline" />
        <Notice tone="success" text={done.store ? t('account.storeSubscription', { store: STORE_NAMES[done.store] }) : t('account.deleted')} />
        <Button label={t('common.close')} onPress={() => router.dismissAll()} />
      </Screen>
    );
  }

  if (status !== 'signedIn' || !user) {
    return (
      <Screen underHeader>
        <Notice text={t('errors.unauthorized')} />
      </Screen>
    );
  }

  const needsPassword = user.hasPassword !== false;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const store = await deleteAccount(needsPassword ? password : undefined);
      haptics.success();
      setDone({ store });
    } catch (e) {
      setConfirming(false);
      setError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen underHeader>
      <AuthHero icon="trash-outline" text={t('account.deleteText')} />
      {/* Before deleting (Apple): billing of a store subscription goes on until it is cancelled in the store. */}
      {entitlements?.subscription && <Notice text={t('account.deleteStoreNote')} />}
      {needsPassword && (
        <Field
          label={t('account.deletePassword')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
        />
      )}
      {error && <Notice tone="error" text={t(`errors.${error}`)} />}
      {confirming ? (
        <Panel tone="danger">
          <AppText variant="bodyStrong">{t('account.deleteFinalTitle')}</AppText>
          <AppText>{t('account.deleteFinalText')}</AppText>
          <Button kind="danger" label={t('account.deleteButton')} busy={busy} onPress={submit} />
          <Button kind="ghost" label={t('common.cancel')} onPress={() => setConfirming(false)} />
        </Panel>
      ) : (
        <Button kind="danger" label={t('account.deleteButton')} disabled={needsPassword && !password} onPress={() => setConfirming(true)} />
      )}
    </Screen>
  );
}
