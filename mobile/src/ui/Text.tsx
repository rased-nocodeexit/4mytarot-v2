import { Children } from 'react';
import { Text, type TextProps } from 'react-native';

import { frenchSpacing } from '@/lib/typography';
import { useLang } from '@/state/settings';

import { makeStyles } from './ThemeProvider';
import { fonts, typeScale } from './theme';

export type TextVariant =
  | 'hero'
  | 'display'
  | 'title'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodyStrong'
  | 'small'
  | 'smallStrong'
  | 'eyebrow'
  | 'caption'
  | 'number';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  muted?: boolean;
  accent?: boolean;
  center?: boolean;
  italic?: boolean;
}

const HEADINGS = new Set<TextVariant>(['hero', 'display', 'title', 'heading', 'subheading']);

/** All text of the app: scales with the system font size (no fixed heights around it). */
export function AppText({ variant = 'body', muted, accent, center, italic, style, children, ...rest }: AppTextProps) {
  const lang = useLang();
  const styles = useStyles();
  const serif = HEADINGS.has(variant) || variant === 'number';
  // Capitals by the language's rules (Turkish i → İ), not by CSS / the system locale.
  const content =
    variant === 'eyebrow'
      ? Children.map(children, (c) => (typeof c === 'string' ? frenchSpacing(c.toLocaleUpperCase(lang), lang) : c))
      : lang === 'fr'
        ? Children.map(children, (c) => (typeof c === 'string' ? frenchSpacing(c, lang) : c))
        : children;
  return (
    <Text
      accessibilityRole={HEADINGS.has(variant) ? 'header' : rest.accessibilityRole}
      maxFontSizeMultiplier={variant === 'hero' || variant === 'display' || variant === 'number' ? 1.5 : variant === 'title' ? 1.8 : 2.2}
      style={[
        styles.base,
        styles[variant],
        muted && styles.muted,
        accent && styles.accent,
        center && styles.center,
        italic && (serif ? styles.serifItalic : styles.italic),
        style,
      ]}
      {...rest}
    >
      {content}
    </Text>
  );
}

const useStyles = makeStyles((c) => ({
  base: { color: c.ink, fontFamily: fonts.body },
  hero: { fontFamily: fonts.display, fontSize: typeScale.hero.size, lineHeight: typeScale.hero.line, letterSpacing: -0.6 },
  display: { fontFamily: fonts.display, fontSize: typeScale.display.size, lineHeight: typeScale.display.line, letterSpacing: -0.4 },
  title: { fontFamily: fonts.display, fontSize: typeScale.title.size, lineHeight: typeScale.title.line, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.display, fontSize: typeScale.heading.size, lineHeight: typeScale.heading.line },
  subheading: { fontFamily: fonts.display, fontSize: typeScale.subheading.size, lineHeight: typeScale.subheading.line },
  body: { fontSize: typeScale.body.size, lineHeight: typeScale.body.line },
  bodyStrong: { fontFamily: fonts.bodySemiBold, fontSize: typeScale.body.size, lineHeight: 24 },
  small: { fontSize: typeScale.small.size, lineHeight: typeScale.small.line },
  smallStrong: { fontFamily: fonts.bodySemiBold, fontSize: typeScale.small.size, lineHeight: typeScale.small.line },
  eyebrow: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16, letterSpacing: 1.6, color: c.accent },
  caption: { fontSize: typeScale.caption.size, lineHeight: typeScale.caption.line, color: c.inkMuted },
  number: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, fontVariant: ['tabular-nums'] },
  muted: { color: c.inkMuted },
  accent: { color: c.accent },
  center: { textAlign: 'center' },
  italic: { fontStyle: 'italic' },
  serifItalic: { fontFamily: fonts.displayItalic },
}));
