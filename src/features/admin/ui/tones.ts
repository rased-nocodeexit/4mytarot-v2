/**
 * Lumen status colours for the admin (docs/DESIGN.md → "Status colours"). One place for
 * success / warning / danger / info so components never reach for raw palette classes.
 * Every pair passes WCAG 2.2 AA in both themes.
 */
export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent'

/** Soft pill / alert surface: background + text + hairline. */
export const TONE_SOFT: Record<Tone, string> = {
  neutral: 'bg-surface-sunken text-ink-muted ring-line',
  success:
    'bg-[hsl(152_50%_95.5%)] text-[hsl(152_60%_23%)] ring-[hsl(152_45%_40%/0.2)] dark:bg-[hsl(152_55%_45%/0.14)] dark:text-[hsl(152_60%_74%)] dark:ring-[hsl(152_55%_60%/0.22)]',
  warning:
    'bg-[hsl(42_90%_95%)] text-[hsl(30_80%_27%)] ring-[hsl(36_70%_45%/0.22)] dark:bg-[hsl(40_100%_55%/0.13)] dark:text-[hsl(40_95%_74%)] dark:ring-[hsl(40_90%_60%/0.22)]',
  danger:
    'bg-[hsl(4_80%_96.5%)] text-[hsl(4_70%_38%)] ring-[hsl(4_70%_50%/0.2)] dark:bg-[hsl(4_90%_60%/0.14)] dark:text-[hsl(4_95%_80%)] dark:ring-[hsl(4_90%_65%/0.25)]',
  info: 'bg-accent-soft text-accent ring-accent/20',
  accent: 'bg-accent-soft text-accent ring-accent/25',
}

/** Text / icon colour only (on a raised or sunken surface). */
export const TONE_TEXT: Record<Tone, string> = {
  neutral: 'text-ink-muted',
  success: 'text-[hsl(152_60%_28%)] dark:text-[hsl(152_60%_70%)]',
  warning: 'text-[hsl(30_80%_32%)] dark:text-[hsl(40_95%_70%)]',
  danger: 'text-[hsl(4_70%_42%)] dark:text-[hsl(4_90%_74%)]',
  info: 'text-accent',
  accent: 'text-accent',
}

/** Small status dot. */
export const TONE_DOT: Record<Tone, string> = {
  neutral: 'bg-ink-muted/60',
  success: 'bg-[hsl(152_60%_40%)] dark:bg-[hsl(152_60%_60%)]',
  warning: 'bg-sun-500 dark:bg-sun-400',
  danger: 'bg-[hsl(4_75%_52%)] dark:bg-[hsl(4_90%_68%)]',
  info: 'bg-accent',
  accent: 'bg-accent',
}

/** Hairline ring in a tone (cards that need a status edge). */
export const TONE_RING: Record<Tone, string> = {
  neutral: 'ring-line',
  success: 'ring-[hsl(152_45%_40%/0.35)] dark:ring-[hsl(152_55%_60%/0.3)]',
  warning: 'ring-[hsl(36_80%_45%/0.4)] dark:ring-[hsl(40_90%_60%/0.3)]',
  danger: 'ring-[hsl(4_70%_50%/0.4)] dark:ring-[hsl(4_90%_65%/0.35)]',
  info: 'ring-accent/35',
  accent: 'ring-accent/35',
}

/** Solid destructive fill (danger button). */
export const DANGER_SOLID =
  'bg-[hsl(4_72%_48%)] text-white hover:bg-[hsl(4_72%_42%)] active:bg-[hsl(4_72%_38%)] dark:bg-[hsl(4_85%_66%)] dark:text-ink-950 dark:hover:bg-[hsl(4_85%_72%)]'
