/**
 * The offline content of the mobile apps: all 78 cards and the reading tool's spreads in one
 * language, built from the same data modules the website renders (card tables, reversed
 * keywords, yes/no readings, the tool's layouts and their translations). Served by
 * GET /api/app/v1/content/<lang> and written to mobile/assets/content/<lang>.json by
 * scripts/app/export-content.ts, so the app ships a snapshot and refreshes it when `version`
 * changes. No server-only imports: the export script runs it under plain tsx.
 *
 * Texts that have variants (the card tables keep up to six per field) use variant 0, the
 * "direct" one, as the website does for anything indexed. Optional fields are left out when a
 * language has no text for them; nothing is invented here.
 */
import { forApp } from './appWording'
import { createHash } from 'node:crypto'
import type { TranslationTable, TranslationValue } from '@core/i18n/translations'
import { cardImages } from '@core/data/tarotCardImages'
import { cardFileKey, CARD_COUNT } from '@core/data/tarotCardKeys'
import { tarotDeck } from '@core/data/tarotDeck'
import { getAllTranslations, loadTarotTranslations } from '@core/data/tarotTranslations'
import { TAROT_YES_NO, type YesNo } from '@core/data/tarotYesNo'
import { reversedKeywords } from '@core/data/reversedKeywords'
import { boardKind, type BoardKind } from '@/features/reading/board'
import {
  LAYOUTS,
  LAYOUT_ORDER,
  MAX_QUESTION_LENGTH,
  MIN_QUESTION_LENGTH,
  PERSPECTIVES,
  REVERSED_CHANCE,
  TOPICS,
  layoutAccessLevel,
  positionDescKey,
  positionLabelKey,
  subtopicKey,
  subtopicNameKey,
  suggestedLayout,
  topicKey,
  type LayoutType,
} from '@/features/reading/logic'
import { SPREAD_CATEGORIES } from '@/features/spreads/catalog'
import { SPREADS_COPY, type SpreadText } from '@/features/spreads/copy'
import { DIAGRAMS, NEW_YEAR_CARD_COUNT, type Diagram } from '@/features/spreads/logic'
import { NEW_YEAR_EXAMPLE_CARDS } from '@/features/spreads/newYearCopy'
import type { Locale } from '@/routes/locales'

/** Bumped when the shape changes (the app can refuse a snapshot it does not understand). */
export const APP_CONTENT_SCHEMA = 1

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles'

export interface AppCard {
  id: number
  /** Language-neutral key, e.g. "major-16-tower" (also the image's basename). */
  key: string
  name: string
  arcana: 'major' | 'minor'
  suit: Suit | null
  /** Major: 0–21; minor: 1 (ace) … 10, 11 page, 12 knight, 13 queen, 14 king. */
  number: number
  /** Site path of the 512×768 JPEG, e.g. "/cards/rws/major-16-tower.jpg" (src/core/data/tarotCardImages.ts). */
  image: string
  keywords: { upright: string[]; reversed: string[] }
  meaning: { upright: string; reversed: string }
  yesNo?: YesNo
  love?: string
  career?: string
  advice?: string
}

export interface AppSpread {
  id: string
  name: string
  description: string
  cardCount: number
  access: 'free' | 'premium'
  /** Premium that only a subscription opens (no single-reading credit). */
  subscriptionOnly: boolean
  categories: string[]
  /** `id` is the layout's position id, as the reading, interpretation and save APIs expect it. */
  positions: { id: string; label: string; description: string }[]
  /** Milestone 4: the spread page's copy (tarot-spreads/<slug>). */
  detail: AppSpreadDetail
  /** Milestone 4: the spread page's diagram. */
  diagram: AppDiagram
  /** Milestone 4: how the tool's card board lays the cards (src/features/reading/board.ts). */
  board: BoardKind
}

/** The copy of a spread page (src/features/spreads/copy.ts), meta fields left out. */
export interface AppSpreadDetail {
  title: string
  bestFor: string
  purpose: string
  whenToUse: string[]
  notFor: string
  questions: string[]
  /** Worked example: a question and one reflection prompt per position. */
  example: { question: string; steps: string[] }
  background: { title: string; paragraphs: string[] } | null
  tips: { title: string; items: string[] } | null
  faq: { question: string; answer: string }[]
  /** The hub's "which spread fits" line (added spreads), else null. */
  situation: string | null
}

