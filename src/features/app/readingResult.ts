/**
 * The result of the main reading for the app (POST /api/app/v1/reading/result): every section
 * the website's result view (src/features/reading/ReadingResult.tsx, ResultSections.tsx) shows,
 * resolved into plain localized texts, built with the same rules and texts. The paid sections
 * are only filled in when the server decided the reading is unlocked (the website's unlock
 * bookkeeping, src/features/reading/unlock.ts); otherwise they are named in `locked`.
 *
 * Pure: the caller passes the translation lookup, the card tables, the access and the 3-month
 * perspective, so this runs in tests without a server.
 */
import { z } from 'zod'
import { getChineseZodiacByYear } from '@core/data/chineseZodiacSigns'
import { getSynergyProfile, signElements } from '@core/data/astroSynergy'
import { cardImages } from '@core/data/tarotCardImages'
import { getLocalizedSuitElement, getLocalizedSuitName } from '@core/data/tarotDeck'
import type { TarotCardTranslation } from '@core/data/tarotTranslations'
import { ZODIAC_SIGNS, type ZodiacElement } from '@core/data/zodiacSigns'
import { quoteText } from '@core/i18n/quotes'
import { calculateSuitDistribution, getCardEnergyImpulse, getSuitEnergyImpulse } from '@core/utils/cardEnergyAnalysis'
import type { DynamicPremiumContent } from '@core/utils/dynamicPremiumContent'
import { calculateCombinedHarmony } from '@core/utils/elementHarmony'
import { getZodiacSignFromDate } from '@core/utils/zodiacCalculator'
import {
  DECK_SIZE,
  LAYOUTS,
  MAX_CARD_COUNT,
  MAX_QUESTION_LENGTH,
  MIN_QUESTION_LENGTH,
  PERSPECTIVES,
  TOPICS,
  ZODIAC_KEYS,
  contextualMeaning,
  hashSeed,
  parseIsoDate,
  positionDescKey,
  positionLabelKey,
  resolveCardVariants,
  subtopicKey,
  suitOf,
  SUIT_ICONS,
  topicKey,
  topicTheme,
  zodiacContextField,
  type Access,
  type LayoutType,
  type Suit,
  type TopicId,
  type ZodiacKey,
} from '@/features/reading/logic'
import {
  DECISION_MIRROR_FRAME_KEYS,
  EAST_WEST_SYMBOL,
  SUIT_ENERGY_EMOJI,
  SUIT_ORDER,
  SYNERGY_SYMBOL,
  WESTERN_TO_CHINESE,
  cardElementSynergy,
  decisionMirrorTexts,
  eastWestHarmony,
  moonBadgeLabel,
  seededPicker,
  summaryParts,
  type CardSynergy,
  type EastWest,
} from '@/features/reading/resultLogic'
import { LOCALES, type Locale } from '@/routes/locales'

const LAYOUT_IDS = Object.keys(LAYOUTS) as [LayoutType, ...LayoutType[]]
const TOPIC_IDS = TOPICS.map((t) => t.id) as [TopicId, ...TopicId[]]

/** The drawn reading, as the website's reading tool holds it when the result opens. */
export const ReadingResultBody = z
  .object({
    /** Random per shown result (16–64 of A–Z a–z 0–9 _ -): a credit is used at most once per key. */
    key: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/),
    lang: z.enum(LOCALES),
    layout: z.enum(LAYOUT_IDS),
    cards: z
      .array(z.object({ id: z.number().int().min(0).max(DECK_SIZE - 1), reversed: z.boolean(), position: z.string().max(40) }))
      .min(1)
      .max(MAX_CARD_COUNT),
    topic: z.enum(TOPIC_IDS),
    subtopic: z.string().max(40).nullable(),
    question: z.string().trim().min(MIN_QUESTION_LENGTH).max(MAX_QUESTION_LENGTH),
    sun: z.enum(ZODIAC_KEYS).nullable(),
    moon: z.enum(ZODIAC_KEYS).nullable(),
    /** YYYY-MM-DD, for the Chinese zodiac section (the website: the reading's or the profile's birth date). */
    birthDate: z.string().nullable(),
    perspective: z.enum(PERSPECTIVES),
    /** Fixes every text variant of this result (the website: a random 0…10⁹ per draw). */
    seed: z.number().int().min(0).max(1_000_000_000),
  })
  .superRefine((body, ctx) => {
    const positions = LAYOUTS[body.layout].positions
    const ids = body.cards.map((c) => c.id)
    if (body.cards.length !== positions.length || body.cards.some((c, i) => c.position !== positions[i]) || new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['cards'], message: 'cards_do_not_match_layout' })
    }
    const topic = TOPICS.find((t) => t.id === body.topic)
    if (body.subtopic !== null && !(topic?.subtopics as readonly string[] | undefined)?.includes(body.subtopic)) {
      ctx.addIssue({ code: 'custom', path: ['subtopic'], message: 'unknown_subtopic' })
    }
    if (body.birthDate !== null && !parseIsoDate(body.birthDate)) ctx.addIssue({ code: 'custom', path: ['birthDate'], message: 'invalid_date' })
  })
