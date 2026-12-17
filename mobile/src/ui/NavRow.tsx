import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { haptics } from '@/lib/haptics';

import { Icon, type IconName } from './Icon';
import { AppText } from './Text';
import { makeStyles, useTheme } from './ThemeProvider';
import { HIT, radius, space } from './theme';

/**
 * A row that opens a screen: icon (or glyph), title, one line of explanation, chevron.
 * `grouped` rows sit inside a `RowGroup` (hairlines between, no own frame).
 */
export function NavRow({
  icon,
  glyph,
  title,
  text,
  onPress,
  right,
  grouped,
  accessibilityHint,
}: {
  icon?: IconName;
  glyph?: string;
  title: string;
  text?: string;
  onPress: () => void;
  right?: ReactNode;
  grouped?: boolean;
  accessibilityHint?: string;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text ? `${title}. ${text}` : title}
      accessibilityHint={accessibilityHint}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, grouped ? styles.grouped : styles.framed, pressed && styles.pressed]}
    >
      {glyph || icon ? (
        <View style={styles.icon} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {glyph ? <AppText style={styles.glyph}>{glyph}</AppText> : icon ? <Icon name={icon} size={20} /> : null}
        </View>
      ) : null}
      <View style={styles.body}>
        <AppText variant="bodyStrong">{title}</AppText>
        {text ? (
          <AppText variant="small" muted>
            {text}
          </AppText>
        ) : null}
      </View>
      {right}
      <Icon name="chevron-forward" size={18} color={colors.inkMuted} />
    </Pressable>
  );
}

/** A framed group of rows with hairlines between them (iOS inset-grouped look). */
export function RowGroup({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const items = (Array.isArray(children) ? children : [children]).filter(Boolean);
  return (
    <View style={styles.group}>
      {items.map((child, i) => (
        <View key={i}>
          {i > 0 ? <View style={styles.divider} /> : null}
          {child}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: HIT + 12,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
  },
  framed: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised },
  grouped: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.75 },
  icon: { width: 36, height: 36, borderRadius: 12, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  glyph: { fontSize: 20, lineHeight: 24, color: c.accent },
  body: { flex: 1, gap: 2 },
  group: { borderRadius: radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surfaceRaised, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: c.lineStrong, marginLeft: space.lg },
}));
