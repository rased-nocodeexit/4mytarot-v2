import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { api } from '@/api';
import type { InsightsResponse } from '@/api/astroTypes';
import { HubCard } from '@/features/personal/HubCard';
import { HUB_GROUPS, HUB_ITEMS, itemAccess, newTypes, type HubGroup } from '@/features/personal/hub';
import { useAccountSettings, usePersonalNew } from '@/features/personal/hooks';
import { Locked, usePremium } from '@/features/premium/Locked';
import { TabHeader } from '@/features/TabHeader';
import { isSign } from '@/lib/astro';
import { localDay } from '@/lib/daily';
import { computeInsights, toInsightReadings } from '@/lib/insights';
import { useRemote } from '@/lib/remote';
import { useAuth } from '@/state/auth';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { space } from '@/ui/theme';

const GROUP_TITLE: Record<HubGroup, 'forYou.today' | 'forYou.week' | 'forYou.month' | 'forYou.year' | 'forYou.journey'> = {
  today: 'forYou.today',
  week: 'forYou.week',
  month: 'forYou.month',
  year: 'forYou.year',
  journey: 'forYou.journey',
};

/**
 * For you: the personal hub. Premium members find their texts of the day, week, month and
 * year (written for their sun and moon sign, the website's member area), the synthesis, the
 * astro profile and their insights. Everyone else sees exactly what each text is, locked,
 * with one way to unlock; the astro profile and insights stay open to all.
 */
export default function ForYou() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const state = usePremium();
  const { tablet } = useLayout();
  const { flags, reload: reloadNew } = usePersonalNew();
  const settings = useAccountSettings();
  const fresh = newTypes(flags);
  const [refresh, setRefresh] = useState(0);
  const signs = settings.data?.effectiveSigns;

  const onRefresh = useCallback(() => {
    setRefresh((n) => n + 1);
    reloadNew();
    settings.reload();
  }, [reloadNew, settings]);

  const date = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const sun = isSign(signs?.sun) ? t(`signNames.${signs!.sun as 'aries'}`) : null;
  const moon = isSign(signs?.moon) ? t(`signNames.${signs!.moon as 'aries'}`) : null;

  let index = 0;
  return (
    <Screen wide onRefresh={state.premium ? onRefresh : undefined}>
      <TabHeader eyebrow={date} title={t('tabs.forYou')} lead={state.premium ? t('forYou.lead') : undefined} />
      {state.premium && sun && moon ? (
        <View style={styles.badges}>
          <Badge label={t('forYou.signsLine', { sun, moon })} icon="planet-outline" />
          {state.yearly ? <Badge label={t('forYou.web.dashboard.yearlyPlan')} tone="premium" icon="diamond" /> : null}
        </View>
      ) : null}

      {!state.premium ? (
        <Appear>
          <Locked
            title={t('forYou.freeIntroTitle')}
            text={t('forYou.leadFree')}
            features={[t('forYou.paywall.personal'), t('forYou.paywall.monthly'), t('forYou.paywall.results')]}
          />
        </Appear>
      ) : null}

      {HUB_GROUPS.map((group) => {
        const items = HUB_ITEMS.filter((i) => i.group === group);
        return (
          <View key={group} style={styles.group}>
            <SectionHeader title={t(GROUP_TITLE[group])} />
            <View style={[styles.grid, tablet && styles.gridTablet]}>
              {items.map((item) => {
                const hero = group === 'today' && item.type === 'morning-impulse';
                return (
                  <Appear key={item.type} index={index++} style={tablet && !hero ? styles.half : styles.full}>
                    <HubCard type={item.type} access={itemAccess(item, state)} isNew={fresh.has(item.type)} refresh={refresh} hero={hero} />
                  </Appear>
                );
              })}
              {group === 'journey' ? (
                <>
                  <Appear index={index++} style={tablet ? styles.half : styles.full}>
                    <AstroCard sun={sun} moon={moon} />
                  </Appear>
                  <Appear index={index++} style={tablet ? styles.half : styles.full}>
                    <InsightsCard />
                  </Appear>
                </>
              ) : null}
            </View>
          </View>
        );
      })}
    </Screen>
  );
}

function AstroCard({ sun, moon }: { sun: string | null; moon: string | null }) {
  const { t } = useSettings();
  const styles = useStyles();
  return (
    <Panel onPress={() => router.push('/astro')} accessibilityLabel={`${t('forYou.web.astroProfile.title')}. ${t('forYou.astroText')}`} style={styles.fill}>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon name="planet" size={19} />
        </View>
        <AppText variant="subheading" style={styles.flex}>
          {t('forYou.web.astroProfile.title')}
        </AppText>
        <Icon name="chevron-forward" size={18} />
      </View>
      <AppText variant="small" muted>
        {sun && moon ? t('forYou.signsLine', { sun, moon }) : t('forYou.astroText')}
      </AppText>
    </Panel>
  );
}

/** This month at a glance (the full screen is /insights): streak and cards. */
function InsightsCard() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { status, user } = useAuth();
  const journal = useJournal();
  const today = localDay();
  const month = today.slice(0, 7);
  const signedIn = status === 'signedIn' && !!user;
  const remote = useRemote<InsightsResponse>(signedIn ? `insights.${user!.id}.${month}.${lang}` : null, () => api.insights(month, lang), 10 * 60_000);
  const local = useMemo(() => computeInsights(toInsightReadings(journal.readings), journal.dailyCards, { month, today }), [journal.readings, journal.dailyCards, month, today]);
  const data = signedIn && remote.data && remote.data.month === month ? remote.data : local;
  return (
    <Panel onPress={() => router.push('/insights')} accessibilityLabel={`${t('insights.title')}. ${t('forYou.insightsText')}`} style={styles.fill}>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon name="stats-chart" size={18} />
        </View>
        <AppText variant="subheading" style={styles.flex}>
          {t('insights.title')}
        </AppText>
        <Icon name="chevron-forward" size={18} />
      </View>
      <View style={styles.stats}>
        <Mini value={data.streak.current} label={t('insights.streak')} />
        <Mini value={data.readings} label={t('insights.readings')} />
        <Mini value={data.totalCards} label={t('insights.totalCards')} />
      </View>
    </Panel>
  );
}

function Mini({ value, label }: { value: number; label: string }) {
  const styles = useStyles();
  return (
    <View style={styles.mini} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="number" accent>
        {value}
      </AppText>
      <AppText variant="caption" numberOfLines={2}>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  group: { gap: space.md },
  grid: { gap: space.md },
  gridTablet: { flexDirection: 'row', flexWrap: 'wrap' },
  full: { width: '100%' },
  half: { flexBasis: '48%', flexGrow: 1 },
  fill: { flexGrow: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 2 },
  icon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: c.accentSoft },
  flex: { flex: 1 },
  stats: { flexDirection: 'row', gap: space.sm },
  mini: { flex: 1, gap: 2, padding: space.md, borderRadius: 14, backgroundColor: c.surfaceSunken },
}));
