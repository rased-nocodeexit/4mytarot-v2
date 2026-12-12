/**
 * Life path number calculator, in all six languages (German first: /de/lebenszahl-berechnen/,
 * keyword research 2026-12, idea 8; en, es, it, fr, tr added 2026-12-12). All copy of the page
 * and the twelve number texts per language live in ./locales/<lang>.ts; this module holds the
 * shape and the helpers. Pure (no React), checked by content.test.ts: every number has every
 * part, a substantial text, no shared sentences, and no German outside the German copy.
 *
 * The texts describe tendencies and questions for reflection, never facts or predictions;
 * the limits section says plainly that numerology is a symbolic system, not a science.
 */
import type { LifePathNumber } from '@core/utils/lifePath'
import type { Locale } from '@/routes/locales'
import { de } from './locales/de'
import { en } from './locales/en'
import { es } from './locales/es'
import { fr } from './locales/fr'
import { it } from './locales/it'
import { tr } from './locales/tr'

export interface LifePathText {
  number: LifePathNumber
  /** Short theme, shown with the result and in the overview. */
  name: string
  keywords: readonly [string, string, string]
  essence: string
  strengths: string
  shadows: string
  love: string
  work: string
  /** One question for reflection. */
  question: string
}

/** `{n}` and `{root}` are filled by fillLifePath. */
export interface LifePathCopy {
  /** Meta title (≤ 60 characters) and description, with the market's search term. */
  title: string
  description: string
  h1: string
  /** Label for links from other pages (navigation, site map, birth card). */
  linkLabel: string
  home: string
  lead: string
  form: { day: string; month: string; year: string; submit: string }
  result: {
    overline: string
    calc: string
    day: string
    month: string
    year: string
    sum: string
    masterKept: string
    master: string
    readMore: string
    readRoot: string
    again: string
    birthCard: string
  }
  howTitle: string
  how: readonly string[]
  example: string
  methodTitle: string
  method: string
  overviewTitle: string
  numbersTitle: string
  numbersIntro: string
  mastersTitle: string
  mastersIntro: string
  labels: { essence: string; strengths: string; shadows: string; love: string; work: string; question: string; master: string; root: string }
  /** The life path number next to the other number names of the market (Schicksalszahl, Destiny Number …). */
  difference: { title: string; paragraphs: readonly string[] }
  limits: { title: string; paragraphs: readonly string[] }
  tarot: { title: string; text: string; birthCard: string; yearCard: string }
  faqTitle: string
  faq: readonly { question: string; answer: string }[]
}

export interface LifePathContent {
  copy: LifePathCopy
  /** 1-9, 11, 22, 33 in this order. */
  texts: readonly LifePathText[]
  /** The number with the market's term: "Lebenszahl {n}", "Life Path Number {n}". */
  numberName: string
  /** Between the number and its theme in headings: ": ", French " : " (narrow no-break space). */
  colon: string
  /** Heading of a number's section; the query people type ("lebenszahl 7 bedeutung"). */
  heading: string
  /** Anchor prefix of a number's section: "lebenszahl" → #lebenszahl-7. */
  anchor: string
  /** Accessible name of a number's keyword list. */
  keywordsLabel: string
  /** Ids of the page sections (fragment links), in the page's language. */
  ids: { how: string; overview: string; numbers: string; masters: string; difference: string; limits: string; tarot: string }
}

export const LIFE_PATH_CONTENT: Record<Locale, LifePathContent> = { de, en, es, it, fr, tr }

export const lifePathContent = (locale: Locale): LifePathContent => LIFE_PATH_CONTENT[locale]

export const lifePathText = (content: LifePathContent, n: number): LifePathText => {
  const text = content.texts.find((t) => t.number === n)
  if (!text) throw new RangeError(`no text for life path number ${n}`)
  return text
}

/** Replaces {n} and {root} in a copy string. */
export const fillLifePath = (text: string, vars: { n?: number; root?: number }) =>
  text.replace(/\{n\}/g, String(vars.n ?? '')).replace(/\{root\}/g, String(vars.root ?? ''))

/** Anchor of a number's section: #lebenszahl-7, #life-path-number-11. */
export const lifePathAnchor = (content: Pick<LifePathContent, 'anchor'>, n: number) => `${content.anchor}-${n}`

/** Heading of a number's section: "Lebenszahl 7: Bedeutung". */
export const lifePathHeading = (content: Pick<LifePathContent, 'heading'>, n: number) => fillLifePath(content.heading, { n })