/**
 * Diagram geometry (src/features/spreads/logic.ts DIAGRAMS): a width × height box, card centres
 * in box units from the top left, card width `card` (cards are 2:3), slots in position order.
 */
export interface AppDiagram {
  width: number
  height: number
  card: number
  slots: { x: number; y: number; rotation: 0 | 90; optional: boolean; labelDx: number; labelDy: number }[]
}

/** The New Year spread (12 months + optional motto), drawn on its own page, free. */
export interface AppNewYearSpread {
  id: 'newYear'
  name: string
  summary: string
  cardsLabel: string
  cardCount: number
  access: 'free'
  categories: string[]
  positionsIntro: string
  /** 13: January … December, then the motto card (optional). */
  positions: { label: string; description: string; optional: boolean }[]
  howTitle: string
  howSteps: string[]
  draw: { title: string; intro: string; drawMonths: string; drawMotto: string; mottoLabel: string; optional: string; reset: string }
  start: string
  startNote: string
  exampleIntro: string
  /** Card ids of the worked example, one per position. */
  exampleCards: number[]
  limitsTitle: string
  limits: string[]
  related: { title: string; yearCard: { title: string; text: string }; rauhnaechte: { title: string; text: string } | null }
  cta: { title: string; text: string; button: string }
  detail: AppSpreadDetail
  diagram: AppDiagram
}

/** Labels of the spread pages and the library (src/features/spreads/copy.ts). */
export interface AppSpreadsCopy {
  nav: string
  hub: {
    title: string
    intro: string
    compareTitle: string
    compareIntro: string
    howTitle: string
    howParagraphs: string[]
    chooseTitle: string
    choose: { situation: string; spread: string }[]
    faqTitle: string
    faq: { question: string; answer: string }[]
    ctaTitle: string
    ctaText: string
    ctaButton: string
  }
  /** Page headings ("{count}" in `cards` is a placeholder). */
  page: Record<string, string>
  access: { free: string; premium: string; subscription: string; freeText: string; premiumText: string; subscriptionText: string; prices: string }
}

/** The reading tool's steps: topics, subtopics, time perspectives and its UI texts. */
export interface AppReadingFlow {
  /** Subtopic `name`: the short name for buttons and chips; `label` is the full (SEO) label of the website. */
  topics: { id: string; label: string; suggestedLayout: string | null; subtopics: { id: string; label: string; name: string }[] }[]
  perspectives: { id: string; label: string; description: string; question: string; snapshot: string }[]
  rules: { minQuestionLength: number; maxQuestionLength: number; reversedChance: number }
  /** UI texts of the steps, keyed by the website key without "reading." (e.g. "layout.basicFree"). */
  copy: Record<string, string>
}

export interface AppContent {
  version: string
  schema: number
  lang: Locale
  cards: AppCard[]
  spreads: AppSpread[]
  /** Milestone 4. */
  newYearSpread: AppNewYearSpread
  spreadsCopy: AppSpreadsCopy
  reading: AppReadingFlow
}

const UI_TABLES: Record<Locale, () => Promise<TranslationTable>> = {
  de: () => import('@core/i18n/translations/de').then((m) => m.de as TranslationTable),
  en: () => import('@core/i18n/translations/en').then((m) => m.en as TranslationTable),
  es: () => import('@core/i18n/translations/es').then((m) => m.es as TranslationTable),
  it: () => import('@core/i18n/translations/it').then((m) => m.it as TranslationTable),
  fr: () => import('@core/i18n/translations/fr').then((m) => m.fr as TranslationTable),
  tr: () => import('@core/i18n/translations/tr').then((m) => m.tr as TranslationTable),
}

/** First variant of a text, trimmed; undefined when there is none. */
function first(value: TranslationValue | undefined | null): string | undefined {
  const text = (Array.isArray(value) ? value[0] : value) as string | undefined
  return text?.trim() || undefined
}

/** A UI text of the language (German where the language lacks the key, like the website). */
async function uiTranslator(lang: Locale) {
  const table = (await UI_TABLES[lang]()) as Record<string, TranslationValue>
  const fallback = lang === 'de' ? table : ((await UI_TABLES.de()) as Record<string, TranslationValue>)
  return (key: string) => first(table[key]) ?? first(fallback[key]) ?? ''
}

