import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { api } from '@/api';
import type { InsightsResponse } from '@/api/astroTypes';
import { TOPIC_IDS, type TopicId } from '@/api/types';
import { BarList } from '@/features/BarList';
import { localDay } from '@/lib/daily';
import { computeInsights, shiftMonth, SUITS, toInsightReadings, type Insights } from '@/lib/insights';
import { useRemote } from '@/lib/remote';
import { useAuth } from '@/state/auth';
import { useContent } from '@/state/content';
import { useJournal } from '@/state/journal';
import { useSettings } from '@/state/settings';
import { Button, IconButton } from '@/ui/Button';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { EmptyState, Skeleton } from '@/ui/states';
import { CardImage } from '@/ui/TarotCard';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

const percent = (share: number) => Math.round(share * 100);

/**
 * Personal insights for one month (deep link fourmytarot://insights). Signed in: the account's
 * numbers (GET /api/app/v1/insights, website and app readings); offline or signed out: the same
 * numbers computed from the readings and daily cards on this device (src/lib/insights.ts).
 */
export default function InsightsScreen() {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { status, user } = useAuth();
  const { card, spread } = useContent();
  const journal = useJournal();
  const { tablet } = useLayout();
  const today = localDay();
  const [month, setMonth] = useState(today.slice(0, 7));
  const signedIn = status === 'signedIn' && !!user;

  const remote = useRemote<InsightsResponse>(signedIn ? `insights.${user!.id}.${month}.${lang}` : null, () => api.insights(month, lang), 10 * 60_000);
  const local = useMemo(
    () => computeInsights(toInsightReadings(journal.readings), journal.dailyCards, { month, today }),
    [journal.readings, journal.dailyCards, month, today],
  );
  const fromServer = signedIn && remote.data && remote.data.month === month ? remote.data : null;
  const data: Insights = fromServer ?? local;
  const source: 'account' | 'device' | 'offline' = fromServer ? 'account' : signedIn && remote.status !== 'loading' ? 'offline' : 'device';
  const loading = signedIn && remote.status === 'loading' && !fromServer;

  const monthTitle = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1));
  const topicLabel = (topic: string) => ((TOPIC_IDS as readonly string[]).includes(topic) ? t(`topics.${topic as TopicId}`) : topic);
  const months = data.months;
  const oldest = months[months.length - 1] ?? month;
  const top = data.topCards[0];
  const topInfo = top ? card(top.cardId) : undefined;

  return (
    <Screen underHeader wide onRefresh={signedIn ? remote.reload : undefined} refreshing={false}>
      <AppText muted>{t('insights.intro')}</AppText>

      <View style={styles.nav}>
        <IconButton icon="chevron-back" tone="soft" label={t('insights.prevMonth')} disabled={month <= oldest} onPress={() => setMonth(shiftMonth(month, -1))} />
        <AppText variant="heading" center style={styles.flex} accessibilityRole="header">
          {monthTitle}
        </AppText>
        <IconButton icon="chevron-forward" tone="soft" label={t('insights.nextMonth')} disabled={month >= today.slice(0, 7)} onPress={() => setMonth(shiftMonth(month, 1))} />
      </View>

      <View style={styles.source}>
        <Icon name={source === 'account' ? 'cloud-done-outline' : source === 'offline' ? 'cloud-offline-outline' : 'phone-portrait-outline'} size={15} />
        <AppText variant="caption" style={styles.flex}>
          {source === 'account' ? t('insights.accountNote') : source === 'offline' ? t('insights.offline') : t('insights.localNote')}
        </AppText>
      </View>

      <View style={styles.stats}>
        {(
          [
            ['albums-outline', t('insights.readings'), data.readings],
            ['sunny-outline', t('insights.dailyCards'), data.dailyCards],
            ['layers-outline', t('insights.totalCards'), data.totalCards],
            ['calendar-outline', t('insights.activeDays'), data.activeDays],
          ] as const
        ).map(([icon, label, value], i) => (
          <Appear key={label} index={i} style={styles.statWrap}>
            <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
              <Icon name={icon} size={16} />
              {loading ? <Skeleton width={40} height={30} /> : <AppText variant="number">{value}</AppText>}
              <AppText variant="caption" numberOfLines={2}>
                {label}
              </AppText>
            </View>
          </Appear>
        ))}
      </View>

      <Appear index={4}>
        <Panel tone="feature">
          <View style={styles.streak}>
            <StreakRing current={data.streak.current} best={data.streak.best} />
            <View style={styles.flex}>
              <AppText variant="eyebrow">{t('insights.streak')}</AppText>
              <AppText variant="title">{data.streak.current === 1 ? t('insights.streakValueOne') : t('insights.streakValue', { count: data.streak.current })}</AppText>
              <AppText variant="small" muted>
                {data.streak.best === 1 ? t('insights.streakBestOne') : t('insights.streakBest', { count: data.streak.best })}
              </AppText>
            </View>
          </View>
        </Panel>
      </Appear>

      {data.totalCards === 0 ? (
        <EmptyState icon="stats-chart-outline" title={t('ui.emptyTitle')} text={t('insights.empty')} action={t('tabs.draw')} onAction={() => router.navigate('/draw')} />
      ) : (
        <View style={[styles.cols, tablet && styles.colsTablet]}>
          <Panel style={tablet ? styles.col : undefined}>
            <SectionHeader title={t('insights.topCards')} />
            {topInfo ? (
              <View style={styles.topCard}>
                <CardImage cardKey={topInfo.key} width={64} label={topInfo.name} />
                <View style={styles.flex}>
                  <AppText variant="subheading">{topInfo.name}</AppText>
                  <AppText variant="small" muted>
                    {t('insights.cardCount', { count: top!.count })}
                  </AppText>
                  <Button kind="ghost" small compact icon="book-outline" label={t('tools.openLexicon')} onPress={() => router.push(`/card/${top!.cardId}` as Href)} />
                </View>
              </View>
            ) : null}
            <BarList bars={data.topCards.map((c) => ({ key: String(c.cardId), label: card(c.cardId)?.name ?? String(c.cardId), value: c.count, display: t('insights.cardCount', { count: c.count }) }))} />
          </Panel>

          <Panel style={tablet ? styles.col : undefined}>
            <SectionHeader title={t('insights.suits')} />
            <BarList bars={SUITS.map((s) => ({ key: s, label: t(`lexicon.suits.${s}`), value: data.suits[s] }))} />
            <View style={styles.rule} />
            <SectionHeader title={t('insights.shares')} />
            <View style={styles.donuts}>
              <Donut value={percent(data.majorShare)} label={t('insights.majorShare')} />
              <Donut value={percent(data.reversedShare)} label={t('insights.reversedShare')} />
            </View>
          </Panel>

          {data.topics.length > 0 && (
            <Panel style={tablet ? styles.col : undefined}>
              <SectionHeader title={t('insights.topics')} />
              <BarList bars={data.topics.map((x) => ({ key: x.topic, label: topicLabel(x.topic), value: x.count }))} />
            </Panel>
          )}
          {data.layouts.length > 0 && (
            <Panel style={tablet ? styles.col : undefined}>
              <SectionHeader title={t('insights.layouts')} />
              <BarList bars={data.layouts.map((x) => ({ key: x.layout, label: spread(x.layout)?.name ?? x.layout, value: x.count }))} />
            </Panel>
          )}
        </View>
      )}
      <AppText variant="caption" center>
        {t('insights.allTime', { readings: data.allTime.readings, cards: data.allTime.totalCards })}
      </AppText>
    </Screen>
  );
}

