import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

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
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { colors, HIT, space } from '@/ui/theme';

const percent = (share: number) => Math.round(share * 100);

/**
 * Personal insights for one month (deep link fourmytarot://insights). Signed in: the account's
 * numbers (GET /api/app/v1/insights, website and app readings); offline or signed out: the same
 * numbers computed from the readings and daily cards on this device (src/lib/insights.ts).
 */
export default function InsightsScreen() {
  const { lang, t } = useSettings();
  const { status, user } = useAuth();
  const { card, spread } = useContent();
  const journal = useJournal();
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

  return (
    <Screen underHeader>
      <AppText muted>{t('insights.intro')}</AppText>
      <View style={styles.nav}>
        <MonthButton icon="chevron-back" label={t('insights.prevMonth')} disabled={month <= oldest} onPress={() => setMonth(shiftMonth(month, -1))} />
        <AppText variant="heading" center style={styles.flex} accessibilityRole="header">
          {monthTitle}
        </AppText>
        <MonthButton icon="chevron-forward" label={t('insights.nextMonth')} disabled={month >= today.slice(0, 7)} onPress={() => setMonth(shiftMonth(month, 1))} />
      </View>

      <AppText variant="caption">
        {source === 'account' ? t('insights.accountNote') : source === 'offline' ? t('insights.offline') : t('insights.localNote')}
      </AppText>
      {loading && <AppText muted>{t('common.loading')}</AppText>}

      <View style={styles.stats}>
        <Stat label={t('insights.readings')} value={data.readings} />
        <Stat label={t('insights.dailyCards')} value={data.dailyCards} />
        <Stat label={t('insights.totalCards')} value={data.totalCards} />
        <Stat label={t('insights.activeDays')} value={data.activeDays} />
      </View>

      <Panel tone="accent">
        <AppText variant="eyebrow">{t('insights.streak')}</AppText>
        <AppText variant="title">{t('insights.streakValue', { count: data.streak.current })}</AppText>
        <AppText variant="small" muted>
          {t('insights.streakBest', { count: data.streak.best })}
        </AppText>
      </Panel>

      {data.totalCards === 0 ? (
        <Notice text={t('insights.empty')} />
      ) : (
        <>
          <Panel>
            <AppText variant="eyebrow" accessibilityRole="header">
              {t('insights.topCards')}
            </AppText>
            <BarList bars={data.topCards.map((c) => ({ key: String(c.cardId), label: card(c.cardId)?.name ?? String(c.cardId), value: c.count, display: t('insights.cardCount', { count: c.count }) }))} />
            {data.topCards[0] && (
              <Pressable accessibilityRole="link" onPress={() => router.push(`/card/${data.topCards[0].cardId}`)} style={styles.link}>
                <AppText style={styles.linkText}>{t('tools.openLexicon')}: {card(data.topCards[0].cardId)?.name}</AppText>
              </Pressable>
            )}
          </Panel>

          <Panel>
            <AppText variant="eyebrow" accessibilityRole="header">
              {t('insights.suits')}
            </AppText>
            <BarList bars={SUITS.map((s) => ({ key: s, label: t(`lexicon.suits.${s}`), value: data.suits[s] }))} />
          </Panel>

          <Panel>
            <AppText variant="eyebrow" accessibilityRole="header">
              {t('insights.shares')}
            </AppText>
            <BarList
              max={100}
              bars={[
                { key: 'major', label: t('insights.majorShare'), value: percent(data.majorShare), display: t('insights.share', { percent: percent(data.majorShare) }) },
                { key: 'reversed', label: t('insights.reversedShare'), value: percent(data.reversedShare), display: t('insights.share', { percent: percent(data.reversedShare) }) },
              ]}
            />
          </Panel>

          {data.topics.length > 0 && (
            <Panel>
              <AppText variant="eyebrow" accessibilityRole="header">
                {t('insights.topics')}
              </AppText>
              <BarList bars={data.topics.map((x) => ({ key: x.topic, label: topicLabel(x.topic), value: x.count }))} />
            </Panel>
          )}
          {data.layouts.length > 0 && (
            <Panel>
              <AppText variant="eyebrow" accessibilityRole="header">
                {t('insights.layouts')}
              </AppText>
              <BarList bars={data.layouts.map((x) => ({ key: x.layout, label: spread(x.layout)?.name ?? x.layout, value: x.count }))} />
            </Panel>
          )}
        </>
      )}
      <AppText variant="caption">{t('insights.allTime', { readings: data.allTime.readings, cards: data.allTime.totalCards })}</AppText>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="title">{value}</AppText>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

function MonthButton({ icon, label, disabled, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.monthButton, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={22} color={colors.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  nav: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1 },
  monthButton: { width: HIT, height: HIT, borderRadius: HIT / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.7 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  stat: {
    flexGrow: 1,
    flexBasis: '45%',
    padding: space.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    gap: 2,
  },
  link: { minHeight: HIT, justifyContent: 'center' },
  linkText: { color: colors.link },
});
