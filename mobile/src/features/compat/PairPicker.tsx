import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useT } from '@/state/settings';
import { IconButton } from '@/ui/Button';
import { AppText } from '@/ui/Text';
import { makeStyles, useLayout } from '@/ui/ThemeProvider';
import { fonts, HIT, radius, space } from '@/ui/theme';

export interface PickOption {
  key: string;
  name: string;
  /** Zodiac glyph or animal emoji. */
  symbol: string;
}

/**
 * Two slots (first / second sign) and the twelve signs as tiles below: tap a slot to choose
 * which one the grid sets; after the first, the second becomes active. A swap button sits
 * between the slots. Works with screen readers (slots and tiles are buttons with state).
 */
export function PairPicker({
  options,
  a,
  b,
  onChange,
  labels,
}: {
  options: readonly PickOption[];
  a: string | null;
  b: string | null;
  onChange: (a: string | null, b: string | null) => void;
  labels: { first: string; second: string; select: string };
}) {
  const t = useT();
  const styles = useStyles();
  const { tablet, largeText } = useLayout();
  const [active, setActive] = useState<'a' | 'b'>(a && !b ? 'b' : 'a');
  const byKey = (key: string | null) => options.find((o) => o.key === key) ?? null;
  const columns = tablet ? 6 : largeText ? 3 : 4;

  const choose = (key: string) => {
    haptics.select();
    if (active === 'a') {
      onChange(key, b);
      setActive('b');
    } else {
      onChange(a, key);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.slots}>
        <Slot label={labels.first} option={byKey(a)} placeholder={labels.select} active={active === 'a'} onPress={() => setActive('a')} />
        <IconButton icon="swap-horizontal" label={t('compat.swap')} tone="soft" size={HIT} disabled={!a || !b} onPress={() => onChange(b, a)} />
        <Slot label={labels.second} option={byKey(b)} placeholder={labels.select} active={active === 'b'} onPress={() => setActive('b')} />
      </View>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={active === 'a' ? labels.first : labels.second}>
        {options.map((o) => {
          const selected = (active === 'a' ? a : b) === o.key;
          const other = (active === 'a' ? b : a) === o.key;
          return (
            <Pressable
              key={o.key}
              accessibilityRole="radio"
              accessibilityLabel={o.name}
              accessibilityState={{ selected }}
              onPress={() => choose(o.key)}
              style={({ pressed }) => [styles.tile, { width: `${100 / columns}%` }, pressed && styles.pressed]}
            >
              <View style={[styles.tileInner, selected && styles.tileSelected, other && styles.tileOther]}>
                <AppText style={[styles.symbol, selected && styles.symbolSelected]} maxFontSizeMultiplier={1.3} importantForAccessibility="no">
                  {o.symbol}
                </AppText>
                <AppText variant="caption" style={[styles.tileName, selected && styles.tileNameSelected]} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                  {o.name}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Slot({ label, option, placeholder, active, onPress }: { label: string; option: PickOption | null; placeholder: string; active: boolean; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${option?.name ?? placeholder}`}
      accessibilityState={{ selected: active }}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.slot, active && styles.slotActive, pressed && styles.pressed]}
    >
      <AppText variant="eyebrow" center numberOfLines={2} style={styles.slotLabel}>
        {label}
      </AppText>
      <AppText style={styles.slotSymbol} maxFontSizeMultiplier={1.2} importantForAccessibility="no">
        {option?.symbol ?? '·'}
      </AppText>
      <AppText variant="bodyStrong" center numberOfLines={2} style={!option && styles.placeholder}>
        {option?.name ?? placeholder}
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles((c) => ({
  wrap: { gap: space.lg },
  slots: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  slot: {
    flex: 1,
    alignItems: 'center',
    gap: space.xs,
    paddingVertical: space.lg,
    paddingHorizontal: space.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
  },
  slotActive: { borderColor: c.accent, backgroundColor: c.accentSoft },
  // "ERSTES STERNZEICHEN" did not fit on one line in a half-width slot.
  slotLabel: { fontSize: 11, letterSpacing: 1.1 },
  slotSymbol: { fontFamily: fonts.display, fontSize: 40, lineHeight: 48, color: c.accent },
  placeholder: { color: c.inkMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  tile: { padding: space.xs },
  tileInner: {
    alignItems: 'center',
    gap: 2,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.xs,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.surfaceRaised,
    minHeight: HIT + 22,
    justifyContent: 'center',
  },
  tileSelected: { backgroundColor: c.accent, borderColor: c.accent },
  tileOther: { borderColor: c.lineStrong, borderStyle: 'dashed' },
  symbol: { fontSize: 24, lineHeight: 30, color: c.accent },
  symbolSelected: { color: c.accentInk },
  tileName: { color: c.ink, textAlign: 'center' },
  tileNameSelected: { color: c.accentInk, fontFamily: fonts.bodyMedium },
  pressed: { opacity: 0.8 },
}));