async function buildCards(lang: Locale): Promise<AppCard[]> {
  await loadTarotTranslations(lang)
  const table = getAllTranslations(lang)
  return tarotDeck.map((card): AppCard => {
    const t = table[card.id]
    const out: AppCard = {
      id: card.id,
      key: cardFileKey(card.id),
      name: t.name.trim(),
      arcana: card.suit === 'major' ? 'major' : 'minor',
      suit: card.suit === 'major' ? null : card.suit,
      number: card.number,
      image: cardImages[card.id],
      keywords: { upright: t.keywords.map((k) => k.trim()).filter(Boolean), reversed: reversedKeywords(lang, card.id) },
      meaning: { upright: first(t.upright) ?? '', reversed: first(t.reversed) ?? '' },
    }
    const yesNo = TAROT_YES_NO[card.id]
    if (yesNo) out.yesNo = yesNo
    const love = first(t.loveContext)
    const career = first(t.careerContext)
    const advice = first(t.advice)
    if (love) out.love = love
    if (career) out.career = career
    if (advice) out.advice = advice
    return out
  })
}

function appDiagram(diagram: Diagram): AppDiagram {
  return {
    width: diagram.width,
    height: diagram.height,
    card: diagram.card,
    slots: diagram.slots.map((s) => ({ x: s.x, y: s.y, rotation: s.crossing ? 90 : 0, optional: Boolean(s.optional), labelDx: s.labelDx ?? 0, labelDy: s.labelDy ?? 0 })),
  }
}

function spreadDetail(s: SpreadText): AppSpreadDetail {
  return {
    title: s.title,
    bestFor: s.bestFor,
    purpose: s.purpose,
    whenToUse: [...s.whenToUse],
    notFor: s.notFor,
    questions: [...s.questions],
    example: { question: s.example.question, steps: [...s.example.steps] },
    background: s.background ? { title: s.background.title, paragraphs: [...s.background.paragraphs] } : null,
    tips: s.tips ? { title: s.tips.title, items: [...s.tips.items] } : null,
    faq: (s.faq ?? []).map((f) => ({ question: f.question, answer: f.answer })),
    situation: s.situation ?? null,
  }
}

function buildNewYear(lang: Locale): AppNewYearSpread {
  const s = SPREADS_COPY[lang].spreads.newYear
  return {
    id: 'newYear',
    name: s.name,
    summary: s.summary,
    cardsLabel: s.cardsLabel,
    cardCount: NEW_YEAR_CARD_COUNT,
    access: 'free',
    categories: [...SPREAD_CATEGORIES.newYear],
    positionsIntro: s.positionsIntro,
    positions: s.positions.map((p, i) => ({ label: p.label, description: p.desc, optional: Boolean(DIAGRAMS.newYear.slots[i]?.optional) })),
    howTitle: s.howTitle,
    howSteps: [...s.howSteps],
    draw: { title: s.draw.title, intro: forApp(lang, s.draw.intro), drawMonths: s.draw.drawMonths, drawMotto: s.draw.drawMotto, mottoLabel: s.draw.mottoLabel, optional: s.draw.optional, reset: s.draw.reset },
    start: s.start,
    startNote: s.startNote,
    exampleIntro: s.exampleIntro,
    exampleCards: [...NEW_YEAR_EXAMPLE_CARDS],
    limitsTitle: s.limitsTitle,
    limits: [...s.limits],
    related: { title: s.related.title, yearCard: { ...s.related.yearCard }, rauhnaechte: s.related.rauhnaechte ? { ...s.related.rauhnaechte } : null },
    cta: { ...s.cta },
    detail: spreadDetail(s),
    diagram: appDiagram(DIAGRAMS.newYear),
  }
}

function buildSpreadsCopy(lang: Locale): AppSpreadsCopy {
  const c = SPREADS_COPY[lang]
  const h = c.hub
  return {
    nav: c.navSpreads,
    hub: {
      title: h.title,
      intro: h.intro,
      compareTitle: h.compareTitle,
      compareIntro: h.compareIntro,
      howTitle: h.howTitle,
      howParagraphs: [...h.howParagraphs],
      chooseTitle: h.chooseTitle,
      choose: h.choose.map((x) => ({ situation: x.situation, spread: x.spread })),
      faqTitle: h.faqTitle,
      faq: h.faq.map((f) => ({ question: f.question, answer: f.answer })),
      ctaTitle: h.ctaTitle,
      ctaText: h.ctaText,
      ctaButton: h.ctaButton,
    },
    page: { ...c.page },
    access: { ...c.access },
  }
}