export type ReadingResultInput = z.infer<typeof ReadingResultBody>

/** Section keys that can be locked (paid) in a result. */
export type LockedSection =
  | 'summary'
  | 'decisionMirror'
  | 'suitDistribution'
  | 'timePerspective'
  | 'actionSteps'
  | 'moonImpulse'
  | 'closingImpulse'
  | 'astroSynergy'
  | 'chineseZodiac'
  | 'elementHarmony'

interface Labeled {
  label: string
  text: string
}

export interface ResultCard {
  index: number
  position: string
  label: string
  description: string
  cardId: number
  name: string
  image: string
  reversed: boolean
  suit: Suit
  suitName: string
  element: string
  keywords: string[]
  meaning: string
  topic: Labeled
  /** Decision Mirror only: the framing line of the position. */
  frame: string | null
  impulse: Labeled
  /** Astro access only: the card's element harmony with the sun/moon sign. */
  harmony: { type: string; percentage: number; label: string; description: string } | null
}

export interface ReadingResult {
  lang: Locale
  layout: LayoutType
  topic: TopicId
  subtopic: string | null
  /** subscription / credit state the server decided for this reading. */
  access: Access
  /** True: the paid sections are included. */
  unlocked: boolean
  /** Paid sections left out of this answer (show the website's lock / teaser instead). */
  locked: LockedSection[]
  header: {
    title: string
    topicLabel: string
    subtopicLabel: string
    sun: { label: string; sign: ZodiacKey; name: string } | null
    moon: { label: string; sign: ZodiacKey; name: string; tooltip: string } | null
  }
  question: { title: string; text: string; quoted: string }
  zodiacContext: { title: string; subtitle: string; topic: Labeled; decision: Labeled } | null
  astroSynergy: {
    title: string
    subtitle: string
    sun: { label: string; sign: ZodiacKey; name: string; element: ZodiacElement }
    moon: { label: string; sign: ZodiacKey; name: string; element: ZodiacElement }
    dynamic: { key: string; label: string; name: string; text: string }
    elements: { key: ZodiacElement; name: string; text: string }[]
    tarotInfluence: Labeled
  } | null
  chineseZodiac: {
    title: string
    subtitle: string
    yinYang: { key: 'yin' | 'yang'; name: string }
    sign: { key: string; name: string; emoji: string; label: string }
    element: { key: string; name: string; label: string }
    impulse: Labeled
    eastWest: {
      title: string
      type: EastWest
      typeName: string
      symbol: string
      text: string
      western: { sign: string; name: string; symbol: string; element: { key: string; name: string } }
      chinese: { sign: string; name: string; emoji: string; element: { key: string; name: string } }
    } | null
    elementSynergy: {
      title: string
      type: CardSynergy
      symbol: string
      user: { key: string; name: string }
      dominant: { key: string; name: string }
      text: string
    } | null
  } | null
  cards: ResultCard[]
  summary: {
    title: string
    /** The website's paragraph, card names inline: "{intro} Name (Position) {middle} …". */
    text: string
    /** The closing line with the topic in quotes. */
    conclusion: string
    parts: { intro: string; middle: string; end: string; conclusion: string }
    cards: { cardId: number; name: string; reversed: boolean; label: string }[]
  } | null
  decisionMirror: { title: string; intro: string; conclusion: string; reflectionTitle: string; reflectionQuestion: string } | null
  suitDistribution: {
    title: string
    hint: string
    total: number
    dominant: Suit
    items: { suit: Suit; name: string; icon: string; count: number; percent: number }[]
  } | null
  timePerspective: { title: string; intro: string; months: Labeled[] } | null
  actionSteps: {
    title: string
    intro: string
    decisionStyle: { label: string; zodiacName: string; decisionStyle: string; applicationTip: string } | null
    items: { title: string; text: string }[]
  } | null
  moonImpulse: { title: string; text: string } | null
  closingImpulse: {
    title: string
    impulse: string
    energy: { type: 'positive' | 'challenging'; title: string; text: string }
    suitEnergy: { type: string; emoji: string; title: string; text: string } | null
    zodiac: { title: string; text: string } | null
    reminder: string
  } | null
  disclaimer: { title: string; text: string }
  /** The website's premium teaser and lock texts, for the locked sections. */
  teaser: { title: string; description: string; features: string[]; cta: string; note: string; locked: string; lockedReason: string }
  /** Ready for POST /api/readings (add `interpretationId` from the personal interpretation). */
  save: {
    topic: string
    subtopic: string | null
    question: string
    layout: LayoutType
    cards: { cardId: number; reversed: boolean; position: string }[]
    sunSign: ZodiacKey | null
    moonSign: ZodiacKey | null
  }
}

