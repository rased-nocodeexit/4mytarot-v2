/**
 * "Noir & Or" — the website's design system (src/app/globals.css) for the app. Two palettes,
 * like the website's `data-theme`: the night (dark, the default and the brand) and ivory
 * (light). Every text colour passes WCAG 2.2 AA on the surfaces of its palette.
 * Display type is Instrument Serif, text is Geist.
 *
 * Components read the palette with `useTheme()` / `makeStyles()` (ThemeProvider.tsx); never
 * import a palette directly into a StyleSheet, or the light theme will not reach it.
 */
import { Platform, type ViewStyle } from 'react-native';

export interface Palette {
  scheme: 'dark' | 'light';
  surface: string;
  surfaceRaised: string;
  surfaceSunken: string;
  /** Sheets, menus, the tab bar: one step above raised. */
  surfaceFloat: string;
  ink: string;
  inkMuted: string;
  /** Decorative text only (never the only carrier of information). */
  inkFaint: string;
  line: string;
  lineStrong: string;
  accent: string;
  accentInk: string;
  accentSoft: string;
  link: string;
  danger: string;
  /** Text on a solid danger fill (AA). */
  dangerInk: string;
  dangerSoft: string;
  dangerLine: string;
  success: string;
  successSoft: string;
  successLine: string;
  /** The foil gradient of the main button and the headline line (pale → deep → pale gold). */
  foil: readonly [string, string, string, string];
  /** Top-of-screen aura (the website's scene), strongest first. */
  aura: readonly [string, string, string];
  overlay: string;
  /** Shimmer of skeletons. */
  skeleton: string;
  skeletonHighlight: string;
  shadow: string;
  /** Card frames on photos of cards. */
  cardFrame: string;
  /** Chart series (element / suit colours tuned per palette). */
  chart: { fire: string; water: string; air: string; earth: string; spirit: string };
}

export const darkPalette: Palette = {
  scheme: 'dark',
  surface: '#070706',
  surfaceRaised: '#12110f',
  surfaceSunken: '#1c1b19',
  surfaceFloat: '#181715',
  ink: '#f6f2ea',
  inkMuted: '#b0aba0',
  inkFaint: '#77736b',
  line: 'rgba(240, 216, 150, 0.14)',
  lineStrong: 'rgba(240, 216, 150, 0.32)',
  accent: '#eac871',
  accentInk: '#0f0e0a',
  accentSoft: 'rgba(225, 180, 80, 0.12)',
  link: '#f0d389',
  danger: '#f2a08f',
  dangerInk: '#1a0b07',
  dangerSoft: 'rgba(242, 160, 143, 0.12)',
  dangerLine: 'rgba(242, 160, 143, 0.42)',
  success: '#a9d8a0',
  successSoft: 'rgba(169, 216, 160, 0.09)',
  successLine: 'rgba(169, 216, 160, 0.42)',
  foil: ['#fceab1', '#e0b352', '#f7df97', '#d9a745'],
  aura: ['rgba(224, 179, 82, 0.14)', 'rgba(224, 179, 82, 0.035)', 'rgba(7, 7, 6, 0)'],
  overlay: 'rgba(7, 7, 6, 0.86)',
  skeleton: 'rgba(240, 216, 150, 0.06)',
  skeletonHighlight: 'rgba(240, 216, 150, 0.13)',
  shadow: '#000000',
  cardFrame: 'rgba(240, 216, 150, 0.35)',
  chart: { fire: '#f0a36b', water: '#7fb6e8', air: '#c9b8f0', earth: '#a9d8a0', spirit: '#eac871' },
};

