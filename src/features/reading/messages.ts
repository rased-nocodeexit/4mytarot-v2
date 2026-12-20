/**
 * Which translation keys each tarot island needs. Small sets go into the page HTML via
 * <I18nProvider>; the large result texts (closing impulses, moon impulses, zodiac
 * profiles: ~200 KB in German) are fetched with fetchToolMessages() only once a reading
 * is actually drawn, so the page stays light.
 */
import { CHINESE_KEYS, TOPICS, ZODIAC_KEYS } from './logic'

const zodiacNames = ZODIAC_KEYS.map((k) => `zodiac.${k}`)
/** Short topic names (`topics.love` …) for the topic tiles and chips of the reading. */
const topicNames = TOPICS.map((x) => `topics.${x.id}`)
const chineseNames = [...CHINESE_KEYS.map((k) => `chineseZodiac.${k}`), 'chineseZodiac.yin', 'chineseZodiac.yang']

export const AGE_GATE_KEYS = ['ageGate.', 'common.cancel', 'common.confirm']

/** Steps 1-7 of the main reading. */
export const READING_FLOW_KEYS = [
  'reading.',
  ...topicNames,
  'legung.position.',
  'legung.cardBack',
  'legung.result.reversed',
  'astroProfile.sunSign',
  'astroProfile.moonSign',
  'common.retry',
  'common.error',
  'common.step',
  'common.of',
  'common.close',
  ...zodiacNames,
  ...AGE_GATE_KEYS,
]

export const FIRST_CARD_KEYS = [
  'freeFlow.intro.',
  'freeFlow.topic.',
  'freeFlow.astro.',
  'freeFlow.reveal.title',
  'freeFlow.reveal.cta',
  'freeFlow.reveal.elementSynergy.',
  'freeFlow.reveal.zodiacImpulse.title',
  'freeFlow.reveal.chineseZodiac.title',
  'freeFlow.upgrade.',
  'freeFlow.reversed',
  'alt.tarotCardBack',
  'dailyCard.clickToReveal',
  'common.retry',
  'common.error',
  ...zodiacNames,
  ...chineseNames,
]

export const DAILY_CARD_KEYS = [
  'dailyCard.',
  'legung.cardBack',
  'legung.result.reversed',
  'common.retry',
  'common.error',
  ...AGE_GATE_KEYS,
]

export const QUICK_DRAW_KEYS = [
  'legung.position.past',
  'legung.position.present',
  'legung.position.future',
  'legung.cardBack',
  'legung.result.reversed',
  'common.retry',
  'common.error',
  ...AGE_GATE_KEYS,
]

/** Lazily fetched groups (see actions.ts). */
export const MESSAGE_GROUPS = {
  readingResult: [
    'legung.',
    'zodiacProfile.',
    'zodiacContext.',
    'astroSynergy.',
    'chineseZodiacSection.',
    'tarotResult.',
    'pdf.',
    'dailyFusion.harmony',
    ...chineseNames,
  ],
  firstCardReveal: ['freeFlow.reveal.zodiacImpulse.', 'freeFlow.reveal.chineseZodiac.'],
} as const

/**
 * The paid texts of a reading result (summary, Decision Mirror synthesis, moon and closing
 * impulses). They are left out of the public `readingResult` group and only sent by
 * POST /api/readings/unlock to an account whose access covers them. Titles stay public:
 * locked sections show them over a placeholder.
 */
export const PREMIUM_RESULT_PREFIXES = [
  'legung.result.summaryIntro',
  'legung.result.summaryMiddle',
  'legung.result.summaryEnd',
  'legung.result.summaryConclusion',
  'legung.result.summaryText',
  'legung.result.decisionMirror.synthesis.intro',
  'legung.result.decisionMirror.synthesis.conclusion',
  'legung.result.decisionMirror.reflectionQuestions',
  'legung.result.moonImpulse.',
  'legung.result.closingImpulse.general',
  'legung.result.closingImpulse.love',
  'legung.result.closingImpulse.career',
  'legung.result.closingImpulse.spirituality',
  'legung.result.closingImpulse.zodiac.',
  'legung.result.closingImpulse.positive',
  'legung.result.closingImpulse.challenging',
  'legung.result.closingImpulse.suitEnergy.',
] as const

export const isPremiumResultKey = (key: string) => PREMIUM_RESULT_PREFIXES.some((p) => key === p || key.startsWith(p))

export type MessageGroup = keyof typeof MESSAGE_GROUPS
export const isMessageGroup = (value: unknown): value is MessageGroup =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(MESSAGE_GROUPS, value)
