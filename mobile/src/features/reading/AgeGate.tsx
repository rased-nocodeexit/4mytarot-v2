import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { api } from '@/api';
import { haptics } from '@/lib/haptics';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Panel } from '@/ui/Panel';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

/**
 * The website's age gate before a reading (src/features/reading/AgeGate.client.tsx): 18+ is
 * confirmed once on this device; signed in, the account's flag counts too, and a confirmation is
 * saved to the account (POST /api/me/age-verified). Device and account are kept in step.
 */
export function useAgeGate() {
  const { settings, update } = useSettings();
  const { status, user } = useAuth();
  const signedIn = status === 'signedIn';
  const accountVerified = signedIn && (user as { ageVerified?: boolean } | null)?.ageVerified === true;
  const verified = settings.ageConfirmed || accountVerified;

  useEffect(() => {
    if (!signedIn) return;
    if (accountVerified && !settings.ageConfirmed) void update({ ageConfirmed: true });
    else if (settings.ageConfirmed && !accountVerified) api.ageVerified().catch(() => undefined);
  }, [signedIn, accountVerified, settings.ageConfirmed, update]);

  const confirm = useCallback(async () => {
    await update({ ageConfirmed: true });
    if (signedIn) api.ageVerified().catch(() => undefined);
  }, [update, signedIn]);

  return { verified, confirm };
}

/** Inline gate: shield, the website's texts, a checkbox to confirm, then Confirm / Cancel. */
export function AgeGate({ onConfirmed }: { onConfirmed?: () => void }) {
  const { t } = useSettings();
  const styles = useStyles();
  const { colors } = useTheme();
  const { confirm } = useAgeGate();
  const [checked, setChecked] = useState(false);
  return (
    <Panel tone="feature" style={styles.panel}>
      <View style={styles.shield}>
        <Icon name="shield-checkmark-outline" size={28} />
      </View>
      <AppText variant="title" center>
        {t('readingFlow.age.title')}
      </AppText>
      <AppText muted center>
        {t('readingFlow.age.description')}
      </AppText>
      <View style={styles.warning}>
        <Icon name="warning-outline" size={18} />
        <AppText variant="small" style={styles.flex}>
          {t('readingFlow.age.text')}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={t('readingFlow.age.confirm')}
        onPress={() => {
          haptics.select();
          setChecked((v) => !v);
        }}
        style={({ pressed }) => [styles.check, checked && styles.checkOn, pressed && { opacity: 0.75 }]}
      >
        <View style={[styles.box, checked && styles.boxOn]}>{checked ? <Icon name="checkmark" size={16} color={colors.accentInk} /> : null}</View>
        <AppText variant="smallStrong" style={styles.flex}>
          {t('readingFlow.age.confirm')}
        </AppText>
      </Pressable>
      <Button
        icon="checkmark"
        label={t('readingFlow.age.button')}
        disabled={!checked}
        onPress={async () => {
          await confirm();
          haptics.success();
          onConfirmed?.();
        }}
      />
      <Button kind="ghost" label={t('common.cancel')} onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} />
    </Panel>
  );
}

const useStyles = makeStyles((c) => ({
  panel: { alignItems: 'stretch', gap: space.lg, paddingVertical: space.xl },
  shield: {
    alignSelf: 'center',
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: c.accentSoft,
    borderWidth: 1,
    borderColor: c.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warning: { flexDirection: 'row', gap: space.sm, padding: space.md, borderRadius: radius.control, backgroundColor: c.surfaceSunken },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: HIT + 8,
    padding: space.md,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceSunken,
  },
  checkOn: { borderColor: c.accent, backgroundColor: c.accentSoft },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: c.accent, borderColor: c.accent },
  flex: { flex: 1 },
}));