/** Keys of the reading tool's step texts (ReadingTool.client.tsx), without the "reading." prefix. */
export const READING_FLOW_COPY_KEYS = [
  'chooseTheme', 'themeSubtitle', 'chooseSubtopic', 'yourQuestion', 'questionSubtitle', 'theme', 'questionPlaceholder', 'minChars',
  'personalization', 'personalizationSubtitle', 'profileSigns', 'useProfileSigns', 'useBirthdate', 'editAstroProfile', 'birthdate',
  'yourSign', 'yourMoonSign', 'birthdateNote', 'noProfileSigns', 'createAstroProfile',
  'perspective', 'perspectiveSubtitle', 'perspectiveNote',
  'layoutTitle', 'layoutSubtitle', 'layout.basicFree', 'layout.premium', 'layout.subscriptionOnly', 'layout.suggested', 'layout.premiumHint',
  'layout.subscriptionHint', 'premiumRequired', 'premiumLayoutHint', 'upgradeToPremium', 'subscriptionRequired', 'subscriptionLayoutHint',
  'upgradeToSubscription', 'ready', 'readySubtitle', 'readySubtitle5', 'readySubtitle10', 'readySubtitleCount', 'yourQuestionLabel',
  'cardCount', 'drawCards', 'shuffling', 'shufflingSubtitle', 'yourCards', 'allRevealed', 'clickToRevealSequential', 'revealPrevious',
  'clickToReveal', 'showInterpretation', 'back', 'next',
] as const

async function buildReadingFlow(lang: Locale): Promise<AppReadingFlow> {
  const t = await uiTranslator(lang)
  return {
    topics: TOPICS.map((topic) => ({
      id: topic.id,
      label: t(topicKey(topic.id)),
      suggestedLayout: suggestedLayout(topic.id),
      subtopics: topic.subtopics.map((id) => ({ id, label: t(subtopicKey(topic.id, id)), name: t(subtopicNameKey(topic.id, id)) })),
    })),
    perspectives: PERSPECTIVES.map((id) => ({
      id,
      label: t(`reading.perspective.${id}`),
      description: t(`reading.perspective.${id}Desc`),
      question: t(`reading.perspective.${id}Question`),
      snapshot: t(`reading.perspective.${id}Snapshot`),
    })),
    rules: { minQuestionLength: MIN_QUESTION_LENGTH, maxQuestionLength: MAX_QUESTION_LENGTH, reversedChance: REVERSED_CHANCE },
    copy: Object.fromEntries(READING_FLOW_COPY_KEYS.map((key) => [key, t(`reading.${key}`)])),
  }
}

async function buildSpreads(lang: Locale): Promise<AppSpread[]> {
  const t = await uiTranslator(lang)
  return LAYOUT_ORDER.map((id: LayoutType): AppSpread => {
    const layout = LAYOUTS[id]
    const level = layoutAccessLevel(id)
    return {
      id,
      name: t(`reading.layout.${id}`),
      description: t(`reading.layout.${id}Desc`),
      cardCount: layout.cardCount,
      access: level === 'free' ? 'free' : 'premium',
      subscriptionOnly: level === 'subscription',
      categories: [...SPREAD_CATEGORIES[id]],
      positions: layout.positions.map((position) => ({ id: position, label: t(positionLabelKey(position, id)), description: t(positionDescKey(position, id)) })),
      detail: spreadDetail(SPREADS_COPY[lang].spreads[id]),
      diagram: appDiagram(DIAGRAMS[id]),
      board: boardKind(id),
    }
  })
}

/** A short hash of the content: changes exactly when a text, image or rule changes. */
export function contentVersion(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16)
}

export async function buildAppContent(lang: Locale): Promise<AppContent> {
  const [cards, spreads, reading] = await Promise.all([buildCards(lang), buildSpreads(lang), buildReadingFlow(lang)])
  if (cards.length !== CARD_COUNT) throw new Error(`app content: ${cards.length} cards for ${lang}, expected ${CARD_COUNT}`)
  const body = { schema: APP_CONTENT_SCHEMA, lang, cards, spreads, newYearSpread: buildNewYear(lang), spreadsCopy: buildSpreadsCopy(lang), reading }
  return { version: contentVersion(body), ...body }
}
