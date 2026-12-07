/**
 * Lumen element palette for the astrology pages (docs/DESIGN.md). Every sign keeps its
 * element identity, re-drawn as soft pastel tiles in light mode and deep tinted panels in
 * dark mode. Text tones pass WCAG AA on their own panel in both themes. The class strings
 * are literal so Tailwind sees them; all element colour decisions of the astro area live here.
 */
import type { ChineseElement } from '@core/data/chineseZodiacSigns'
import type { ZodiacElement } from '@core/data/zodiacSigns'

export interface Tint {
  /** Tile / panel: pastel fill + hairline ring colour (add `ring-1`). */
  panel: string
  /** AA text tone for labels on the panel or on the page surface. */
  text: string
  /** Small solid pill (current year, active chip): fill + text, AA. */
  solid: string
  /** Decorative medallion fill behind a big glyph. */
  orb: string
  /** Meter / bar fill. */
  bar: string
  /** SVG stroke tone (gauges, rings). */
  stroke: string
  /** Tiny dot / legend swatch. */
  dot: string
  /** Light glyph tone on the ink astrolabe band (same in both themes). */
  onDark: string
}

const FIRE: Tint = {
  panel: 'bg-[hsl(18_100%_96%)] ring-[hsl(16_85%_88%)] dark:bg-[hsl(12_38%_12%)] dark:ring-[hsl(12_40%_22%)]',
  text: 'text-[hsl(12_72%_38%)] dark:text-[hsl(16_100%_78%)]',
  solid: 'bg-[hsl(12_70%_44%)] text-white dark:bg-[hsl(16_100%_78%)] dark:text-ink-950',
  orb: 'bg-[radial-gradient(circle_at_30%_25%,hsl(30_100%_97%),hsl(18_100%_88%)_55%,hsl(10_90%_78%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(14_55%_32%),hsl(12_45%_15%)_70%)]',
  bar: 'bg-[linear-gradient(90deg,var(--color-sun-400),var(--color-ember-500))]',
  stroke: 'stroke-[hsl(12_80%_55%)] dark:stroke-[hsl(16_100%_72%)]',
  dot: 'bg-ember-500',
  onDark: 'text-[hsl(16_100%_78%)]',
}

const EARTH: Tint = {
  panel: 'bg-[hsl(150_45%_95%)] ring-[hsl(150_32%_84%)] dark:bg-[hsl(155_30%_10%)] dark:ring-[hsl(155_28%_20%)]',
  text: 'text-[hsl(155_60%_24%)] dark:text-[hsl(150_55%_72%)]',
  solid: 'bg-[hsl(155_60%_28%)] text-white dark:bg-[hsl(150_55%_72%)] dark:text-ink-950',
  orb: 'bg-[radial-gradient(circle_at_30%_25%,hsl(140_60%_97%),hsl(150_50%_86%)_55%,hsl(158_40%_72%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(155_35%_26%),hsl(155_30%_12%)_70%)]',
  bar: 'bg-[linear-gradient(90deg,hsl(140_55%_60%),hsl(160_60%_36%))]',
  stroke: 'stroke-[hsl(155_55%_38%)] dark:stroke-[hsl(150_55%_62%)]',
  dot: 'bg-[hsl(155_55%_40%)]',
  onDark: 'text-[hsl(150_55%_72%)]',
}

const AIR: Tint = {
  panel: 'bg-[hsl(205_90%_96%)] ring-[hsl(205_65%_86%)] dark:bg-[hsl(210_40%_11%)] dark:ring-[hsl(210_38%_22%)]',
  text: 'text-[hsl(208_75%_33%)] dark:text-[hsl(200_90%_78%)]',
  solid: 'bg-[hsl(208_75%_38%)] text-white dark:bg-[hsl(200_90%_78%)] dark:text-ink-950',
  orb: 'bg-[radial-gradient(circle_at_30%_25%,hsl(200_100%_98%),hsl(205_90%_88%)_55%,hsl(214_75%_78%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(208_45%_30%),hsl(210_40%_13%)_70%)]',
  bar: 'bg-[linear-gradient(90deg,hsl(195_85%_62%),hsl(215_75%_50%))]',
  stroke: 'stroke-[hsl(208_75%_48%)] dark:stroke-[hsl(200_90%_70%)]',
  dot: 'bg-[hsl(205_80%_52%)]',
  onDark: 'text-[hsl(200_90%_78%)]',
}

