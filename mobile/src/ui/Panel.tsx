import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, space } from './theme';

/** A raised surface with a gold hairline (the website's .glass card). */
export function Panel({ children, style, tone = 'raised' }: { children: ReactNode; style?: StyleProp<ViewStyle>; tone?: 'raised' | 'accent' | 'danger' }) {
  return <View style={[styles.panel, tone === 'accent' && styles.accent, tone === 'danger' && styles.danger, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.lg,
    gap: space.md,
  },
  accent: { backgroundColor: colors.accentSoft, borderColor: colors.lineStrong },
  danger: { backgroundColor: colors.dangerSoft, borderColor: 'rgba(242, 160, 143, 0.4)' },
});
