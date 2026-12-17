import { Children } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';

import { useLang } from '@/state/settings';

import { colors, fonts } from './theme';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'small' | 'eyebrow' | 'caption';

export interface AppTextProps extends TextProps {
  variant?: Variant;
  muted?: boolean;
  accent?: boolean;
  center?: boolean;
}

/** All text of the app: scales with the system font size (no fixed heights around it). */
export function AppText({ variant = 'body', muted, accent, center, style, children, ...rest }: AppTextProps) {
  const lang = useLang();
  const isHeading = variant === 'display' || variant === 'title' || variant === 'heading';
  // Capitals by the language's rules (Turkish i → İ), not by CSS / the system locale.
  const content =
    variant === 'eyebrow' ? Children.map(children, (c) => (typeof c === 'string' ? c.toLocaleUpperCase(lang) : c)) : children;
  return (
    <Text
      accessibilityRole={isHeading ? 'header' : rest.accessibilityRole}
      maxFontSizeMultiplier={variant === 'display' ? 1.6 : 2}
      style={[styles.base, styles[variant], muted && styles.muted, accent && styles.accent, center && styles.center, style]}
      {...rest}
    >
      {content}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: { color: colors.ink, fontFamily: fonts.body },
  display: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -0.4 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.display, fontSize: 23, lineHeight: 28 },
  body: { fontSize: 16, lineHeight: 25 },
  bodyStrong: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 21 },
  eyebrow: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16, letterSpacing: 1.6, color: colors.accent },
  caption: { fontSize: 12, lineHeight: 17, color: colors.inkMuted },
  muted: { color: colors.inkMuted },
  accent: { color: colors.accent },
  center: { textAlign: 'center' },
});