/** The streak as a ring: the current run against the best one. */
function StreakRing({ current, best }: { current: number; best: number }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const size = 72;
  const stroke = 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const share = best > 0 ? Math.min(1, current / best) : 0;
  return (
    <View style={{ width: size, height: size }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceSunken} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.accent}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c * share} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.center}>
        <Icon name="flame" size={26} />
      </View>
    </View>
  );
}

/** A share in percent as a small ring with the number inside. */
function Donut({ value, label }: { value: number; label: string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const size = 84;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={styles.donut} accessible accessibilityLabel={`${label}: ${value} %`}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceSunken} strokeWidth={stroke} fill="none" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={colors.accent}
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${(c * Math.max(0, Math.min(100, value))) / 100} ${c}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.center}>
          <AppText variant="smallStrong" maxFontSizeMultiplier={1.2}>
            {value} %
          </AppText>
        </View>
      </View>
      <AppText variant="caption" center>
        {label}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  nav: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  source: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  statWrap: { flexGrow: 1, flexBasis: '45%' },
  stat: { padding: space.md + 2, borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, gap: 4 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  cols: { gap: space.lg },
  colsTablet: { flexDirection: 'row', flexWrap: 'wrap' },
  col: { flexBasis: '48%', flexGrow: 1 },
  topCard: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  rule: { height: 1, backgroundColor: c.line },
  donuts: { flexDirection: 'row', justifyContent: 'space-around', gap: space.md },
  donut: { alignItems: 'center', gap: space.xs, flex: 1 },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
}));
