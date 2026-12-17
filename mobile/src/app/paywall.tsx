import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { PURCHASES_ENABLED } from '@/config';
import { legalUrl } from '@/i18n/links';
import type { StringKey } from '@/i18n/types';
import { spreadAccess } from '@/lib/access';
import { haptics } from '@/lib/haptics';
import { purchases } from '@/purchases/client';
import { waitForPremium, type Plan, type PlanPeriod } from '@/purchases/plans';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { MAX_WIDTH, Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { colors, HIT, radius, space } from '@/ui/theme';

type Phase =
  | { step: 'loading' }
  | { step: 'plans'; plans: Plan[] }
  | { step: 'error' }
  | { step: 'activating' }
  | { step: 'timeout' }
  | { step: 'active' };

const STORE: StringKey = Platform.OS === 'android' ? 'paywall.storeAndroid' : 'paywall.storeIos';

/**
 * Premium subscription (App Store / Google Play through RevenueCat). Store rules: the price,
 * period and any trial come from the store, auto-renewal is explained before the button,
 * purchases can be restored, terms and privacy are linked; there is no link to the website's
 * checkout. Premium belongs to the account, so signing in comes first.
 */
export default function Paywall() {
  const { spread: spreadId } = useLocalSearchParams<{ spread?: string }>();
  const { lang, t } = useSettings();
  const { status, entitlements, refreshMe } = useAuth();
  const { content, spread: findSpread } = useContent();
  const target = spreadId ? findSpread(spreadId) : undefined;
  const store = t(STORE);

  const [phase, setPhase] = useState<Phase>({ step: 'loading' });
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState<'buy' | 'restore' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restoreNone, setRestoreNone] = useState(false);

  const signedIn = status === 'signedIn';
  // Already open for this account (e.g. premium from the website): nothing to sell.
  const alreadyOpen = target ? spreadAccess(target, entitlements).open : Boolean(entitlements?.subscription);

  const applyPlans = useCallback((plans: Plan[]) => {
    setPhase({ step: 'plans', plans });
    setSelected((current) => current ?? plans[0]?.id ?? null);
  }, []);

  const loadPlans = () => {
    setPhase({ step: 'loading' });
    purchases.plans().then(applyPlans, () => setPhase({ step: 'error' }));
  };

  useEffect(() => {
    if (!PURCHASES_ENABLED || !signedIn || alreadyOpen) return;
    let alive = true;
    purchases.plans().then(
      (plans) => alive && applyPlans(plans),
      () => alive && setPhase({ step: 'error' }),
    );
    return () => {
      alive = false;
    };
  }, [signedIn, alreadyOpen, applyPlans]);

  const premiumNames = useMemo(
    () =>
      content.spreads
        .filter((s) => s.access === 'premium')
        .slice(0, 3)
        .map((s) => s.name)
        .join(', '),
    [content.spreads],
  );

  const activate = async () => {
    setPhase({ step: 'activating' });
    const result = await waitForPremium(refreshMe);
    if (result === 'premium') {
      haptics.success();
      setPhase({ step: 'active' });
    } else setPhase({ step: 'timeout' });
  };

  const buy = async () => {
    if (!selected) return;
    setError(null);
    setRestoreNone(false);
    setBusy('buy');
    try {
      if ((await purchases.buy(selected)) === 'purchased') await activate();
    } catch {
      setError(t('paywall.purchaseError'));
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    setError(null);
    setRestoreNone(false);
    setBusy('restore');
    try {
      if (await purchases.restore()) await activate();
      else setRestoreNone(true);
    } catch {
      setError(t('paywall.purchaseError'));
    } finally {
      setBusy(null);
    }
  };

  const open = (url: string) => WebBrowser.openBrowserAsync(url).catch(() => Linking.openURL(url));
  const done = () => {
    if (target) router.replace({ pathname: '/draw/[spread]', params: { spread: target.id } });
    else router.back();
  };

  const plans = phase.step === 'plans' ? phase.plans : [];
  const chosen = plans.find((p) => p.id === selected) ?? null;

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false }} />
      {/* A modal with its own top bar: always a visible way out, no purchase needed to leave. */}
      <View style={styles.topBar}>
        <AppText variant="eyebrow" accessibilityRole="header">
          {t('paywall.title')}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          hitSlop={8}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}
        >
          <Ionicons name="close" size={26} color={colors.accent} />
        </Pressable>
      </View>

      <View style={styles.head}>
        <AppText variant="display">{t('paywall.headline')}</AppText>
        <AppText muted>{t('paywall.intro')}</AppText>
      </View>

      <Panel>
        <Benefit text={t('paywall.benefitSpreads', { names: premiumNames })} />
        <Benefit text={t('paywall.benefitWebsite')} />
        <Benefit text={t('paywall.benefitCancel', { store })} />
      </Panel>

      {target?.subscriptionOnly ? <Notice text={t('paywall.needsSubscription', { name: target.name })} /> : null}

      {!PURCHASES_ENABLED ? (
        <Notice text={t('spreads.lockedText')} />
      ) : !signedIn ? (
        <Panel tone="accent">
          <AppText variant="bodyStrong">{t('paywall.signInTitle')}</AppText>
          <AppText variant="small">{t('paywall.signInText')}</AppText>
          <Button label={t('settings.signInPrompt')} onPress={() => router.push('/account')} />
        </Panel>
      ) : phase.step === 'active' || alreadyOpen ? (
        <>
          <Notice tone="success" text={t('paywall.active')} />
          <Button label={target ? t('paywall.openSpread', { name: target.name }) : t('common.continue')} onPress={done} />
        </>
      ) : phase.step === 'activating' ? (
        <Button label={t('paywall.activating')} busy onPress={() => undefined} />
      ) : phase.step === 'timeout' ? (
        <>
          <Notice text={t('paywall.timeout')} />
          <Button label={t('paywall.checkAgain')} onPress={activate} />
        </>
      ) : phase.step === 'loading' ? (
        <AppText muted>{t('common.loading')}</AppText>
      ) : phase.step === 'error' ? (
        <>
          <Notice tone="error" text={t('paywall.loadError')} />
          <Button kind="secondary" label={t('common.retry')} onPress={loadPlans} />
        </>
      ) : plans.length === 0 ? (
        <Notice text={t('paywall.unavailable')} />
      ) : (
        <>
          <AppText variant="eyebrow" accessibilityRole="header">
            {t('paywall.choosePlan')}
          </AppText>
          <View accessibilityRole="radiogroup" style={styles.plans}>
            {plans.map((plan) => (
              <PlanOption key={plan.id} plan={plan} selected={plan.id === selected} onPress={() => setSelected(plan.id)} />
            ))}
          </View>
          <Button
            label={chosen?.intro?.free ? t('paywall.startTrial') : t('paywall.subscribe')}
            busy={busy === 'buy'}
            disabled={!chosen || busy !== null}
            onPress={buy}
          />
          <AppText variant="caption">{t('paywall.terms', { store })}</AppText>
        </>
      )}

      {error && <Notice tone="error" text={error} />}
      {restoreNone && <Notice text={t('paywall.restoreNone', { store })} />}

      {PURCHASES_ENABLED && signedIn && phase.step !== 'active' && !alreadyOpen && (
        <Button kind="ghost" label={t('paywall.restore')} busy={busy === 'restore'} disabled={busy !== null} onPress={restore} />
      )}

      <View style={styles.links}>
        <Pressable accessibilityRole="link" onPress={() => open(legalUrl(lang, 'terms'))} hitSlop={8} style={styles.link}>
          <AppText variant="small" style={styles.linkText}>
            {t('settings.terms')}
          </AppText>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => open(legalUrl(lang, 'privacy'))} hitSlop={8} style={styles.link}>
          <AppText variant="small" style={styles.linkText}>
            {t('settings.privacy')}
          </AppText>
        </Pressable>
      </View>
      <AppText variant="caption" center>
        {t('disclaimer.text')}
      </AppText>
    </Screen>
  );
}