export interface ResultDeps {
  /** Translation lookup with German fallback (string or variant list). */
  raw: (key: string) => unknown
  /** All text variants of a card in the reading's language. */
  card: (id: number) => TarotCardTranslation
  access: Access
  unlocked: boolean
  /** 3-month perspective / action steps, generated by the unlock for premium layouts. */
  premium: DynamicPremiumContent | null
}

/** Deterministic random numbers in [0, 1) (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildReadingResult(input: ReadingResultInput, deps: ResultDeps): ReadingResult {
  const { lang: locale, layout, topic, sun, moon, seed } = input
  const { raw, access, unlocked, premium } = deps
  const t = (key: string) => {
    const value = raw(key)
    if (value === undefined) return key
    return Array.isArray(value) ? String(value[0] ?? key) : String(value)
  }
  const pick = seededPicker(raw, seed)
  const config = LAYOUTS[layout]
  const theme = topicTheme(topic)
  const label = (position: string) => t(positionLabelKey(position, layout))
  const topicLabel = t(topicKey(topic))
  const subtopicLabel = input.subtopic ? t(subtopicKey(topic, input.subtopic)) : ''

  // Card text variants: the website picks one per field at random when drawing; here they follow the seed.
  const random = seededRandom(hashSeed(`${seed}:cards`))
  const drawn = input.cards.map((c) => ({ ...c, suit: suitOf(c.id), text: resolveCardVariants(deps.card(c.id), random) }))
  const cardData = drawn.map((c) => ({ id: c.id, isReversed: c.reversed }))

  const locked: LockedSection[] = []
  const lockUnless = <T>(open: boolean, key: LockedSection, build: () => T): T | null => {
    if (open) return build()
    locked.push(key)
    return null
  }

  const sunName = sun ? t(`zodiac.${sun}`) : null
  const moonName = moon ? t(`zodiac.${moon}`) : null

  const context = sun ? zodiacContextField(topic) : null
  const zodiacContext =
    context && sun
      ? {
          title: t('zodiacContext.title'),
          subtitle: t('zodiacContext.subtitle'),
          topic: { label: t(context.labelKey), text: pick(`zodiacProfile.${sun}.${context.field}`) },
          decision: { label: t('zodiacContext.decisionStyle'), text: pick(`zodiacProfile.${sun}.decision`) },
        }
      : null

  const synergyProfile = sun && moon ? getSynergyProfile(sun, moon) : null
  const astroSynergy =
    sun && moon && synergyProfile
      ? lockUnless(access.astroAnalysis, 'astroSynergy', () => {
          const sunElement = signElements[sun] as ZodiacElement
          const moonElement = signElements[moon] as ZodiacElement
          const d = synergyProfile.dynamic
          return {
            title: t('astroSynergy.title'),
            subtitle: t('astroSynergy.subtitle'),
            sun: { label: t('astroSynergy.sunLabel'), sign: sun, name: t(`zodiac.${sun}`), element: sunElement },
            moon: { label: t('astroSynergy.moonLabel'), sign: moon, name: t(`zodiac.${moon}`), element: moonElement },
            dynamic: { key: d, label: t('astroSynergy.dynamicLabel'), name: t(`astroSynergy.dynamic.${d}`), text: pick(`astroSynergy.dynamicDesc.${d}`) },
            elements: [sunElement, moonElement].map((e) => ({ key: e, name: t(`astroSynergy.element.${e}`), text: t(`astroSynergy.elementInfluence.${e}`) })),
            tarotInfluence: { label: t('astroSynergy.tarotInfluenceLabel'), text: pick(`astroSynergy.tarotInfluence.${d}`) },
          }
        })
      : null

  const birth = parseIsoDate(input.birthDate)
  const chineseZodiac = birth
    ? lockUnless(access.astroAnalysis, 'chineseZodiac', () => {
        const chinese = getChineseZodiacByYear(birth.year)
        const western = ZODIAC_SIGNS.find((s) => s.key === getZodiacSignFromDate(new Date(birth.year, birth.month - 1, birth.day)))
        const { dominant, synergy } = cardElementSynergy(
          chinese.element,
          drawn.map((c) => c.id),
        )
        const eastWest = western ? eastWestHarmony(western.element, chinese.element) : null
        const elementName = (key: string) => t(`chineseZodiacSection.elements.${key}`)
        return {
          title: t('chineseZodiacSection.title'),
          subtitle: t('chineseZodiacSection.subtitle'),
          yinYang: { key: chinese.yinYang, name: chinese.yinYang === 'yin' ? t('chineseZodiac.yin') : t('chineseZodiac.yang') },
          sign: { key: chinese.key, name: t(`chineseZodiac.${chinese.key}`), emoji: chinese.emoji, label: t('chineseZodiacSection.yourSign') },
          element: { key: chinese.element, name: elementName(chinese.element), label: t('chineseZodiacSection.element') },
          impulse: { label: t('chineseZodiacSection.impulseLabel'), text: pick(`legung.result.chineseZodiac.${chinese.key}`) },
          eastWest:
            eastWest && western
              ? {
                  title: t('chineseZodiacSection.eastWest.title'),
                  type: eastWest,
                  typeName: t(`chineseZodiacSection.eastWest.types.${eastWest}`),
                  symbol: EAST_WEST_SYMBOL[eastWest],
                  text: t(`chineseZodiacSection.eastWest.messages.${eastWest}`),
                  western: {
                    sign: western.key,
                    name: t(`zodiac.${western.key}`),
                    symbol: western.symbol,
                    element: { key: WESTERN_TO_CHINESE[western.element], name: elementName(WESTERN_TO_CHINESE[western.element]) },
                  },
                  chinese: { sign: chinese.key, name: t(`chineseZodiac.${chinese.key}`), emoji: chinese.emoji, element: { key: chinese.element, name: elementName(chinese.element) } },
                }
              : null,
          elementSynergy:
            synergy && dominant
              ? {
                  title: t('chineseZodiacSection.elementSynergy.title'),
                  type: synergy,
                  symbol: SYNERGY_SYMBOL[synergy],
                  user: { key: chinese.element, name: elementName(chinese.element) },
                  dominant: { key: dominant, name: elementName(dominant) },
                  text: t(`chineseZodiacSection.elementSynergy.${synergy}`),
                }
              : null,
        }
      })
    : null

  if (!access.astroAnalysis && (sun || moon)) locked.push('elementHarmony')
  const cards: ResultCard[] = drawn.map((card, index) => {
    const harmony = access.astroAnalysis ? calculateCombinedHarmony(card.id, sun, moon) : null
    const frameKey = layout === 'decisionMirror' ? DECISION_MIRROR_FRAME_KEYS[card.position] : undefined
    return {
      index: index + 1,
      position: card.position,
      label: label(card.position),
      description: t(positionDescKey(card.position, layout)),
      cardId: card.id,
      name: card.text.name,
      image: cardImages[card.id],
      reversed: card.reversed,
      suit: card.suit,
      suitName: getLocalizedSuitName(card.suit, locale),
      element: getLocalizedSuitElement(card.suit, locale),
      keywords: card.text.keywords,
      meaning: card.reversed ? card.text.reversed : card.text.upright,
      topic: { label: t('legung.result.toYourTopic'), text: contextualMeaning(card.text, topic, card.reversed) },
      frame: frameKey ? pick(frameKey) : null,
      impulse: { label: t('legung.result.impulse'), text: card.text.advice },
      harmony: harmony
        ? {
            type: harmony.harmonyType,
            percentage: harmony.percentage,
            label: t(`dailyFusion.harmony.${harmony.harmonyType}`),
            description: t(`dailyFusion.harmonyDescription.${harmony.harmonyType}`),
          }
        : null,
    }
  })

  const reversedLabel = t('legung.result.reversed')
  const summaryCard = (i: number, fallback: string) => {
    const card = drawn[i]
    return {
      cardId: card?.id ?? -1,
      name: card?.text.name ?? '',
      reversed: card?.reversed ?? false,
      label: label(card?.position ?? fallback),
      inline: `${card?.text.name ?? ''}${card?.reversed ? ` (${reversedLabel})` : ''} (${label(card?.position ?? fallback)})`,
    }
  }

  const summary =
    layout === 'decisionMirror'
      ? null
      : lockUnless(unlocked, 'summary', () => {
          const parts = summaryParts(raw, drawn.length, seed, locale)
          const used = [summaryCard(0, 'past'), summaryCard(1, 'present'), summaryCard(2, 'future')]
          return {
            title: t('legung.result.summary'),
            text: `${parts.intro} ${used[0].inline} ${parts.middle} ${used[1].inline} ${parts.end} ${used[2].inline}.`,
            conclusion: `${parts.conclusion} ${quoteText(locale, topicLabel)}.`,
            parts,
            cards: used.filter((c) => c.cardId >= 0).map((c) => ({ cardId: c.cardId, name: c.name, reversed: c.reversed, label: c.label })),
          }
        })

  const decisionMirror =
    layout === 'decisionMirror'
      ? lockUnless(unlocked, 'decisionMirror', () => {
          const texts = decisionMirrorTexts(
            raw,
            drawn.map((c) => c.id),
          )
          return {
            title: t('legung.result.decisionMirror.synthesis.title'),
            intro: texts.intro,
            conclusion: texts.conclusion,
            reflectionTitle: t('legung.result.decisionMirror.reflectionQuestion.title'),
            reflectionQuestion: quoteText(locale, texts.reflectionQuestion),
          }
        })
      : null

  const distribution = calculateSuitDistribution(cardData)
  const suitDistribution = lockUnless(unlocked, 'suitDistribution', () => {
    const items = SUIT_ORDER.filter((suit) => distribution[suit] > 0).map((suit) => ({
      suit,
      name: t(`legung.suit.${suit}`),
      icon: SUIT_ICONS[suit],
      count: distribution[suit],
      percent: Math.round((distribution[suit] / drawn.length) * 100),
    }))
    const dominant = items.reduce((a, b) => (a.count >= b.count ? a : b))
    return { title: t('legung.result.suitDistribution.title'), hint: t('legung.result.suitDistribution.hint'), total: drawn.length, dominant: dominant.suit, items }
  })

  // 3-month perspective and action steps: premium layouts, generated by the unlock, astro access (website rule).
  const dynamic = config.isPremium && access.astroAnalysis && unlocked ? premium : null
  let timePerspective: ReadingResult['timePerspective'] = null
  let actionSteps: ReadingResult['actionSteps'] = null
  if (config.isPremium) {
    if (dynamic) {
      timePerspective = {
        title: t('legung.result.timePerspective.title'),
        intro: t('legung.result.timePerspective.intro'),
        months: (['month1', 'month2', 'month3'] as const).map((m) => ({ label: t(`legung.result.timePerspective.${m}`), text: dynamic.timePerspective[m] })),
      }
      const style = dynamic.decisionStyleHighlight
      actionSteps = {
        title: t('legung.result.actionRecommendations.title'),
        intro: t('legung.result.actionRecommendations.intro'),
        decisionStyle: style
          ? { label: t('legung.result.decisionStyle.label'), zodiacName: style.zodiacName, decisionStyle: style.decisionStyle, applicationTip: style.applicationTip }
          : null,
        items: (['action1', 'action2', 'action3'] as const).map((a) => ({ ...dynamic.actionRecommendations[a] })),
      }
    } else {
      locked.push('timePerspective', 'actionSteps')
    }
  }

  const moonImpulse = moon
    ? lockUnless(unlocked, 'moonImpulse', () => ({ title: t('legung.result.moonImpulseTitle'), text: pick(`legung.result.moonImpulse.${moon}`) }))
    : null

  const closingImpulse = lockUnless(unlocked, 'closingImpulse', () => {
    const energy = getCardEnergyImpulse(cardData, (type) => (raw(`legung.result.closingImpulse.${type}`) as string | string[]) ?? '')
    const suitEnergy = getSuitEnergyImpulse(cardData, (type) => (raw(`legung.result.closingImpulse.suitEnergy.${type}`) as string | string[]) ?? '')
    return {
      title: t('legung.result.closingImpulse.title'),
      impulse: quoteText(locale, pick(`legung.result.closingImpulse.${theme}`)),
      energy: { type: energy.cardEnergyType, title: t('legung.result.closingImpulse.energyTitle'), text: energy.cardEnergyImpulseText },
      suitEnergy: suitEnergy
        ? {
            type: suitEnergy.suitEnergyType,
            emoji: SUIT_ENERGY_EMOJI[suitEnergy.suitEnergyType as 'cups'] ?? '',
            title: t('legung.result.closingImpulse.suitEnergyTitle'),
            text: suitEnergy.suitEnergyImpulseText,
          }
        : null,
      zodiac: sun ? { title: t('legung.result.closingImpulse.zodiacTitle'), text: pick(`legung.result.closingImpulse.zodiac.${sun}`) } : null,
      reminder: t('legung.result.closingImpulse.reminder'),
    }
  })

  return {
    lang: locale,
    layout,
    topic,
    subtopic: input.subtopic,
    access,
    unlocked,
    locked,
    header: {
      title: t('legung.result.title'),
      topicLabel,
      subtopicLabel,
      sun: sun && sunName ? { label: t('legung.result.personalizedFor'), sign: sun, name: sunName } : null,
      moon: moon && moonName ? { label: moonBadgeLabel(t('legung.result.moonSign')), sign: moon, name: moonName, tooltip: t('legung.result.moonSignTooltip') } : null,
    },
    question: { title: t('legung.result.yourQuestion'), text: input.question, quoted: quoteText(locale, input.question) },
    zodiacContext,
    astroSynergy,
    chineseZodiac,
    cards,
    summary,
    decisionMirror,
    suitDistribution,
    timePerspective,
    actionSteps,
    moonImpulse,
    closingImpulse,
    disclaimer: { title: t('legung.result.disclaimerTitle'), text: t('legung.result.disclaimerText') },
    teaser: {
      title: t('reading.premiumTeaser.title'),
      description: t('reading.premiumTeaser.description'),
      features: [t('reading.premiumTeaser.feature1'), t('reading.premiumTeaser.feature2'), t('reading.premiumTeaser.feature3')],
      cta: t('reading.premiumTeaser.cta'),
      note: t('reading.premiumTeaser.note'),
      locked: t('reading.premiumTeaser.locked'),
      lockedReason: t('reading.premiumTeaser.lockedReason'),
    },
    save: {
      topic: topicLabel,
      subtopic: subtopicLabel || null,
      question: input.question,
      layout,
      cards: input.cards.map((c) => ({ cardId: c.id, reversed: c.reversed, position: c.position })),
      sunSign: sun,
      moonSign: moon,
    },
  }
}
