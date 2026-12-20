import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';

import type { StringKey } from '@/i18n/types';
import { signAtPoint, WHEEL_CENTER as C, wheelPoint, wheelSegmentPath } from '@/lib/chartLogic';
import { haptics } from '@/lib/haptics';
import { SIGN_GLYPHS, SIGNS, signElement, type Element, type Sign } from '@/lib/astro';
import { useSettings } from '@/state/settings';
import { Button } from '@/ui/Button';
import { Icon, type IconName } from '@/ui/Icon';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout, useTheme } from '@/ui/ThemeProvider';
import { darkPalette, fonts, radius, space } from '@/ui/theme';

const w = (key: string) => `forYou.web.${key}` as StringKey;
const ELEMENTS: readonly Element[] = ['fire', 'earth', 'air', 'water'];

export type WheelMarker = 'sun' | 'moon' | 'rising';
const MARKER_ICON: Record<WheelMarker, IconName> = {
  sun: 'sunny',
  moon: 'moon',
  rising: 'arrow-up-circle',
};
const MARKER_LABEL: Record<WheelMarker, StringKey> = {
  sun: w('astroChart.sunSign'),
  moon: w('astroChart.moonSign'),
  rising: w('astroChart.risingSign'),
};

/**
 * The zodiac wheel of the astro profile (website AstroChartWheel): the twelve signs in their
 * element colours, the sun, moon and rising sign lit and marked. Tapping a sign shows its name
 * and element in the middle and offers its profile. The picture is hidden from screen readers:
 * the container reads the signs, and the legend below lists them as text (each opens the sign).
 */
