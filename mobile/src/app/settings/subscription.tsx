import { router, Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, View } from 'react-native';

import { api } from '@/api';
import type { PaymentsResponse } from '@/api/accountTypes';
import { PURCHASES_ENABLED } from '@/config';
import { formatAmount, manageWay, planKey } from '@/features/settings/logic';
import { SettingsGroup } from '@/features/settings/rows';
import { useRemote } from '@/lib/remote';
import { purchases } from '@/purchases/client';
import { useAuth } from '@/state/auth';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { RemoteView } from '@/ui/RemoteView';
import { Screen } from '@/ui/Screen';
import { EmptyState, SkeletonList } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const STORE_NAMES = { app_store: 'App Store', play_store: 'Google Play' } as const;

/**
 * My subscription: plan, status and period (GET /api/me/payments), credits, payment history.
 * Store subscriptions are managed in the store; website (Stripe) subscriptions on the website —
 * the app only says so (no checkout link, store rules).
 */
export default function Subscription() {
  const { lang, t } = useSettings();
  const { status, user, entitlements, refreshMe } = useAuth();
  const styles = useStyles();
  const remote = useRemote<PaymentsResponse>(status === 'signedIn' && user ? `payments.${user.id}` : null, api.payments, 60_000);
  const [refreshing, setRefreshing] = useState(false);
  const date = useCallback((iso: string | null) => (iso ? new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : ''), [lang]);

  if (status !== 'signedIn') {
    return (
      <Screen underHeader>
        <Stack.Screen options={{ title: t('profile.subscription.title') }} />
        <EmptyState icon="diamond-outline" title={t('profile.settings.signedOutTitle')} text={t('profile.settings.signedOutText')} action={t('account.signIn')} onAction={() => router.replace('/account')} />
      </Screen>
    );
  }

  const onRefresh = async () => {
    setRefreshing(true);
    remote.reload();
    await refreshMe();
    setRefreshing(false);
  };

  return (
    <Screen underHeader onRefresh={onRefresh} refreshing={refreshing}>
      <Stack.Screen options={{ title: t('profile.subscription.title') }} />
      <RemoteView state={remote} skeleton={<SkeletonList count={2} lines={3} />}>
        {(data) => {
          const sub = data.subscription;
          const way = manageWay(sub);
          const store = way === 'app_store' || way === 'play_store' ? STORE_NAMES[way] : null;
          const credits = entitlements?.singleReadings ?? data.unusedPurchases.length;
          return (
            <>
              <Appear index={0}>
                <Panel tone="feature">
                  <View style={styles.planHead}>
                    <View style={styles.planIcon}>
                      <Icon name={sub?.active ? 'diamond' : 'diamond-outline'} size={22} />
                    </View>
                    <View style={styles.flex}>
                      <AppText variant="eyebrow">{t('profile.subscription.title')}</AppText>
                      <AppText variant="heading">
                        {sub ? t(`profile.subscription.plans.${sub.tier === 'yearly' ? 'yearly' : sub.tier === 'trial' ? 'trial' : 'monthly'}`) : t('profile.subscription.none')}
                      </AppText>
                    </View>
                    {sub ? (
                      <Badge
                        label={sub.cancelAtPeriodEnd ? t('profile.subscription.cancelled') : sub.status === 'past_due' ? t('profile.subscription.pastDue') : t('profile.subscription.active')}
                        tone={sub.cancelAtPeriodEnd || sub.status === 'past_due' ? 'danger' : 'success'}
                      />
                    ) : null}
                  </View>
                  {sub?.currentPeriodEnd ? (
                    <AppText muted>
                      {sub.cancelAtPeriodEnd ? t('profile.subscription.accessUntil', { date: date(sub.currentPeriodEnd) }) : t('profile.subscription.validUntil', { date: date(sub.currentPeriodEnd) })}
                    </AppText>
                  ) : null}
                  {sub?.cancelAtPeriodEnd ? <Notice text={t('profile.subscription.cancelledInfo')} /> : null}
                  {store ? (
                    <>
                      <AppText variant="small" muted>
                        {t('profile.subscription.storeNote', { store })}
                      </AppText>
                      {PURCHASES_ENABLED && Platform.OS !== 'web' ? (
                        <Button kind="secondary" icon="open-outline" label={t('profile.subscription.manageStore', { store })} onPress={() => void purchases.manage()} />
                      ) : null}
                    </>
                  ) : way === 'website' ? (
                    <AppText variant="small" muted>
                      {t('profile.subscription.webNote')}
                    </AppText>
                  ) : way === 'granted' ? (
                    <AppText variant="small" muted>
                      {t('profile.subscription.grantedNote')}
                    </AppText>
                  ) : PURCHASES_ENABLED ? (
                    <Button icon="sparkles-outline" label={t('settings.premiumDiscover')} onPress={() => router.push('/paywall')} />
                  ) : (
                    <AppText variant="small" muted>
                      {t('ui.premium.comingSoon')}
                    </AppText>
                  )}
                </Panel>
              </Appear>

              {credits > 0 ? (
                <Appear index={1}>
                  <Panel>
                    <AppText variant="eyebrow">{t('profile.subscription.credits')}</AppText>
                    <AppText variant="bodyStrong">{t('profile.subscription.creditsCount', { count: credits })}</AppText>
                  </Panel>
                </Appear>
              ) : null}

              <Appear index={2}>
                <SettingsGroup title={t('profile.subscription.history')}>
                  {data.payments.length === 0 ? (
                    <View style={styles.row}>
                      <AppText muted>{t('profile.subscription.noPayments')}</AppText>
                    </View>
                  ) : (
                    data.payments.map((p) => (
                      <View key={p.id} style={styles.row} accessible accessibilityLabel={`${t(`profile.subscription.plans.${planKey(p.productKey)}`)}, ${date(p.created_at)}, ${formatAmount(p.amount, p.currency, lang)}`}>
                        <View style={styles.flex}>
                          <AppText variant="bodyStrong">{t(`profile.subscription.plans.${planKey(p.productKey)}`)}</AppText>
                          <AppText variant="caption">
                            {date(p.created_at)}
                            {p.used_at ? ` · ${t('profile.subscription.usedOn', { date: date(p.used_at) })}` : ''}
                          </AppText>
                        </View>
                        <AppText variant="bodyStrong" style={styles.amount}>
                          {formatAmount(p.amount, p.currency, lang)}
                        </AppText>
                      </View>
                    ))
                  )}
                </SettingsGroup>
              </Appear>
            </>
          );
        }}
      </RemoteView>
    </Screen>
  );
}

const useStyles = makeStyles((c) => ({
  planHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  planIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, paddingHorizontal: space.lg },
  amount: { fontVariant: ['tabular-nums'] },
}));
