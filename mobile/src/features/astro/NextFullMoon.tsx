import { View } from 'react-native';

import type { MoonYear } from '@/api/cosmosTypes';
import { dayDate, nextFullMoon, zurichToday, zurichTime, type Countdown } from '@/lib/cosmos';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Panel } from '@/ui/Panel';
import { AppText } from '@/ui/Text';
import { makeStyles } from '@/ui/ThemeProvider';
import { fonts, space } from '@/ui/theme';

import { MoonDisc } from './MoonDisc';

/** "In 7 days" / "Tomorrow" / "Today". */
export function useCountdownLabel() {
  const { t } = useSettings();
  return (c: Countdown) =>
    c.kind === 'today' ? t('cosmos.fullMoon.tonight') : c.kind === 'tomorrow' ? t('cosmos.fullMoon.tomorrow') : t('cosmos.fullMoon.inDays', { count: c.count });
}

/**
 * The countdown to the next full moon: big number of days, the date and Zurich time, the sign
 * and supermoon / eclipse badges. `compact` for the Explore hub tile.
 */
export function NextFullMoon({ data, onPress, compact }: { data: MoonYear; onPress?: () => void; compact?: boolean }) {
  const { lang, t } = useSettings();
  const styles = useStyles();
  const label = useCountdownLabel();
  const next = nextFullMoon(data.next, zurichToday());
  if (!next) return null;
  const { moon, countdown } = next;
  const date = dayDate(moon.date, lang, { weekday: 'long', day: 'numeric', month: 'long' });
  const when = t('cosmos.fullMoon.when', { date, time: zurichTime(moon.time, lang), zone: moon.zone });
  const a11y = t('cosmos.fullMoon.a11y', { when: label(countdown), date: when, sign: moon.signName });
  return (
    <Panel tone="feature" onPress={onPress} accessibilityLabel={a11y} style={compact ? styles.compact : undefined}>
      <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <MoonDisc elongation={180} size={compact ? 40 : 64} glow />
        <View style={styles.flex}>
          <AppText variant="eyebrow">{t('cosmos.fullMoon.eyebrow')}</AppText>
          {countdown.kind === 'days' ? (
            <View style={styles.countRow}>
              <AppText style={[styles.count, compact && styles.countCompact]} maxFontSizeMultiplier={1.3}>
                {countdown.count}
              </AppText>
              <AppText variant="small" muted>
                {t('cosmos.fullMoon.daysLabel')}
              </AppText>
            </View>
          ) : (
            <AppText variant={compact ? 'heading' : 'title'}>{label(countdown)}</AppText>
          )}
        </View>
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.meta}>
        <AppText variant={compact ? 'caption' : 'small'}>{when}</AppText>
        <AppText variant={compact ? 'caption' : 'small'} muted>
          {t('cosmos.fullMoon.inSign', { sign: moon.signName })}
        </AppText>
        {!compact && (moon.supermoon || moon.blueMoon || moon.lunarEclipse) ? (
          <View style={styles.badges}>
            {moon.supermoon ? <Badge label={data.copy.fullMoon.supermoon} tone="premium" icon="sparkles" /> : null}
            {moon.blueMoon ? <Badge label={data.copy.fullMoon.blueMoon} /> : null}
            {moon.lunarEclipse ? <Badge label={moon.lunarEclipse.name} tone="neutral" icon="contrast-outline" /> : null}
          </View>
        ) : null}
      </View>
    </Panel>
  );
}

const useStyles = makeStyles(() => ({
  compact: { padding: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  flex: { flex: 1, gap: 2 },
  countRow: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  count: { fontFamily: fonts.display, fontSize: 52, lineHeight: 56 },
  countCompact: { fontSize: 34, lineHeight: 38 },
  meta: { gap: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm },
}));
