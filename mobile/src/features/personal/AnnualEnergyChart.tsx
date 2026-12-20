import { useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient as SvgGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import type { StringKey } from '@/i18n/types';
import { annualEnergy, areaPath, chartPoints, smoothPath, type EnergyBand } from '@/lib/chartLogic';
import { haptics } from '@/lib/haptics';
import { useSettings } from '@/state/settings';
import { Badge } from '@/ui/Badge';
import { Icon } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { fonts, radius, space } from '@/ui/theme';

import { withAlpha } from './charts';

const w = (key: string) => `forYou.web.annualReading.energyChart.${key}` as StringKey;

/** Gold of each energy band: one ramp, stronger = more energy (the website's sequential ramp, in the app's gold). */
const BAND_ALPHA: Record<EnergyBand, number> = {
  high: 1,
  balanced: 0.68,
  reflective: 0.42,
  deep: 0.2,
};

const PAD = { top: 14, right: 12, bottom: 26, left: 30 };

/**
 * The annual reading's energy chart (website AnnualEnergyChart): each month's card as an energy
 * score (the website's cardEnergyScore), a gold curve with the average dashed, the current month
 * marked, then the power months and rest periods as text. The picture is hidden from screen
 * readers; the container reads every month's score. Tapping a month opens its card message
 * (`onSelect`, the month cards below stay the accessible way to do that).
 */
export function AnnualEnergyChart({
  cards,
  year,
  selected,
  onSelect,
}: {
  cards: readonly { month: number; cardId: number; reversed: boolean }[];
  year: number;
  selected: number | null;
  onSelect?: (month: number) => void;
}) {
  const { lang, t } = useSettings();
  const { colors } = useTheme();
  const { tablet } = useLayout();
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const now = new Date();
  const data = annualEnergy(cards, lang, now.getFullYear() === year ? now.getMonth() + 1 : null);
  if (!data.months.length) return null;

  const height = tablet ? 230 : 190;
  const points = chartPoints(
    data.months.map((m) => m.energy),
    width,
    height,
    PAD,
  );
  const innerH = height - PAD.top - PAD.bottom;
  const yOf = (v: number) => PAD.top + innerH * (1 - v / 100);
  const step = points.length > 1 ? points[1].x - points[0].x : width;
  const activeIdx = data.months.findIndex((m) => m.month === selected);
  const currentIdx = data.months.findIndex((m) => m.current);
  const summary = `${t(w('title'))}: ${data.months.map((m) => `${m.name} ${m.energy}%`).join(', ')}. ${t('forYou.web.weeklyEnergy.average')} ${data.average}%`;

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <View style={styles.title}>
          <Icon name="stats-chart-outline" size={15} />
          <AppText variant="eyebrow" accessibilityRole="header">
            {t(w('title'))}
          </AppText>
        </View>
        <Badge label={`Ø ${data.average}%`} tone="neutral" />
      </View>

      <View style={styles.plot} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={summary}>
        {width > 0 ? (
          // A picture of the scores read out by the container (on the web, Svg would pass these props to the DOM).
          <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <Svg width={width} height={height}>
              <Defs>
                <SvgGradient id="annualFill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={colors.accent} stopOpacity={0.32} />
                  <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
                </SvgGradient>
                <SvgGradient id="annualLine" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={colors.foil[0]} />
                  <Stop offset="0.5" stopColor={colors.foil[1]} />
                  <Stop offset="1" stopColor={colors.foil[3]} />
                </SvgGradient>
              </Defs>
              {[0, 50, 100].map((v) => (
                <Line key={v} x1={PAD.left} x2={width - PAD.right} y1={yOf(v)} y2={yOf(v)} stroke={colors.line} strokeWidth={1} />
              ))}
              {[0, 50, 100].map((v) => (
                <SvgText key={`l${v}`} x={PAD.left - 6} y={yOf(v) + 3.5} textAnchor="end" fontSize={10} fontFamily={fonts.body} fill={colors.inkMuted}>
                  {String(v)}
                </SvgText>
              ))}
              {currentIdx >= 0 ? <Rect x={points[currentIdx].x - 11} y={PAD.top} width={22} height={innerH} rx={11} fill={colors.accent} fillOpacity={0.12} /> : null}
              {activeIdx >= 0 && activeIdx !== currentIdx ? (
                <Line x1={points[activeIdx].x} x2={points[activeIdx].x} y1={PAD.top} y2={height - PAD.bottom} stroke={colors.inkMuted} strokeOpacity={0.5} strokeWidth={1} />
              ) : null}
              <Line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={yOf(data.average)}
                y2={yOf(data.average)}
                stroke={colors.inkMuted}
                strokeOpacity={0.6}
                strokeDasharray="3 4"
                strokeWidth={1}
              />
              <Path d={areaPath(points, height - PAD.bottom)} fill="url(#annualFill)" />
              <Path d={smoothPath(points)} stroke="url(#annualLine)" strokeWidth={2.5} fill="none" strokeLinecap="round" />
              {points.map((p, i) => {
                const m = data.months[i];
                const big = m.current || i === activeIdx;
                return (
                  <Circle
                    key={m.month}
                    cx={p.x}
                    cy={p.y}
                    r={big ? 6 : 4.5}
                    fill={withAlpha(colors.accent, BAND_ALPHA[m.band])}
                    stroke={i === activeIdx ? colors.ink : colors.surfaceRaised}
                    strokeWidth={2}
                  />
                );
              })}
              {points.map((p, i) => {
                const m = data.months[i];
                return (
                  <SvgText
                    key={`m${m.month}`}
                    x={p.x}
                    y={height - 8}
                    textAnchor="middle"
                    fontSize={tablet ? 11 : 9.5}
                    fontFamily={m.current || i === activeIdx ? fonts.bodySemiBold : fonts.body}
                    fill={m.current ? colors.accent : i === activeIdx ? colors.ink : colors.inkMuted}
                  >
                    {m.name}
                  </SvgText>
                );
              })}
            </Svg>
            {onSelect ? (
              <View style={[styles.hits, { left: points[0].x - step / 2 }]}>
                {data.months.map((m) => (
                  <Pressable
                    key={m.month}
                    accessible={false}
                    onPress={() => {
                      haptics.select();
                      onSelect(m.month);
                    }}
                    style={{ width: step, height }}
                  />
                ))}
              </View>
            ) : null}
          </View>
        ) : (
          <View style={{ height }} />
        )}
      </View>

      {activeIdx >= 0 ? (
        <AppText variant="small" muted center accessibilityLiveRegion="polite">
          {data.months[activeIdx].name} · {t(w('energy'))} {data.months[activeIdx].energy}%
        </AppText>
      ) : null}

      <View style={[styles.bands, tablet && styles.bandsTablet]}>
        {data.high.length ? (
          <View style={[styles.band, styles.bandHigh, tablet && styles.bandHalf]}>
            <View style={styles.title}>
              <Icon name="sparkles" size={14} />
              <AppText variant="smallStrong" accent>
                {t(w('highEnergy'))}
              </AppText>
            </View>
            <AppText variant="small" muted>
              {data.high.join(', ')}
            </AppText>
          </View>
        ) : null}
        {data.low.length ? (
          <View style={[styles.band, tablet && styles.bandHalf]}>
            <View style={styles.title}>
              <Icon name="moon" size={14} />
              <AppText variant="smallStrong">{t(w('lowEnergy'))}</AppText>
            </View>
            <AppText variant="small" muted>
              {data.low.join(', ')}
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.legend} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {(['high', 'balanced', 'reflective'] as const).map((b) => (
          <View key={b} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: withAlpha(colors.accent, BAND_ALPHA[b]) }]} />
            <AppText variant="caption">{t(w(b))}</AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.md },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs + 2,
    flexShrink: 1,
  },
  plot: {
    borderRadius: radius.control,
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.line,
    paddingVertical: space.xs,
    overflow: 'hidden',
  },
  hits: { position: 'absolute', top: 0, flexDirection: 'row' },
  bands: { gap: space.sm },
  bandsTablet: { flexDirection: 'row' },
  band: {
    gap: 2,
    padding: space.md,
    borderRadius: radius.control,
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.line,
  },
  bandHigh: { backgroundColor: c.accentSoft, borderColor: c.lineStrong },
  bandHalf: { flex: 1 },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: c.lineStrong,
  },
}));
