import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';

import { makeStyles, useTheme } from './ThemeProvider';
import { elevation, radius, space } from './theme';

export type PanelTone = 'raised' | 'accent' | 'danger' | 'sunken' | 'feature';

export interface PanelProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: PanelTone;
  /** Tappable card: press feedback, haptic tick, button role. */
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Tighter padding (list rows inside). */
  dense?: boolean;
  /** Lifted with a soft shadow. */
  elevated?: boolean;
}

/**
 * The card surface of the app (the website's .glass card): raised surface, gold hairline,
 * 20 pt corners. `feature` adds the gold gradient wash for hero cards.
 */
export function Panel({ children, style, tone = 'raised', onPress, accessibilityLabel, accessibilityHint, dense, elevated }: PanelProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const base = [
    styles.panel,
    dense && styles.dense,
    tone === 'accent' && styles.accent,
    tone === 'danger' && styles.danger,
    tone === 'sunken' && styles.sunken,
    tone === 'feature' && styles.feature,
    elevated && elevation(1, colors),
  ];
  const wash =
    tone === 'feature' ? (
      <LinearGradient
        pointerEvents="none"
        colors={[colors.accentSoft, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.wash}
      />
    ) : null;
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        onPress={() => {
          haptics.tap();
          onPress();
        }}
        style={({ pressed }) => [...base, pressed && styles.pressed, style]}
      >
        {wash}
        {children}
      </Pressable>
    );
  }
  return (
    <View style={[...base, style]} accessibilityLabel={accessibilityLabel}>
      {wash}
      {children}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  panel: {
    backgroundColor: c.surfaceRaised,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: c.line,
    padding: space.lg + 2,
    gap: space.md,
    overflow: 'hidden',
  },
  dense: { padding: space.md, gap: space.sm },
  accent: { backgroundColor: c.accentSoft, borderColor: c.lineStrong },
  danger: { backgroundColor: c.dangerSoft, borderColor: c.dangerLine },
  sunken: { backgroundColor: c.surfaceSunken, borderColor: c.line },
  feature: { borderColor: c.lineStrong },
  wash: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
}));
