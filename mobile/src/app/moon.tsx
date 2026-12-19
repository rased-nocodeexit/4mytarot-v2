import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { dateTimeOf, dayLabel, timeOf } from '@/features/astro/format';
import { useMoonMonth, useTodayMoon } from '@/features/astro/hooks';
import { MoonDisc } from '@/features/astro/MoonDisc';
import { MoonGrid } from '@/features/astro/MoonGrid';
import { moonMonthPdfHtml } from '@/features/astro/pdf';
import { PdfActions } from '@/features/share/PdfActions';
import { localDay } from '@/lib/daily';
import { haptics } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Icon } from '@/ui/Icon';
import { Appear } from '@/ui/motion';
import { NavRow } from '@/ui/NavRow';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/SectionHeader';
import { ErrorState, SkeletonCard } from '@/ui/states';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { HIT, radius, space } from '@/ui/theme';

const MIN = 2024 * 12;
const MAX = 2035 * 12 + 11;

/**
 * Moon calendar (deep link fourmytarot://moon, also ?year=&month=): one month with the main
 * phases and their journal questions, every day's phase, sign, sign changes and void-of-course
 * Moon. Each month is kept after the first visit; offline without a copy, today's Moon is
 * computed on the device.
 */
export default function MoonScreen() {
  const params = useLocalSearchParams<{ year?: string; month?: string }>();
  const { lang, t } = useSettings();
  const styles = useStyles();
  const { tablet } = useLayout();
  const now = new Date();
  const asked = Number(params.year) * 12 + Number(params.month) - 1;
  const [index, setIndex] = useState(Number.isInteger(asked) && asked >= MIN && asked <= MAX ? asked : now.getFullYear() * 12 + now.getMonth());
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  const moon = useMoonMonth(year, month);
  const today = useTodayMoon();
  const todayKey = localDay(now);
  const isCurrent = index === now.getFullYear() * 12 + now.getMonth();
  const data = moon.data && moon.data.year === year && moon.data.month === month ? moon.data : null;
  const title = data ? `${data.monthName} ${year}` : new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1));
  const step = (delta: number) => {
    haptics.select();
    setIndex(index + delta);
  };

  const todayCard = (
    <Panel tone="feature" elevated>
      <View style={styles.todayRow}>
        <MoonDisc elongation={today.elongation} size={64} glow />
        <View style={styles.flex}>
          <AppText variant="eyebrow">{t('moon.today')}</AppText>
          <AppText variant="heading">{today.phaseName ?? t(`phaseNames.${today.phase}`)}</AppText>
          <AppText variant="small" muted>
            {today.signName ?? t(`signNames.${today.sign}`)} · {t('moon.illumination', { percent: today.illumination })}
          </AppText>
        </View>
      </View>
      {today.approximate ? <AppText variant="caption">{t('moon.offlineToday')}</AppText> : null}
    </Panel>
  );

  const days = data ? (
    <View style={styles.days}>
      {data.days.map((d) => {
        const isToday = d.date === todayKey;
        const notes = [
          d.ingress ? t('moon.enters', { sign: d.ingress.signName, time: timeOf(d.ingress.time, lang) }) : null,
          d.void ? t('moon.void', { start: dateTimeOf(d.void.start, lang), end: dateTimeOf(d.void.end, lang) }) : null,
        ].filter(Boolean) as string[];
        return (
          <View
            key={d.date}
            accessible
            accessibilityLabel={[
              dayLabel(d.date, lang, { weekday: 'long', day: 'numeric', month: 'long' }),
              isToday ? t('moon.today') : null,
              d.phaseName,
              d.signName,
              t('moon.illumination', { percent: d.illumination }),
              ...notes,
            ]
              .filter(Boolean)
              .join(', ')}
            style={[styles.day, isToday && styles.today]}
          >
            <View style={styles.dayDate}>
              <AppText variant="caption">{dayLabel(d.date, lang, { weekday: 'short' })}</AppText>
              <AppText variant="bodyStrong" style={isToday ? styles.accent : undefined}>
                {Number(d.date.slice(8, 10))}
              </AppText>
            </View>
            <MoonDisc elongation={d.elongation} size={30} />
            <View style={styles.flex}>
              <AppText variant={d.quarter ? 'smallStrong' : 'small'}>
                {d.phaseName} · {d.signName}
              </AppText>
              <AppText variant="caption">
                {t('moon.illumination', { percent: d.illumination })}
                {notes.length ? ` · ${notes.join(' · ')}` : ''}
              </AppText>
            </View>
          </View>
        );
      })}
    </View>
  ) : null;

  return (
    <Screen underHeader wide={tablet} onRefresh={moon.reload}>
      <View style={styles.nav}>
        <MonthButton icon="chevron-back" label={t('moon.prev')} disabled={index <= MIN} onPress={() => step(-1)} />
        <AppText variant="title" center style={styles.flex} accessibilityRole="header" accessibilityLiveRegion="polite">
          {title}
        </AppText>
        <MonthButton icon="chevron-forward" label={t('moon.next')} disabled={index >= MAX} onPress={() => step(1)} />
      </View>

      {isCurrent ? todayCard : null}

      {moon.status === 'loading' && !data ? <SkeletonCard lines={6} /> : null}
      {moon.status === 'error' && !data ? <ErrorState code={moon.error} onRetry={moon.reload} compact /> : null}

      {data ? (
        <Appear>
          <Panel>
            <MoonGrid days={data.days} today={todayKey} lang={lang} todayLabel={t('moon.today')} />
          </Panel>
        </Appear>
      ) : null}

      {data && data.mainPhases.length > 0 ? (
        <>
          <SectionHeader title={t('moon.mainPhases')} />
          <View style={tablet ? styles.phaseGrid : styles.stack}>
            {data.mainPhases.map((p, i) => (
              <Appear key={p.time} index={i} style={tablet ? styles.phaseCell : undefined}>
                <Panel tone="accent">
                  <AppText variant="bodyStrong">{p.title}</AppText>
                  <AppText variant="small" muted>
                    {dateTimeOf(p.time, lang)}
                  </AppText>
                  <View style={styles.question}>
                    <Icon name="create-outline" size={16} />
                    <AppText variant="small" italic style={styles.flex}>
                      {p.question}
                    </AppText>
                  </View>
                </Panel>
              </Appear>
            ))}
          </View>
        </>
      ) : null}

      {data ? (
        <>
          <SectionHeader title={t('moon.days')} />
          <Panel dense>{days}</Panel>
        </>
      ) : null}

      {data && data.retrogrades.length > 0 ? (
        <Panel>
          <AppText variant="eyebrow" accessibilityRole="header">
            {t('moon.retrogrades')}
          </AppText>
          {data.retrogrades.map((r) => (
            <View key={`${r.planet}-${r.start.time}`} style={styles.retro}>
              <AppText variant="bodyStrong">{r.planetName}</AppText>
              <AppText variant="small" muted>
                {t('moon.retroRange', { start: dateTimeOf(r.start.time, lang), end: dateTimeOf(r.end.time, lang) })}
              </AppText>
              <AppText variant="small">{r.note}</AppText>
            </View>
          ))}
        </Panel>
      ) : null}

      <NavRow
        icon="ellipse-outline"
        title={t('cosmos.rows.moonYear')}
        text={t('cosmos.rows.moonYearText')}
        onPress={() => router.push(`/moon/year?year=${year}` as Href)}
      />
      {data ? <PdfActions title={title} html={() => moonMonthPdfHtml(data, { lang, t })} /> : null}
      {data ? <AppText variant="caption">{t('moon.timeNote')}</AppText> : null}
    </Screen>
  );
}

function MonthButton({ icon, label, disabled, onPress }: { icon: 'chevron-back' | 'chevron-forward'; label: string; disabled: boolean; onPress: () => void }) {
  const styles = useStyles();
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
      <Icon name={icon} size={22} />
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  nav: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  flex: { flex: 1, gap: 2 },
  stack: { gap: space.md },
  monthButton: {
    width: HIT,
    height: HIT,
    borderRadius: HIT / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.7 },
  accent: { color: c.accent },
  todayRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  days: { gap: 2 },
  day: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, paddingHorizontal: space.sm, borderRadius: radius.control },
  today: { backgroundColor: c.accentSoft, borderWidth: 1, borderColor: c.lineStrong },
  dayDate: { width: 40, alignItems: 'center' },
  retro: { gap: 2 },
  question: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  phaseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  phaseCell: { width: '48%', flexGrow: 1 },
}));
