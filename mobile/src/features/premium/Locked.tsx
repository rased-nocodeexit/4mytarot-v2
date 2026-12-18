import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { PURCHASES_ENABLED } from '@/config';
import { useAuth } from '@/state/auth';
import { useT } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Panel } from '@/ui/Panel';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

import { premiumState, unlockPath, type PremiumState } from './access';

export function usePremium(): PremiumState {
  const { status, entitlements } = useAuth();
  return useMemo(() => premiumState(status === 'signedIn', entitlements), [status, entitlements]);
}

/**
 * A locked premium place, shown elegantly: what it is, why it is locked and the one way
 * forward (sign in → paywall, or an explanation while store purchases are off).
 * `features` lists what unlocking brings (e.g. the website's teaser features).
 */
export function Locked({
  title,
  text,
  features,
  needsYearly,
  cta,
  compact,
}: {
  title: string;
  text?: string;
  features?: readonly string[];
  needsYearly?: boolean;
  /** Custom button label (else "Unlock with Premium" / "Sign in to unlock"). */
  cta?: string;
  compact?: boolean;
}) {
  const t = useT();
  const styles = useStyles();
  const state = usePremium();
  const path = unlockPath(state, PURCHASES_ENABLED, needsYearly);
  if (path === 'open') return null;
  return (
    <Panel tone="feature" style={compact ? undefined : styles.panel} accessibilityLabel={`${t('ui.premium.locked')}: ${title}`}>
      <View style={styles.head}>
        <View style={styles.lock}>
          <Icon name="lock-closed" size={16} />
        </View>
        <Badge label={needsYearly ? t('ui.premium.yearly') : t('ui.premium.title')} tone="premium" />
      </View>
      <AppText variant={compact ? 'bodyStrong' : 'heading'}>{title}</AppText>
      {text ? (
        <AppText variant="small" muted>
          {text}
        </AppText>
      ) : null}
      {features?.length ? (
        <View style={styles.features}>
          {features.map((f, i) => (
            <View key={i} style={styles.feature}>
              <Icon name="sparkles" size={14} />
              <AppText variant="small" style={styles.featureText}>
                {f}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
      {path === 'signIn' ? (
        <Button kind="secondary" icon="person-circle-outline" label={cta ?? t('ui.premium.signIn')} onPress={() => router.push('/account')} />
      ) : path === 'paywall' ? (
        <Button icon="diamond-outline" label={cta ?? t('ui.premium.unlock')} onPress={() => router.push('/paywall')} />
      ) : (
        <AppText variant="caption">{t('ui.premium.comingSoon')}</AppText>
      )}
    </Panel>
  );
}

const useStyles = makeStyles((c) => ({
  panel: { paddingVertical: space.xl },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  lock: { width: 30, height: 30, borderRadius: 15, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  features: { gap: space.sm },
  feature: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  featureText: { flex: 1 },
}));
