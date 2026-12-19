import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, View, type LayoutChangeEvent } from 'react-native';

import { haptics } from '@/lib/haptics';

import { AppText } from './Text';
import { makeStyles } from './ThemeProvider';
import { fonts, HIT, radius, space } from './theme';

export interface SegmentOption<V extends string> {
  value: V;
  label: string;
  accessibilityLabel?: string;
}

/**
 * Segmented control (periods, tabs inside a screen). Scrolls horizontally when the labels do
 * not fit (long translations, large text).
 */
export function Segmented<V extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly SegmentOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** Screen-reader name of the whole control. */
  label?: string;
}) {
  const styles = useStyles();
  // When the options scroll, the selected one is kept in view (a cut-off "Year" looked absent).
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const spots = useRef(new Map<string, { x: number; width: number }>());
  const viewport = useRef(0);
  const reveal = (v: string, animated: boolean) => {
    const spot = spots.current.get(v);
    if (!spot || !viewport.current) return;
    scroller.current?.scrollTo({ x: Math.max(0, spot.x + spot.width / 2 - viewport.current / 2), animated });
  };
  useEffect(() => reveal(value, true), [value]);
  // Five or more options: a little less padding, so more of them fit without scrolling.
  const many = options.length >= 5;
  // Two or three options always share the width (a long label wraps to two lines) instead of
  // scrolling: a scrolled pair hid half of "Calculer automatiquement".
  const fit = options.length <= 3;
  const segments = options.map((o) => {
    const selected = o.value === value;
    return (
      <Pressable
        key={o.value}
        accessibilityRole="tab"
        accessibilityLabel={o.accessibilityLabel ?? o.label}
        accessibilityState={{ selected }}
        onPress={() => {
          if (selected) return;
          haptics.select();
          onChange(o.value);
        }}
        onLayout={(e: LayoutChangeEvent) => {
          spots.current.set(o.value, { x: e.nativeEvent.layout.x, width: e.nativeEvent.layout.width });
          if (selected) reveal(o.value, false);
        }}
        style={({ pressed }) => [styles.segment, fit && styles.segmentFit, many && styles.segmentTight, selected && styles.selected, pressed && !selected && styles.pressed]}
      >
        <AppText style={[styles.label, selected && styles.labelSelected]} numberOfLines={fit ? 2 : 1} center>
          {o.label}
        </AppText>
      </Pressable>
    );
  });
  if (fit) {
    return (
      <View style={styles.track} accessibilityRole="tablist" accessibilityLabel={label}>
        {segments}
      </View>
    );
  }
  return (
    <ScrollView
      ref={scroller}
      onLayout={(e: LayoutChangeEvent) => {
        viewport.current = e.nativeEvent.layout.width;
        reveal(value, false);
      }}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
      accessibilityRole="tablist"
      accessibilityLabel={label}
    >
      <View style={styles.track}>{segments}</View>
    </ScrollView>
  );
}

const useStyles = makeStyles((c) => ({
  scroll: { flexGrow: 1 },
  track: {
    flexDirection: 'row',
    flexGrow: 1,
    padding: 3,
    gap: 2,
    borderRadius: radius.pill,
    backgroundColor: c.surfaceSunken,
    borderWidth: 1,
    borderColor: c.line,
  },
  segment: {
    flexGrow: 1,
    minHeight: HIT - 6,
    paddingHorizontal: space.md + 2,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTight: { paddingHorizontal: space.sm + 2 },
  // Content width first, shrinking (and wrapping) only when the row is too narrow.
  segmentFit: { flexShrink: 1, paddingHorizontal: space.md, paddingVertical: 4 },
  selected: { backgroundColor: c.accent },
  pressed: { opacity: 0.7 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 18, color: c.inkMuted },
  labelSelected: { color: c.accentInk },
}));
