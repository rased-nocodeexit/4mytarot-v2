import * as SystemUI from 'expo-system-ui';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { StyleSheet, useColorScheme, useWindowDimensions } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { useSettings, type Appearance } from '@/state/settings';

import { darkPalette, lightPalette, TABLET_BREAKPOINT, type Palette } from './theme';

export interface Theme {
  colors: Palette;
  scheme: 'dark' | 'light';
  /** The user's choice (system follows the device). */
  appearance: Appearance;
  /** Reduced motion (system setting): no movement, only instant changes or fades. */
  reduceMotion: boolean;
}

const ThemeContext = createContext<Theme>({ colors: darkPalette, scheme: 'dark', appearance: 'dark', reduceMotion: false });

/** Resolves the palette: the stored choice, or the device scheme for "system". */
export function resolveScheme(appearance: Appearance, device: string | null | undefined): 'dark' | 'light' {
  if (appearance === 'system') return device === 'light' ? 'light' : 'dark';
  return appearance;
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const device = useColorScheme();
  const reduceMotion = useReducedMotion();
  const scheme = resolveScheme(settings.appearance, device);
  const colors = scheme === 'light' ? lightPalette : darkPalette;

  // The root view behind the screens (visible during transitions and keyboard animations).
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.surface).catch(() => undefined);
  }, [colors.surface]);

  const value = useMemo<Theme>(() => ({ colors, scheme, appearance: settings.appearance, reduceMotion }), [colors, scheme, settings.appearance, reduceMotion]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): Theme => useContext(ThemeContext);

/** Renders its children in one palette whatever the app theme is (shared pictures stay in the night palette). */
export function ThemeOverride({ scheme, children }: { scheme: 'dark' | 'light'; children: ReactNode }) {
  const parent = useContext(ThemeContext);
  const colors = scheme === 'light' ? lightPalette : darkPalette;
  const value = useMemo<Theme>(() => ({ ...parent, colors, scheme }), [parent, colors, scheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export const useColors = (): Palette => useContext(ThemeContext).colors;

type StyleInput = Parameters<typeof StyleSheet.create>[0];

/**
 * Themed styles: `const useStyles = makeStyles((c) => ({ box: { backgroundColor: c.surface } }))`
 * at module level, then `const styles = useStyles()` in the component. One StyleSheet per
 * palette, created once.
 */
export function makeStyles<S extends StyleInput>(factory: (c: Palette) => S): () => Readonly<S> {
  const cache = new Map<Palette, Readonly<S>>();
  return function useStyles(): Readonly<S> {
    const { colors } = useContext(ThemeContext);
    const hit = cache.get(colors);
    if (hit) return hit;
    const styles = StyleSheet.create(factory(colors));
    cache.set(colors, styles);
    return styles;
  };
}

/** Window class for layout: phone, or tablet (two columns allowed). */
export function useLayout() {
  const { width, height, fontScale } = useWindowDimensions();
  const tablet = width >= TABLET_BREAKPOINT;
  return { width, height, tablet, fontScale, largeText: fontScale >= 1.35 };
}