export const lightPalette: Palette = {
  scheme: 'light',
  surface: '#f9f7f1',
  surfaceRaised: '#fefdfb',
  surfaceSunken: '#f0ece3',
  surfaceFloat: '#ffffff',
  ink: '#171512',
  inkMuted: '#5d5a52',
  inkFaint: '#8d887c',
  line: '#e3ddd0',
  lineStrong: '#cfc5b0',
  accent: '#875c1c',
  accentInk: '#fdfcf7',
  accentSoft: '#f3e8ce',
  link: '#795115',
  danger: '#a63a26',
  dangerInk: '#fffaf7',
  dangerSoft: '#fbe9e4',
  dangerLine: '#e9b4a8',
  success: '#2f6b2a',
  successSoft: '#e8f3e5',
  successLine: '#b6d6af',
  foil: ['#f3d98f', '#c8962f', '#ecca73', '#b98524'],
  aura: ['rgba(200, 150, 47, 0.16)', 'rgba(200, 150, 47, 0.04)', 'rgba(249, 247, 241, 0)'],
  overlay: 'rgba(23, 21, 18, 0.55)',
  skeleton: 'rgba(135, 92, 28, 0.07)',
  skeletonHighlight: 'rgba(135, 92, 28, 0.14)',
  shadow: '#5c4210',
  cardFrame: 'rgba(135, 92, 28, 0.35)',
  chart: { fire: '#c2601f', water: '#2f6fa8', air: '#6f56b8', earth: '#3f7f36', spirit: '#9a6a1f' },
};

/**
 * The dark palette, for code that runs outside React (notification colours, splash) only.
 * @deprecated in components: use `useTheme().colors` or `makeStyles`.
 */
export const colors = darkPalette;

export const fonts = {
  display: 'InstrumentSerif_400Regular',
  displayItalic: 'InstrumentSerif_400Regular_Italic',
  body: 'Geist_400Regular',
  bodyMedium: 'Geist_500Medium',
  bodySemiBold: 'Geist_600SemiBold',
} as const;

/** Spacing scale (4-pt grid). */
export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { xs: 6, sm: 10, control: 12, card: 20, sheet: 28, pill: 999 } as const;

/** Type scale (size / line height); AppText variants use these. */
export const typeScale = {
  hero: { size: 48, line: 52 },
  display: { size: 40, line: 44 },
  title: { size: 30, line: 34 },
  heading: { size: 23, line: 28 },
  subheading: { size: 19, line: 24 },
  body: { size: 16, line: 25 },
  small: { size: 14, line: 21 },
  caption: { size: 12, line: 17 },
} as const;

/** Card images are 512×768 (2:3). */
export const CARD_ASPECT = 2 / 3;

/** Minimum touch target (WCAG 2.5.8 / platform guidelines). */
export const HIT = 44;

/** Content column on tablets and the web preview; wide layouts may use two columns up to WIDE_WIDTH. */
export const MAX_WIDTH = 600;
export const WIDE_WIDTH = 1040;
/** From this window width a screen may lay out two columns. */
export const TABLET_BREAKPOINT = 768;

export const motion = {
  fast: 160,
  base: 260,
  slow: 420,
  /** Delay between items of a staggered list. */
  stagger: 45,
} as const;

/** Soft elevation: a lifted card (1), a floating element (2), a sheet (3). */
export function elevation(level: 1 | 2 | 3, palette: Palette): ViewStyle {
  const dark = palette.scheme === 'dark';
  const opacity = dark ? [0.45, 0.6, 0.7][level - 1] : [0.08, 0.12, 0.16][level - 1];
  const blur = [10, 18, 28][level - 1];
  const offset = [4, 10, 16][level - 1];
  if (Platform.OS === 'android') return { elevation: [2, 6, 12][level - 1], shadowColor: palette.shadow };
  if (Platform.OS === 'web') return { boxShadow: `0 ${offset}px ${blur * 2}px -${offset}px rgba(${dark ? '0,0,0' : '92,66,16'},${opacity})` } as ViewStyle;
  return { shadowColor: palette.shadow, shadowOpacity: opacity, shadowRadius: blur, shadowOffset: { width: 0, height: offset } };
}