const WATER: Tint = {
  panel: 'bg-[hsl(42_80%_97%)] ring-[hsl(42_80%_89%)] dark:bg-[hsl(42_80%_13%)] dark:ring-[hsl(42_80%_25%)]',
  text: 'text-[hsl(42_80%_45%)] dark:text-[hsl(42_80%_83%)]',
  solid: 'bg-uv-700 text-white dark:bg-uv-200 dark:text-ink-950',
  orb: 'bg-[radial-gradient(circle_at_30%_25%,hsl(42_80%_98%),hsl(42_80%_90%)_55%,hsl(42_80%_80%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(42_80%_34%),hsl(42_80%_15%)_70%)]',
  bar: 'bg-[linear-gradient(90deg,var(--color-uv-300),var(--color-uv-600))]',
  stroke: 'stroke-uv-500 dark:stroke-uv-300',
  dot: 'bg-uv-500',
  onDark: 'text-[hsl(42_80%_83%)]',
}

export const WESTERN_TINTS: Record<ZodiacElement, Tint> = { fire: FIRE, earth: EARTH, air: AIR, water: WATER }

export const CHINESE_TINTS: Record<ChineseElement, Tint> = {
  wood: {
    panel: 'bg-[hsl(165_45%_95%)] ring-[hsl(165_32%_84%)] dark:bg-[hsl(168_32%_10%)] dark:ring-[hsl(168_30%_20%)]',
    text: 'text-[hsl(168_65%_23%)] dark:text-[hsl(162_55%_70%)]',
    solid: 'bg-[hsl(168_65%_27%)] text-white dark:bg-[hsl(162_55%_70%)] dark:text-ink-950',
    orb: 'bg-[radial-gradient(circle_at_30%_25%,hsl(160_60%_97%),hsl(165_50%_86%)_55%,hsl(170_40%_72%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(168_38%_26%),hsl(168_32%_12%)_70%)]',
    bar: 'bg-[linear-gradient(90deg,hsl(150_55%_58%),hsl(172_65%_32%))]',
    stroke: 'stroke-[hsl(168_60%_36%)] dark:stroke-[hsl(162_55%_62%)]',
    dot: 'bg-[hsl(168_60%_38%)]',
    onDark: 'text-[hsl(162_55%_70%)]',
  },
  fire: {
    panel: 'bg-[hsl(4_100%_97%)] ring-[hsl(4_80%_89%)] dark:bg-[hsl(4_40%_12%)] dark:ring-[hsl(4_40%_23%)]',
    text: 'text-[hsl(2_70%_40%)] dark:text-[hsl(6_100%_80%)]',
    solid: 'bg-[hsl(2_70%_44%)] text-white dark:bg-[hsl(6_100%_80%)] dark:text-ink-950',
    orb: 'bg-[radial-gradient(circle_at_30%_25%,hsl(10_100%_98%),hsl(4_100%_90%)_55%,hsl(0_80%_80%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(4_55%_32%),hsl(4_42%_15%)_70%)]',
    bar: 'bg-[linear-gradient(90deg,var(--color-ember-400),hsl(354_75%_50%))]',
    stroke: 'stroke-[hsl(2_75%_52%)] dark:stroke-[hsl(6_100%_74%)]',
    dot: 'bg-[hsl(2_75%_52%)]',
    onDark: 'text-[hsl(6_100%_80%)]',
  },
  earth: {
    panel: 'bg-[hsl(40_100%_95%)] ring-[hsl(38_80%_84%)] dark:bg-[hsl(34_40%_11%)] dark:ring-[hsl(34_40%_22%)]',
    text: 'text-[hsl(30_85%_29%)] dark:text-[hsl(40_95%_72%)]',
    solid: 'bg-[hsl(30_85%_32%)] text-white dark:bg-[hsl(40_95%_72%)] dark:text-ink-950',
    orb: 'bg-[radial-gradient(circle_at_30%_25%,hsl(45_100%_97%),hsl(40_100%_86%)_55%,hsl(34_85%_74%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(34_50%_30%),hsl(34_40%_13%)_70%)]',
    bar: 'bg-[linear-gradient(90deg,var(--color-sun-300),var(--color-sun-500))]',
    stroke: 'stroke-sun-500 dark:stroke-sun-300',
    dot: 'bg-sun-500',
    onDark: 'text-[hsl(40_95%_72%)]',
  },
  metal: {
    panel: 'bg-[hsl(225_25%_96%)] ring-[hsl(225_16%_86%)] dark:bg-[hsl(228_18%_13%)] dark:ring-[hsl(228_16%_24%)]',
    text: 'text-[hsl(226_18%_32%)] dark:text-[hsl(225_25%_82%)]',
    solid: 'bg-[hsl(226_18%_34%)] text-white dark:bg-[hsl(225_25%_82%)] dark:text-ink-950',
    orb: 'bg-[radial-gradient(circle_at_30%_25%,white,hsl(225_25%_90%)_55%,hsl(228_16%_76%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(228_18%_34%),hsl(228_18%_15%)_70%)]',
    bar: 'bg-[linear-gradient(90deg,hsl(225_20%_72%),hsl(228_18%_44%))]',
    stroke: 'stroke-[hsl(226_16%_46%)] dark:stroke-[hsl(225_25%_74%)]',
    dot: 'bg-[hsl(226_16%_50%)]',
    onDark: 'text-[hsl(225_25%_82%)]',
  },
  water: {
    panel: 'bg-[hsl(218_100%_97%)] ring-[hsl(218_70%_88%)] dark:bg-[hsl(220_42%_12%)] dark:ring-[hsl(220_40%_23%)]',
    text: 'text-[hsl(222_70%_38%)] dark:text-[hsl(215_95%_80%)]',
    solid: 'bg-[hsl(222_70%_42%)] text-white dark:bg-[hsl(215_95%_80%)] dark:text-ink-950',
    orb: 'bg-[radial-gradient(circle_at_30%_25%,hsl(215_100%_98%),hsl(218_95%_89%)_55%,hsl(225_75%_78%))] dark:bg-[radial-gradient(circle_at_30%_25%,hsl(222_50%_32%),hsl(220_42%_14%)_70%)]',
    bar: 'bg-[linear-gradient(90deg,hsl(205_85%_62%),hsl(226_75%_48%))]',
    stroke: 'stroke-[hsl(222_72%_50%)] dark:stroke-[hsl(215_95%_74%)]',
    dot: 'bg-[hsl(222_72%_50%)]',
    onDark: 'text-[hsl(215_95%_80%)]',
  },
}

