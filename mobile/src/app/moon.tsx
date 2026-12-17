import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { dateTimeOf, dayLabel, timeOf } from '@/features/astro/format';
import { useMoonMonth, useTodayMoon } from '@/features/astro/hooks';
import { MoonDisc } from '@/features/astro/MoonDisc';
import { MoonGrid } from '@/features/astro/MoonGrid';
import { localDay } from '@/lib/daily';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { Panel } from '@/ui/Panel';
import { Screen } from '@/ui/Screen';
import { AppText } from '@/ui/Text';
import { colors, HIT, radius, space } from '@/ui/theme';

const MIN = 2024 * 12;
const MAX = 2035 * 12 + 11;

/**
 * Moon calendar (deep link fourmytarot://moon): one month with the main phases and their
 * journal questions, every day's phase, sign, sign changes and void-of-course Moon. Each month
 * is kept after the first visit; offline without a copy, today's Moon is computed on the device.
 */
export default function MoonScreen() {
  const { lang, t } = useSettings();
  const now = new Date();
  const [index, setIndex] = useState(now.getFullYear() * 12 + now.getMonth());
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  const moon = useMoonMonth(year, month);
  const today = useTodayMoon();
  const todayKey = localDay(now);
  const data = moon.data && moon.data.year === year && moon.data.month === month ? moon.data : null;
  const title = data ? `${data.monthName} ${year}` : new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1));

  return (
    <Screen underHeader>
      <View style={styles.nav}>
        <MonthButton icon="chevron-back" label={t('moon.prev')} disabled={index <= MIN} onPress={() => setIndex(index - 1)} />
        <AppText variant="heading" center style={styles.navTitle} accessibilityRole="header">
          {title}
        </AppText>
        <MonthButton icon="chevron-forward" label={t('moon.next')} disabled={index >= MAX} onPress={() => setIndex(index + 1)} />
      </View>

      {moon.status === 'loading' && !data && <AppText muted>{t('common.loading')}</AppText>}
      {moon.status === 'error' && (
        <>
          <Notice tone="error" text={t('moon.unavailable')} />
          {index === now.getFullYear() * 12 + now.getMonth() && (
            <Panel>
              <AppText variant="eyebrow">{t('moon.today')}</AppText>
              <View style={styles.dayRow}>
                <MoonDisc elongation={today.elongation} size={36} />
                <AppText variant="bodyStrong" style={styles.flex}>
                  {t(`phaseNames.${today.phase}`)} · {t(`signNames.${today.sign}`)} · {t('moon.illumination', { percent: today.illumination })}
                </AppText>
              </View>
              <AppText variant="caption">{t('moon.offlineToday')}</AppText>
            </Panel>
          )}
          <Button kind="secondary" label={t('common.retry')} onPress={moon.reload} />
        </>
      )}

      {data && (
        <>
          <MoonGrid days={data.days} today={todayKey} lang={lang} todayLabel={t('moon.today')} />
          {data.mainPhases.length > 0 && (
            <>
              <AppText variant="eyebrow" accessibilityRole="header">
                {t('moon.mainPhases')}
              </AppText>
              {data.mainPhases.map((p) => (
                <Panel key={p.time} tone="accent" style={styles.phase}>
                  <AppText variant="bodyStrong">{p.title}</AppText>
                  <AppText variant="small" muted>
                    {dateTimeOf(p.time, lang)}
                  </AppText>
                  <AppText variant="small" style={styles.italic}>
                    {t('moon.question')}: {p.question}
                  </AppText>
                </Panel>
              ))}
            </>
          )}

          <AppText variant="eyebrow" accessibilityRole="header">
            {t('moon.days')}
          </AppText>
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
                  accessibilityLabel={[dayLabel(d.date, lang, { weekday: 'long', day: 'numeric', month: 'long' }), isToday ? t('moon.today') : null, d.phaseName, d.signName, t('moon.illumination', { percent: d.illumination }), ...notes].filter(Boolean).join(', ')}
                  style={[styles.day, isToday && styles.today]}
                >
                  <View style={styles.dayDate}>
                    <AppText variant="caption">{dayLabel(d.date, lang, { weekday: 'short' })}</AppText>
                    <AppText variant="bodyStrong">{Number(d.date.slice(8, 10))}</AppText>
                  </View>
                  <MoonDisc elongation={d.elongation} size={30} />
                  <View style={styles.flex}>
                    <AppText variant="small" style={d.quarter ? styles.bold : undefined}>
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

          {data.retrogrades.length > 0 && (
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
          )}
          <AppText variant="caption">{t('moon.timeNote')}</AppText>
        </>
      )}
    </Screen>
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
  navTitle: { flex: 1 },
  monthButton: { width: HIT, height: HIT, borderRadius: HIT / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  disabled: { opacity: 0.35 },
  pressed: { opacity: 0.7 },
  italic: { fontStyle: 'italic' },
  bold: { fontWeight: '600' },
  flex: { flex: 1 },
  days: { gap: 2 },
  day: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, paddingHorizontal: space.sm, borderRadius: radius.control },
  today: { backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.lineStrong },
  dayDate: { width: 40, alignItems: 'center' },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  retro: { gap: 2 },
  phase: { gap: space.xs, padding: space.md },
});
