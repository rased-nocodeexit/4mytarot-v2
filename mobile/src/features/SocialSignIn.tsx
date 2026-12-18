import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { isApiError, type ApiErrorCode } from '@/api';
import { APPLE_SIGN_IN_ENABLED, GOOGLE_SIGN_IN_ENABLED } from '@/config';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, space } from '@/ui/theme';

/**
 * Sign in with Apple (iOS) and Google (once its client ids exist). Apple is always offered on
 * iOS, so it is there whenever Google is (App Store rule 4.8).
 */
export function SocialSignIn() {
  const t = useT();
  const { signInWithApple, signInWithGoogle } = useAuth();
  const styles = useStyles();
  const { scheme } = useTheme();
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [error, setError] = useState<ApiErrorCode | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (APPLE_SIGN_IN_ENABLED) AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => setAppleAvailable(false));
  }, []);

  if (!appleAvailable && !GOOGLE_SIGN_IN_ENABLED) return null;

  const run = async (fn: () => Promise<boolean>) => {
    setError(null);
    setBusy(true);
    try {
      if (await fn()) router.back();
    } catch (e) {
      setError(isApiError(e) ? e.code : 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      {appleAvailable && (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={scheme === 'dark' ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
          cornerRadius={HIT}
          style={styles.apple}
          onPress={() => run(signInWithApple)}
        />
      )}
      {GOOGLE_SIGN_IN_ENABLED && <Button kind="secondary" icon="logo-google" label={t('account.google')} busy={busy} onPress={() => run(signInWithGoogle)} />}
      {error && <Notice tone="error" text={t(`errors.${error}`)} />}
      <View style={styles.or}>
        <View style={styles.line} />
        <AppText variant="caption">{t('account.or')}</AppText>
        <View style={styles.line} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.md },
  apple: { height: HIT + 4, width: '100%' },
  or: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  line: { flex: 1, height: 1, backgroundColor: c.line },
}));
