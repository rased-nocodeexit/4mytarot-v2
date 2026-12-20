import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';

import { useSettings } from '@/state/settings';
import { Icon, type IconName } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles, useTheme } from '@/ui/ThemeProvider';
import { radius, space } from '@/ui/theme';

const clamp = (n: number) => Math.max(0, Math.min(100, n));

/** Smooth path through points (Catmull-Rom → cubic Bézier). */
function smooth(points: { x: number; y: number }[]): string {
  if (!points.length) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

/**
 * The week's energy curve (weekly energy `dailyScores`): a gold area line with a dot per day,
 * the strongest day highlighted; the days and their scores are text below (screen readers get
 * one label per day).
 */
export function EnergyCurve({ scores, a11y }: { scores: { day: string; score: number; label: string }[]; a11y: (s: { day: string; score: number; label: string }) => string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const height = 120;
  const pad = 12;
  const n = scores.length;
  const best = scores.reduce((b, s, i) => (s.score > (scores[b]?.score ?? -1) ? i : b), 0);
  const points = scores.map((s, i) => ({
    x: n <= 1 ? width / 2 : pad + (i * (width - pad * 2)) / (n - 1),
    y: pad + (1 - clamp(s.score) / 100) * (height - pad * 2),
  }));
  const line = smooth(points);
  const area = points.length ? `${line} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z` : '';
  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={styles.curve}>
      {width > 0 ? (
        // A picture of the scores, which are listed as text below (on the web, Svg would pass these props to the DOM).
        <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Svg width={width} height={height}>
            <Defs>
              <SvgGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.accent} stopOpacity={0.35} />
                <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
              </SvgGradient>
              <SvgGradient id="energyLine" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={colors.foil[0]} />
                <Stop offset="0.5" stopColor={colors.foil[1]} />
                <Stop offset="1" stopColor={colors.foil[3]} />
              </SvgGradient>
            </Defs>
            <Path d={area} fill="url(#energyFill)" />
            <Path d={line} stroke="url(#energyLine)" strokeWidth={3} fill="none" strokeLinecap="round" />
            {points.map((p, i) => (
              <Circle key={i} cx={p.x} cy={p.y} r={i === best ? 6 : 4} fill={i === best ? colors.accent : colors.surfaceRaised} stroke={colors.accent} strokeWidth={2} />
            ))}
          </Svg>
        </View>
      ) : (
        <View style={{ height }} />
      )}
      <View style={styles.days}>
        {scores.map((s, i) => (
          <View key={i} style={styles.day} accessible accessibilityLabel={a11y(s)}>
            <AppText variant="caption" center style={i === best && styles.best} maxFontSizeMultiplier={1.4}>
              {s.day}
            </AppText>
            <AppText variant="smallStrong" center style={styles.num} maxFontSizeMultiplier={1.4}>
              {s.score}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const SYMBOL_ICON: Record<string, IconName> = { star: 'star', sun: 'sunny', sparkle: 'sparkles', moon: 'moon' };

/**
 * The month's energy calendar (monthly outlook `dailyEnergies`): a Monday-first month grid,
 * each day tinted by its score (calm → powerful), special days marked with their symbol.
 */
export function EnergyCalendar({
  days,
  monthStart,
  calmLabel,
  powerfulLabel,
  a11y,
}: {
  days: { date: string; score: number; symbol: string | null; label: string }[];
  monthStart: string;
  calmLabel: string;
  powerfulLabel: string;
  a11y: (d: { date: string; score: number; label: string }) => string;
}) {
  const { lang } = useSettings();
  const { colors } = useTheme();
  const styles = useStyles();
  const [y, m] = monthStart.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const byDay = new Map(days.map((d) => [Number(d.date.slice(8, 10)), d]));
  const weekday = new Intl.DateTimeFormat(lang, { weekday: 'narrow', timeZone: 'UTC' });
  const heads = Array.from({ length: 7 }, (_, i) => weekday.format(new Date(Date.UTC(2024, 0, 1 + i))));
  const today = new Date();
  const isThisMonth = today.getFullYear() === y && today.getMonth() === m - 1;
  const cells: (number | null)[] = [...Array.from({ length: offset }, () => null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const dateFmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return (
    <View style={styles.calendar}>
      <View style={styles.week}>
        {heads.map((h, i) => (
          <AppText key={i} variant="caption" center style={styles.cell} importantForAccessibility="no">
            {h}
          </AppText>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, row) => (
        <View key={row} style={styles.week}>
          {cells.slice(row * 7, row * 7 + 7).map((day, i) => {
            if (!day) return <View key={i} style={styles.cell} />;
            const entry = byDay.get(day);
            const score = entry ? clamp(entry.score) : null;
            const strength = score === null ? 0 : 0.08 + (score / 100) * 0.72;
            const symbol = entry?.symbol ? SYMBOL_ICON[entry.symbol] : undefined;
            const isToday = isThisMonth && today.getDate() === day;
            return (
              <View
                key={i}
                style={[styles.cell, styles.dayCell, { backgroundColor: score === null ? colors.surfaceSunken : withAlpha(colors.accent, strength) }, isToday && styles.today]}
                accessible
                accessibilityLabel={entry ? a11y({ date: dateFmt.format(new Date(Date.UTC(y, m - 1, day))), score: entry.score, label: entry.label }) : String(day)}
              >
                <AppText variant="caption" style={[styles.dayNum, score !== null && score >= 70 && { color: colors.accentInk }]} maxFontSizeMultiplier={1.3}>
                  {day}
                </AppText>
                {symbol ? <Icon name={symbol} size={10} color={score !== null && score >= 70 ? colors.accentInk : colors.accent} /> : null}
              </View>
            );
          })}
        </View>
      ))}
      <View style={styles.legend} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <AppText variant="caption">{calmLabel}</AppText>
        <View style={styles.legendBar}>
          {[0.1, 0.3, 0.5, 0.65, 0.8].map((a) => (
            <View key={a} style={[styles.legendStep, { backgroundColor: withAlpha(colors.accent, a) }]} />
          ))}
        </View>
        <AppText variant="caption">{powerfulLabel}</AppText>
      </View>
    </View>
  );
}

/** "#eac871" + alpha → rgba() (palette accents are hex). */
export function withAlpha(hex: string, alpha: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.round(alpha * 100) / 100})`;
}

const useStyles = makeStyles((c) => ({
  curve: { gap: space.sm },
  days: { flexDirection: 'row' },
  day: { flex: 1, alignItems: 'center', gap: 2 },
  best: { color: c.accent },
  num: { fontVariant: ['tabular-nums'] },
  calendar: { gap: 4 },
  week: { flexDirection: 'row', gap: 4 },
  cell: { flex: 1 },
  dayCell: { aspectRatio: 1, borderRadius: radius.xs, alignItems: 'center', justifyContent: 'center', gap: 1 },
  today: { borderWidth: 2, borderColor: c.ink },
  dayNum: { color: c.ink, fontVariant: ['tabular-nums'] },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm, justifyContent: 'center' },
  legendBar: { flexDirection: 'row', gap: 2 },
  legendStep: { width: 18, height: 8, borderRadius: 2 },
}));
