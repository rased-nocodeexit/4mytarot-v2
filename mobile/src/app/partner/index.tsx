import { router, Stack, type Href } from 'expo-router';
import { View } from 'react-native';

import type { PartnerArea } from '@/api/partnerTypes';
import { Programme } from '@/features/partner/Programme';
import { CommissionLine, CopyField, GatePanel, LineList, MonthlyChart, PausedNotice, StatGrid, StatTile } from '@/features/partner/ui';
import { usePartnerArea } from '@/features/partner/usePartnerArea';
import { formatDate, formatEur, mixShares } from '@/lib/partner';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { NavRow, RowGroup } from '@/ui/NavRow';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { PageTitle, SectionHeader } from '@/ui/SectionHeader';
import { EmptyState, ErrorState, SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

/**
 * The partner area (website partner portal, dashboard): earnings with the monthly chart, code and
 * personal link (copy, share), performance, conversion mix, latest commissions and the way to the
 * lists, the share kit and the profile. Members who are not partners (and signed-out visitors)
 * see the programme and the application.
 */
export default function PartnerHome() {
  const { t } = useSettings();
  const area = usePartnerArea();
  const title = t('partner.app.settingsRow');

  return (
    <Screen underHeader onRefresh={area.status === 'ready' ? area.reload : undefined} refreshing={area.refreshing}>
      <Stack.Screen options={{ title }} />
      {area.status === 'signedOut' ? (
        <Programme signedIn={false} />
      ) : area.status === 'loading' ? (
        <>
          <PageTitle title={t('partner.dashboard.title')} lead={t('partner.dashboard.subtitle')} />
          <SkeletonCard lines={4} />
          <SkeletonCard lines={2} />
        </>
      ) : area.status === 'error' || !area.data ? (
        <ErrorState code={area.error} onRetry={area.reload} />
      ) : !area.data.isPartner ? (
        <Programme signedIn />
      ) : (
        <Dashboard data={area.data} />
      )}
    </Screen>
  );
}

function Dashboard({ data }: { data: PartnerArea }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const go = (href: string) => router.push(href as Href);

  const nav = (
    <RowGroup>
      <NavRow grouped icon="people-outline" title={t('partner.nav.referrals')} text={t('partner.referrals.subtitle')} onPress={() => go('/partner/referrals')} />
      <NavRow grouped icon="cash-outline" title={t('partner.nav.commissions')} text={t('partner.commissions.subtitle')} onPress={() => go('/partner/commissions')} />
      <NavRow grouped icon="document-text-outline" title={t('partner.nav.statements')} text={t('partner.statements.subtitle')} onPress={() => go('/partner/statements')} />
      <NavRow grouped icon="megaphone-outline" title={t('partner.nav.promote')} text={t('partner.promote.subtitle')} onPress={() => go('/partner/promote')} />
      <NavRow grouped icon="person-outline" title={t('partner.nav.account')} text={t('partner.account.subtitle')} onPress={() => go('/partner/account')} />
    </RowGroup>
  );

  if (data.gate || !data.stats || !data.code || !data.link) {
    return (
      <>
        <PageTitle title={t('partner.dashboard.title')} lead={t('partner.dashboard.subtitle')} />
        <GatePanel gate={data.gate ?? 'noCode'} />
        {data.gate !== 'rejected' ? (
          <RowGroup>
            <NavRow grouped icon="person-outline" title={t('partner.nav.account')} text={t('partner.account.subtitle')} onPress={() => go('/partner/account')} />
          </RowGroup>
        ) : null}
        <Button kind="ghost" icon="document-text-outline" label={t('partner.promote.readTerms')} onPress={() => go('/legal/affiliate-terms')} />
      </>
    );
  }

  const stats = data.stats;
  const hasEarnings = data.monthly.some((m) => m.value > 0);
  const mix = mixShares(stats);
  const mixFilled = mix.filter((m) => m.value > 0);
  const recent = data.commissions.slice(0, 5);
  const n = (v: number) => v.toLocaleString(lang);

  return (
    <>
      <PageTitle title={t('partner.dashboard.title')} lead={t('partner.dashboard.subtitle')} />
      <PausedNotice paused={data.paused} />

      <Panel tone="feature">
        <SectionHeader title={t('partner.dashboard.earningsTitle')} text={t('partner.dashboard.earningsDescription')} />
        <StatGrid>
          <StatTile icon="hourglass-outline" tone="gold" label={t('partner.dashboard.pending')} value={formatEur(stats.pending, lang)} />
          <StatTile icon="wallet-outline" tone="success" label={t('partner.dashboard.paidOut')} value={formatEur(stats.paidOut, lang)} />
        </StatGrid>
        {hasEarnings ? (
          <MonthlyChart monthly={data.monthly} lang={lang} label={t('partner.dashboard.earningsSeries')} />
        ) : (
          <EmptyState icon="trending-up-outline" title={t('partner.dashboard.noData')} text={t('partner.dashboard.noDataBody')} />
        )}
      </Panel>

      <CopyField emphasis icon="pricetag-outline" label={t('partner.promote.yourCode')} value={data.code} hint={t('partner.promote.codeHint')} />
      <CopyField icon="link-outline" label={t('partner.promote.yourLink')} value={data.link} hint={t('partner.promote.linkHint')} shareText={data.promote?.posts.short ?? data.link} />

      <SectionHeader title={t('partner.group.performance')} />
      <StatGrid>
        <StatTile icon="pricetag-outline" label={t('partner.dashboard.redemptions')} value={n(stats.redemptions)} />
        <StatTile icon="people-outline" label={t('partner.dashboard.newCustomers')} value={n(stats.newCustomers)} />
        <StatTile icon="calendar-outline" label={t('partner.dashboard.nextPayout')} value={formatDate(stats.nextPayout, lang)} hint={t('partner.dashboard.nextPayoutHint')} />
      </StatGrid>

      <Panel>
        <SectionHeader title={t('partner.dashboard.mixTitle')} text={t('partner.dashboard.mixDescription')} />
        {mixFilled.length ? (
          <View style={styles.mixBar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {mixFilled.map((m, i) => (
              <View key={m.key} style={[styles.mixPart, { flex: m.share, opacity: 1 - i * 0.3 }]} />
            ))}
          </View>
        ) : null}
        {mix.map((m, i) => (
          <View key={m.key} style={styles.mixRow} accessible accessibilityLabel={`${t(`partner.dashboard.${m.key}`)}: ${n(m.value)}`}>
            <View style={[styles.mixDot, { opacity: 1 - i * 0.3 }]} />
            <AppText style={styles.flex}>{t(`partner.dashboard.${m.key}`)}</AppText>
            <AppText variant="subheading">{n(m.value)}</AppText>
          </View>
        ))}
      </Panel>

      <Panel>
        <SectionHeader
          title={t('partner.dashboard.recentTitle')}
          text={t('partner.dashboard.recentDescription')}
          action={recent.length ? t('partner.dashboard.viewAll') : undefined}
          onAction={recent.length ? () => go('/partner/commissions') : undefined}
        />
        {recent.length ? (
          <LineList>
            {recent.map((c) => (
              <CommissionLine key={c.id} c={c} lang={lang} />
            ))}
          </LineList>
        ) : (
          <EmptyState icon="cash-outline" title={t('partner.commissions.emptyTitle')} text={t('partner.commissions.emptyBody')} />
        )}
      </Panel>

      {nav}
    </>
  );
}

const useStyles = makeStyles((c) => ({
  flex: { flex: 1 },
  mixBar: { flexDirection: 'row', height: 14, borderRadius: radius.pill, overflow: 'hidden', gap: 2, backgroundColor: c.surfaceSunken },
  mixPart: { backgroundColor: c.accent },
  mixRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  mixDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.accent },
}));
