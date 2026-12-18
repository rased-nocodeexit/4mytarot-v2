import { View } from 'react-native';

import { barMax } from '@/lib/insights';
import { useT } from '@/state/settings';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

export interface Bar {
  key: string;
  label: string;
  value: number;
  /** Shown instead of the raw value (e.g. "3×", "42 %"). */
  display?: string;
}

/**
 * Horizontal bars for one measure (single series: one hue, no legend). Every row is one text
 * for screen readers ("Cups: 7"), so the numbers never depend on the bar alone.
 */
export function BarList({ bars, max }: { bars: Bar[]; max?: number }) {
  const t = useT();
  const styles = useStyles();
  const top = max ?? barMax(bars.map((b) => b.value));
  return (
    <View style={styles.list}>
      {bars.map((b) => (
        <View key={b.key} style={styles.row} accessible accessibilityLabel={t('insights.barA11y', { label: b.label, value: b.display ?? String(b.value) })}>
          <View style={styles.head}>
            <AppText variant="small" style={styles.label} numberOfLines={2}>
              {b.label}
            </AppText>
            <AppText variant="small" style={styles.value}>
              {b.display ?? b.value}
            </AppText>
          </View>
          <View style={styles.track}>
            {b.value > 0 ? <View style={[styles.fill, { width: `${Math.max(2, (b.value / top) * 100)}%` }]} /> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  list: { gap: space.md },
  row: { gap: space.xs },
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: space.sm },
  label: { flex: 1 },
  value: { fontVariant: ['tabular-nums'], color: c.ink },
  track: { height: 8, borderRadius: radius.pill, backgroundColor: c.surfaceSunken, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.pill, backgroundColor: c.accent },
}));