/** Tint of any element key (western or Chinese); neutral accent tint as a fallback. */
export function tintOf(element: string | null | undefined, chinese = false): Tint {
  if (!element) return WATER
  return (chinese ? CHINESE_TINTS[element as ChineseElement] : WESTERN_TINTS[element as ZodiacElement]) ?? WATER
}

export interface ScoreTone {
  /** AA text tone for the percentage. */
  text: string
  /** Meter fill. */
  bar: string
  /** Soft background wash behind a result. */
  soft: string
  /** SVG gauge stroke. */
  stroke: string
}

const EXCELLENT: ScoreTone = {
  text: 'text-[hsl(155_60%_26%)] dark:text-[hsl(150_55%_72%)]',
  bar: 'bg-[linear-gradient(90deg,hsl(140_55%_58%),hsl(160_60%_36%))]',
  soft: 'bg-[hsl(150_45%_95%)] dark:bg-[hsl(155_30%_10%)]',
  stroke: 'stroke-[hsl(155_55%_40%)] dark:stroke-[hsl(150_55%_62%)]',
}
const GOOD: ScoreTone = {
  text: 'text-uv-700 dark:text-uv-200',
  bar: 'bg-[linear-gradient(90deg,var(--color-uv-300),var(--color-uv-600))]',
  soft: 'bg-accent-soft',
  stroke: 'stroke-uv-500 dark:stroke-uv-300',
}
const MODERATE: ScoreTone = {
  text: 'text-[hsl(30_85%_30%)] dark:text-sun-300',
  bar: 'bg-[linear-gradient(90deg,var(--color-sun-300),var(--color-sun-500))]',
  soft: 'bg-[hsl(40_100%_95%)] dark:bg-[hsl(34_40%_11%)]',
  stroke: 'stroke-sun-500 dark:stroke-sun-300',
}
const LOW: ScoreTone = {
  text: 'text-[hsl(10_72%_40%)] dark:text-ember-300',
  bar: 'bg-[linear-gradient(90deg,var(--color-ember-300),var(--color-ember-600))]',
  soft: 'bg-[hsl(14_100%_96%)] dark:bg-[hsl(12_38%_12%)]',
  stroke: 'stroke-ember-500 dark:stroke-ember-400',
}

/** v1 getScoreColor / getChineseScoreColor thresholds (80 / 65 / 50), in the Lumen palette. */
export function scoreTone(score: number): ScoreTone {
  if (score >= 80) return EXCELLENT
  if (score >= 65) return GOOD
  if (score >= 50) return MODERATE
  return LOW
}
