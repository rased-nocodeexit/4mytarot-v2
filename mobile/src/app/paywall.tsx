import { LinearGradient } from 'expo-linear-gradient';
import { router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { PURCHASES_ENABLED } from '@/config';
import type { StringKey } from '@/i18n/types';
import { spreadAccess } from '@/lib/access';
import { haptics } from '@/lib/haptics';
import { purchases } from '@/purchases/client';
import { waitForPremium, type Plan, type PlanPeriod } from '@/purchases/plans';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Button, IconButton } from '@/ui/Button';
import { Icon, type IconName } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SkeletonList } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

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
  const styles = useStyles();
  const { spread: spreadId } = useLocalSearchParams<{ spread?: string }>();
  const { t } = useSettings();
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

  const openLegal = (page: 'terms' | 'privacy') => router.push(`/legal/${page}` as Href);
  const done = () => {
    if (target) router.replace({ pathname: '/draw/[spread]', params: { spread: target.id } });
    else router.back();
  };

  const plans = phase.step === 'plans' ? phase.plans : [];
  const chosen = plans.find((p) => p.id === selected) ?? null;
  const benefits: [IconName, string][] = [
    ['layers-outline', t('paywall.benefitSpreads', { names: premiumNames })],
    ['sunny-outline', t('forYou.paywall.personal')],
    ['calendar-outline', t('forYou.paywall.monthly')],
    ['sparkles-outline', t('forYou.paywall.results')],
    ['globe-outline', t('paywall.benefitWebsite')],
    ['refresh-circle-outline', t('paywall.benefitCancel', { store })],
  ];

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false }} />
      {/* A modal with its own top bar: always a visible way out, no purchase needed to leave. */}
      <View style={styles.topBar}>
        <Badge label={t('forYou.paywall.badge')} tone="premium" icon="diamond" />
        <IconButton icon="close" tone="soft" label={t('common.close')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>

      <Appear>
        <Hero />
      </Appear>

      <Appear index={1}>
        <View style={styles.head}>
          <AppText variant="eyebrow" center accessibilityRole="header">
            {t('paywall.title')}
          </AppText>
          <AppText variant="display" center>
            {t('paywall.headline')}
          </AppText>
          <AppText muted center>
            {t('paywall.intro')}
          </AppText>
        </View>
      </Appear>

      <Appear index={2}>
        <Panel tone="feature">
          {benefits.map(([icon, text]) => (
            <Benefit key={icon} icon={icon} text={text} />
          ))}
        </Panel>
      </Appear>

      {target?.subscriptionOnly ? <Notice text={t('paywall.needsSubscription', { name: target.name })} /> : null}

      {!PURCHASES_ENABLED ? (
        <Notice text={t('spreads.lockedText')} />
      ) : !signedIn ? (
        <Panel tone="accent">
          <AppText variant="bodyStrong">{t('paywall.signInTitle')}</AppText>
          <AppText variant="small">{t('paywall.signInText')}</AppText>
          <Button icon="person-circle-outline" label={t('settings.signInPrompt')} onPress={() => router.push('/account')} />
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
        <SkeletonList count={2} lines={1} />
      ) : phase.step === 'error' ? (
        <>
          <Notice tone="error" text={t('paywall.loadError')} />
          <Button kind="secondary" icon="refresh" label={t('common.retry')} onPress={loadPlans} />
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
            icon="diamond-outline"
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
        <Pressable accessibilityRole="link" onPress={() => openLegal('terms')} hitSlop={8} style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}>
          <AppText variant="small" style={styles.linkText}>
            {t('settings.terms')}
          </AppText>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => openLegal('privacy')} hitSlop={8} style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}>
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

/** Three face-down cards fanned over a gold glow: the brand's ritual, no promise in pictures. */
function Hero() {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.hero} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <LinearGradient colors={[colors.accentSoft, 'transparent']} style={styles.glow} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} />
      {[-14, 0, 14].map((deg, i) => (
        <View key={deg} style={[styles.heroCard, { transform: [{ translateX: (i - 1) * 46 }, { translateY: i === 1 ? -8 : 6 }, { rotate: `${deg}deg` }], zIndex: i === 1 ? 2 : 1 }]}>
          <CardImage cardKey={null} width={86} />
        </View>
      ))}
      <View style={styles.diamond}>
        <Icon name="diamond" size={22} color={colors.accentInk} />
      </View>
    </View>
  );
}

function Benefit({ icon, text }: { icon: IconName; text: string }) {
  const styles = useStyles();
  return (
    <View style={styles.benefit}>
      <View style={styles.benefitIcon}>
        <Icon name={icon} size={17} />
      </View>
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
  const styles = useStyles();
  const { colors } = useTheme();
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
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.plan, selected && styles.planSelected, pressed && styles.pressed]}
    >
      <Icon name={selected ? 'radio-button-on' : 'radio-button-off'} size={22} color={selected ? colors.accent : colors.inkMuted} />
      <View style={styles.planBody}>
        <AppText variant="subheading">{t(PERIOD_NAME[plan.period])}</AppText>
        <AppText variant="bodyStrong">{intro ?? price}</AppText>
        {plan.pricePerMonth ? (
          <AppText variant="small" muted>
            {t('paywall.equalsMonthly', { price: plan.pricePerMonth })}
          </AppText>
        ) : null}
      </View>
      {plan.period === 'year' ? <Icon name="star" size={18} /> : null}
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  head: { gap: space.sm, alignItems: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: HIT },
  hero: { height: 190, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.sheet },
  heroCard: { position: 'absolute' },
  diamond: {
    position: 'absolute',
    bottom: 8,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: c.accent,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
    borderWidth: 3,
    borderColor: c.surface,
  },
  benefit: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  benefitIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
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
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    width: '100%',
  },
  planSelected: { borderColor: c.accent, borderWidth: 2, backgroundColor: c.accentSoft },
  planBody: { flex: 1, gap: 2 },
  pressed: { opacity: 0.85 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: space.xl },
  link: { minHeight: HIT, justifyContent: 'center' },
  linkText: { color: c.link, textDecorationLine: 'underline' },
}));