function Benefit({ text }: { text: string }) {
  return (
    <View style={styles.benefit}>
      <Ionicons name="sparkles-outline" size={18} color={colors.accent} accessibilityElementsHidden importantForAccessibility="no" />
      <AppText style={styles.benefitText}>{text}</AppText>
    </View>
  );
}

const PERIOD_NAME: Record<PlanPeriod, StringKey> = {
  week: 'paywall.periodWeek',
  month: 'paywall.periodMonth',
  quarter: 'paywall.periodQuarter',
  halfYear: 'paywall.periodHalfYear',
  year: 'paywall.periodYear',
  other: 'paywall.periodOther',
};
const PRICE_PER: Record<PlanPeriod, StringKey> = {
  week: 'paywall.perWeek',
  month: 'paywall.perMonth',
  quarter: 'paywall.perQuarter',
  halfYear: 'paywall.perHalfYear',
  year: 'paywall.perYear',
  other: 'paywall.perOther',
};
const LENGTH: Record<PlanPeriod, StringKey> = {
  week: 'paywall.lengthWeek',
  month: 'paywall.lengthMonth',
  quarter: 'paywall.lengthQuarter',
  halfYear: 'paywall.lengthHalfYear',
  year: 'paywall.lengthYear',
  other: 'paywall.lengthOther',
};

function PlanOption({ plan, selected, onPress }: { plan: Plan; selected: boolean; onPress: () => void }) {
  const { t } = useSettings();
  const price = t(PRICE_PER[plan.period], { price: plan.price });
  const length = plan.intro ? `${plan.intro.count > 1 ? `${plan.intro.count} × ` : ''}${t(LENGTH[plan.intro.period])}` : '';
  const intro = plan.intro
    ? plan.intro.free
      ? t('paywall.introFree', { length, price })
      : t('paywall.introPaid', { intro: plan.intro.price, length, price })
    : null;
  const label = [t(PERIOD_NAME[plan.period]), intro ?? price, plan.pricePerMonth ? t('paywall.equalsMonthly', { price: plan.pricePerMonth }) : null]
    .filter(Boolean)
    .join(', ');
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.plan, selected && styles.planSelected, pressed && styles.pressed]}
    >
      <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? colors.accent : colors.inkMuted} />
      <View style={styles.planBody}>
        <AppText variant="bodyStrong">{t(PERIOD_NAME[plan.period])}</AppText>
        <AppText>{intro ?? price}</AppText>
        {plan.pricePerMonth ? (
          <AppText variant="small" muted>
            {t('paywall.equalsMonthly', { price: plan.pricePerMonth })}
          </AppText>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.sm },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: HIT },
  close: { minWidth: HIT, minHeight: HIT, alignItems: 'center', justifyContent: 'center', marginRight: -space.sm },
  benefit: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  benefitText: { flex: 1 },
  plans: { gap: space.md },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: HIT,
    padding: space.lg,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    width: '100%',
    maxWidth: MAX_WIDTH,
  },
  planSelected: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  planBody: { flex: 1, gap: 2 },
  pressed: { opacity: 0.85 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: space.xl },
  link: { minHeight: HIT, justifyContent: 'center' },
  linkText: { color: colors.link, textDecorationLine: 'underline' },
});
