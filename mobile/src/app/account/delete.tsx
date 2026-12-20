import { router } from 'expo-router';
import { useState } from 'react';

import { AuthHero } from '@/features/auth/AuthHero';

import { isApiError, type ApiErrorCode } from '@/api';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { useDialog } from '@/ui/Dialog';
import { Field } from '@/ui/Field';
import { Notice } from '@/ui/Notice';
import { haptics } from '@/lib/haptics';
import { Screen } from '@/ui/Screen';

const STORE_NAMES = { app_store: 'App Store', play_store: 'Google Play' } as const;

/**
 * Account deletion inside the app (App Store 5.1.1(v)): explain, confirm with the password
 * (accounts with one), confirm once more, delete.
 */
export default function DeleteAccount() {
  const t = useT();
  const { status, user, entitlements, deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const dialog = useDialog();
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
    const ok = await dialog.confirm({
      icon: 'trash-outline',
      title: t('account.deleteFinalTitle'),
      message: t('account.deleteFinalText'),
      confirmLabel: t('account.deleteButton'),
      destructive: true,
    });
    if (!ok) return;
    setBusy(true);
    setError(null);
    try {
      const store = await deleteAccount(needsPassword ? password : undefined);
      haptics.success();
      setDone({ store });
    } catch (e) {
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
      <Button kind="danger" icon="trash-outline" label={t('account.deleteButton')} busy={busy} disabled={needsPassword && !password} onPress={() => void submit()} />
    </Screen>
  );
}
