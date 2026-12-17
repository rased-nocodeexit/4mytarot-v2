/**
 * "Noir & Or" — the website's design system (src/app/globals.css, dark theme) for the app:
 * a true black canvas, warm ivory type, gold-foil accents. Every text colour passes WCAG 2.2 AA
 * on the surfaces below. Display type is Instrument Serif, text is Geist.
 */
export const colors = {
  surface: '#070706',
  surfaceRaised: '#12110f',
  surfaceSunken: '#1c1b19',
  ink: '#f6f2ea',
  inkMuted: '#b0aba0',
  line: 'rgba(240, 216, 150, 0.16)',
  lineStrong: 'rgba(240, 216, 150, 0.32)',
  accent: '#eac871',
  accentInk: '#0f0e0a',
  accentSoft: 'rgba(225, 180, 80, 0.12)',
  link: '#f0d389',
  danger: '#f2a08f',
  dangerSoft: 'rgba(242, 160, 143, 0.12)',
  success: '#a9d8a0',
  /** The foil gradient of the main button and the headline line (pale → deep → pale gold). */
  foil: ['#fceab1', '#e0b352', '#f7df97', '#d9a745'] as const,
  overlay: 'rgba(7, 7, 6, 0.86)',
} as const;

export const fonts = {
  display: 'InstrumentSerif_400Regular',
  displayItalic: 'InstrumentSerif_400Regular_Italic',
  body: 'Geist_400Regular',
  bodyMedium: 'Geist_500Medium',
  bodySemiBold: 'Geist_600SemiBold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { control: 12, card: 20, pill: 999 } as const;

/** Card images are 512×768 (2:3). */
export const CARD_ASPECT = 2 / 3;

/** Minimum touch target (WCAG 2.5.8 / platform guidelines). */
export const HIT = 44;
