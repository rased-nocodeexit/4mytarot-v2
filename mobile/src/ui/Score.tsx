import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { fonts, radius, space } from './theme';

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** A score 0–100 as a gold ring with the number inside (compatibility, energy). */
export function ScoreRing({ value, size = 112, label, caption }: { value: number; size?: number; label: string; caption?: string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const gradientId = `foil${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const v = clamp(value);
  const stroke = Math.max(6, Math.round(size * 0.075));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  return (
    <View style={styles.ringWrap} accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: v, text: `${v} %` }}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Defs>
            <SvgGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.foil[0]} />
              <Stop offset="0.5" stopColor={colors.foil[1]} />
              <Stop offset="1" stopColor={colors.foil[3]} />
            </SvgGradient>
          </Defs>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surfaceSunken} strokeWidth={stroke} fill="none" />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={`url(#${gradientId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${(circumference * v) / 100} ${circumference}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.ringCenter}>
          <AppText style={[styles.ringNumber, { fontSize: Math.round(size * 0.3), lineHeight: Math.round(size * 0.34) }]} maxFontSizeMultiplier={1.2}>
            {v}
          </AppText>
          <AppText variant="caption" maxFontSizeMultiplier={1.2}>
            %
          </AppText>
        </View>
      </View>
      {caption ? (
        <AppText variant="smallStrong" center>
          {caption}
        </AppText>
      ) : null}
    </View>
  );
}

/** A labelled horizontal bar 0–100 (sub-scores, distributions). */
export function ScoreBar({ label, value, color, suffix = '%' }: { label: string; value: number; color?: string; suffix?: string }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const v = clamp(value);
  return (
    <View style={styles.bar} accessible accessibilityLabel={`${label}: ${v} ${suffix}`}>
      <View style={styles.barHead}>
        <AppText variant="small" style={styles.barLabel}>
          {label}
        </AppText>
        <AppText variant="smallStrong" style={styles.barValue}>
          {v}
          {suffix ? ` ${suffix}` : ''}
        </AppText>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${v}%`, backgroundColor: color ?? colors.accent }]} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  ringWrap: { alignItems: 'center', gap: space.sm },
  ringCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  ringNumber: { fontFamily: fonts.display, color: c.ink, fontVariant: ['tabular-nums'] },
  bar: { gap: space.xs + 2 },
  barHead: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  barLabel: { flex: 1 },
  barValue: { fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: radius.pill, backgroundColor: c.surfaceSunken, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.pill },
}));
