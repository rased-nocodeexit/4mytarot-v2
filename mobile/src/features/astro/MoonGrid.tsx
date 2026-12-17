import { View } from 'react-native';

import type { MoonDay } from '@/api/astroTypes';
import type { Lang } from '@/content/types';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

import { dayLabel } from './format';
import { MoonDisc } from './MoonDisc';

/** The month at a glance: weeks Monday–Sunday, every day with its Moon; main phases marked. */
export function MoonGrid({ days, today, lang, todayLabel }: { days: MoonDay[]; today: string; lang: Lang; todayLabel: string }) {
  const styles = useStyles();
  if (!days.length) return null;
  const first = new Date(`${days[0].date}T12:00:00Z`);
  const lead = (first.getUTCDay() + 6) % 7;
  const cells: (MoonDay | null)[] = [...Array.from({ length: lead }, () => null), ...days];
  while (cells.length % 7) cells.push(null);
  // Monday 2024-01-01 … Sunday 2024-01-07 give the weekday names.
  const weekdays = Array.from({ length: 7 }, (_, i) => dayLabel(`2024-01-0${i + 1}`, lang, { weekday: 'narrow' }));
  return (
    <View style={styles.grid}>
      <View style={styles.row} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {weekdays.map((w, i) => (
          <AppText key={i} variant="caption" center style={styles.cell}>
            {w}
          </AppText>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, r) => (
        <View key={r} style={styles.row}>
          {cells.slice(r * 7, r * 7 + 7).map((d, i) =>
            d ? (
              <View
                key={d.date}
                accessible
                accessibilityLabel={`${dayLabel(d.date, lang, { day: 'numeric', month: 'long' })}${d.date === today ? `, ${todayLabel}` : ''}: ${d.phaseName}, ${d.signName}`}
                style={[styles.cell, styles.day, d.quarter && styles.quarter, d.date === today && styles.today]}
              >
                <AppText variant="caption" maxFontSizeMultiplier={1.4} style={d.date === today ? styles.todayText : styles.dayText}>
                  {Number(d.date.slice(8, 10))}
                </AppText>
                <MoonDisc elongation={d.elongation} size={18} />
              </View>
            ) : (
              <View key={`e${i}`} style={styles.cell} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  grid: { gap: 4 },
  row: { flexDirection: 'row', gap: 4 },
  cell: { flex: 1 },
  day: {
    alignItems: 'center',
    gap: 3,
    paddingVertical: space.sm,
    borderRadius: radius.sm,
    backgroundColor: c.surfaceRaised,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayText: { color: c.ink },
  today: { backgroundColor: c.accentSoft, borderColor: c.accent },
  todayText: { color: c.accent, fontWeight: '600' },
  quarter: { borderColor: c.lineStrong },
}));