export function ZodiacWheel({ sun, moon, rising }: { sun: Sign | null; moon: Sign | null; rising: Sign | null }) {
  const { t } = useSettings();
  const { colors, scheme } = useTheme();
  const { tablet } = useLayout();
  const [room, setRoom] = useState(0);
  const styles = useStyles();
  const [selected, setSelected] = useState<Sign | null>(null);
  // As large as the panel allows, up to 340 points on a phone and 420 on a tablet.
  const size = Math.floor(Math.min(tablet ? 420 : 340, room));
  const markerOf = (s: Sign): WheelMarker | null => (s === sun ? 'sun' : s === moon ? 'moon' : s === rising ? 'rising' : null);
  const markerColor: Record<WheelMarker, string> = {
    sun: colors.accent,
    moon: colors.ink,
    rising: colors.chart.fire,
  };
  // Glyphs sit on the element colours: dark on the pastel night colours, white on the deep ivory ones.
  const glyphFill = scheme === 'dark' ? darkPalette.surface : '#ffffff';
  const markers = (['sun', 'moon', 'rising'] as const).flatMap((m) => {
    const s = m === 'sun' ? sun : m === 'moon' ? moon : rising;
    return s ? [{ marker: m, sign: s }] : [];
  });
  const summary = t('astroPlus.wheel.a11y', {
    signs: markers.map((m) => `${t(MARKER_LABEL[m.marker])} ${t(`signNames.${m.sign}`)}`).join(', '),
  });

  const onPress = (e: GestureResponderEvent) => {
    const index = signAtPoint(e.nativeEvent.locationX, e.nativeEvent.locationY, size);
    if (index === null) return;
    haptics.select();
    const s = SIGNS[index];
    setSelected((prev) => (prev === s ? null : s));
  };

  return (
    <View style={styles.wrap} onLayout={(e: LayoutChangeEvent) => setRoom(e.nativeEvent.layout.width)}>
      {size > 0 ? (
        <View accessible accessibilityRole="image" accessibilityLabel={summary} style={[styles.wheel, { width: size, height: size }]}>
          {/* On the web, Svg would pass native accessibility props to the DOM: the wrapper carries them. */}
          <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <Pressable accessible={false} onPress={onPress}>
              <Svg width={size} height={size} viewBox="0 0 300 300">
                <Defs>
                  <RadialGradient id="wheelCenter" cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor={colors.foil[0]} stopOpacity={0.95} />
                    <Stop offset="1" stopColor={colors.accent} stopOpacity={0.35} />
                  </RadialGradient>
                </Defs>
                <Circle cx={C} cy={C} r={112} fill={colors.surfaceRaised} stroke={colors.lineStrong} strokeWidth={1} />
                {SIGNS.map((s, i) => {
                  const marker = markerOf(s);
                  const lit = !!marker || selected === s;
                  return (
                    <Path
                      key={s}
                      d={wheelSegmentPath(i, 100, 60, C, C)}
                      fill={colors.chart[signElement(s)]}
                      fillOpacity={lit ? 1 : 0.42}
                      stroke={selected === s ? colors.ink : colors.surfaceRaised}
                      strokeWidth={selected === s ? 2.5 : 1.5}
                    />
                  );
                })}
                {SIGNS.map((s, i) => {
                  const marker = markerOf(s);
                  const p = wheelPoint(i, 80, C, C);
                  return (
                    <SvgText
                      key={`g${s}`}
                      x={p.x}
                      y={p.y + (marker ? 5 : 4.5)}
                      textAnchor="middle"
                      fontSize={marker ? 15 : 13}
                      fill={glyphFill}
                      fillOpacity={marker || selected === s ? 1 : 0.8}
                    >
                      {SIGN_GLYPHS[s]}
                    </SvgText>
                  );
                })}
                {SIGNS.map((s, i) => {
                  const marker = markerOf(s);
                  if (!marker) return null;
                  const p = wheelPoint(i, 106, C, C);
                  return <Circle key={`m${s}`} cx={p.x} cy={p.y} r={5.5} fill={markerColor[marker]} stroke={colors.surface} strokeWidth={1.5} />;
                })}
                <Circle cx={C} cy={C} r={55} fill={colors.surfaceRaised} stroke={colors.line} strokeWidth={1} />
                {selected ? (
                  <>
                    <SvgText x={C} y={C - 2} textAnchor="middle" fontSize={15} fontFamily={fonts.display} fill={colors.ink}>
                      {t(`signNames.${selected}`)}
                    </SvgText>
                    <SvgText x={C} y={C + 16} textAnchor="middle" fontSize={10.5} fontFamily={fonts.bodyMedium} fill={colors.accent}>
                      {t(w(`element.${signElement(selected)}`))}
                    </SvgText>
                  </>
                ) : (
                  <Circle cx={C} cy={C} r={20} fill="url(#wheelCenter)" />
                )}
              </Svg>
            </Pressable>
          </View>
        </View>
      ) : null}

      <View style={styles.markers}>
        {markers.map(({ marker, sign }) => (
          <Pressable
            key={marker}
            accessibilityRole="button"
            accessibilityLabel={`${t(MARKER_LABEL[marker])}: ${t(`signNames.${sign}`)}, ${t(w(`element.${signElement(sign)}`))}`}
            accessibilityHint={t('cosmos.horoscope.signProfile', {
              sign: t(`signNames.${sign}`),
            })}
            onPress={() => {
              haptics.tap();
              router.push(`/sign/${sign}` as Href);
            }}
            style={({ pressed }) => [styles.marker, pressed && styles.pressed]}
          >
            <View style={[styles.markerDot, { backgroundColor: markerColor[marker] }]} />
            <Icon name={MARKER_ICON[marker]} size={14} />
            <AppText variant="caption">{t(MARKER_LABEL[marker])}</AppText>
            <AppText variant="smallStrong">
              {SIGN_GLYPHS[sign]} {t(`signNames.${sign}`)}
            </AppText>
          </Pressable>
        ))}
      </View>

      <View style={styles.legend} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {ELEMENTS.map((e) => (
          <View key={e} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.chart[e] }]} />
            <AppText variant="caption">{t(w(`element.${e}`))}</AppText>
          </View>
        ))}
      </View>

      {selected ? (
        <Button
          kind="ghost"
          small
          icon="planet-outline"
          trailingIcon="chevron-forward"
          label={t('cosmos.horoscope.signProfile', {
            sign: t(`signNames.${selected}`),
          })}
          onPress={() => router.push(`/sign/${selected}` as Href)}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.md, alignItems: 'center', alignSelf: 'stretch' },
  wheel: { alignSelf: 'center' },
  markers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.sm,
  },
  marker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs + 2,
    minHeight: 40,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.line,
  },
  markerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: c.surface,
  },
  pressed: { opacity: 0.7 },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
}));
