/**
 * Pure text and element rules of the reading result, shared by the website's result view
 * (ReadingResult.tsx, ResultSections.tsx) and the app's result endpoint
 * (src/features/app/readingResult.ts). No React, no browser APIs: covered by resultLogic.test.ts.
 */
import type { ChineseElement } from '@core/data/chineseZodiacSigns'
import type { ZodiacElement } from '@core/data/zodiacSigns'
import { getSuitFromId } from '@core/utils/cardEnergyAnalysis'
import { hashSeed, pickVariant, type Suit } from './logic'

/** A translation value as the tables hold it: one text or a list of variants. */
export type RawText = string | readonly string[] | undefined
export type RawLookup = (key: string) => unknown

/** `pick(key, salt)`: one variant of a list key, stable for this reading's seed (the key itself when missing). */
export function seededPicker(raw: RawLookup, seed: number) {
  return (key: string, salt = '') => {
    const value = raw(key)
    if (value === undefined) return key
    return pickVariant(value as string | readonly string[], hashSeed(`${seed}:${key}:${salt}`))
  }
}

export interface SummaryParts {
  intro: string
  middle: string
  end: string
  conclusion: string
}

/** The summary's four parts, all from the same style index (v1). Layouts with more than three cards use the 5-card texts. */
export function summaryParts(raw: RawLookup, cardCount: number, seed: number): SummaryParts {
  const five = cardCount > 3
  const lists = [
    raw(five ? 'legung.result.summaryIntro5Card' : 'legung.result.summaryIntro'),
    raw('legung.result.summaryMiddle'),
    raw('legung.result.summaryEnd'),
    raw(five ? 'legung.result.summaryConclusions5Card' : 'legung.result.summaryConclusions'),
  ].map((v) => (Array.isArray(v) ? (v as readonly string[]) : [String(v ?? '')]))
  const index = hashSeed(`${seed}:summary`) % Math.max(...lists.map((l) => l.length))
  const [intro, middle, end, conclusion] = lists.map((l) => l[index] ?? l[0] ?? '')
  return { intro, middle, end, conclusion }
}

export interface DecisionMirrorTexts {
  intro: string
  conclusion: string
  reflectionQuestion: string
}

/** Decision Mirror synthesis: variants by the sum of the card ids, exactly like v1. */
export function decisionMirrorTexts(raw: RawLookup, cardIds: readonly number[]): DecisionMirrorTexts {
  const sum = cardIds.reduce((s, id) => s + id, 0)
  const at = (key: string, offset: number) => pickVariant(raw(key) as RawText, sum + offset)
  return {
    intro: at('legung.result.decisionMirror.synthesis.intro', 0),
    conclusion: at('legung.result.decisionMirror.synthesis.conclusion', 1),
    reflectionQuestion: at('legung.result.decisionMirror.reflectionQuestions', 2),
  }
}

/** The framing line under each Decision Mirror card (translation key per position). */
export const DECISION_MIRROR_FRAME_KEYS: Record<string, string> = {
  chance: 'reading.decisionMirror.chanceFrame',
  risk: 'reading.decisionMirror.riskFrame',
  blockade: 'reading.decisionMirror.coreFrame',
}

/** "Mondzeichen (symbolisch)" → "Mondzeichen": the result badge drops the hint in every language. */
export const moonBadgeLabel = (label: string) => label.replace(/\s*\((symbolisch|symbolic|simbólico|symbolique|simbolico|sembolik)\)/, '')

// ---------------------------------------------------------------------------
// Chinese zodiac section: five-element rules (v1 ChineseZodiacSection)
// ---------------------------------------------------------------------------

export const SUIT_TO_CHINESE: Partial<Record<Suit, ChineseElement>> = { wands: 'fire', cups: 'water', swords: 'metal', pentacles: 'earth' }

export const ELEMENT_CYCLE: Record<ChineseElement, { supports: ChineseElement; weakens: ChineseElement }> = {
  wood: { supports: 'fire', weakens: 'earth' },
  fire: { supports: 'earth', weakens: 'metal' },
  earth: { supports: 'metal', weakens: 'water' },
  metal: { supports: 'water', weakens: 'wood' },
  water: { supports: 'wood', weakens: 'fire' },
}

export const WESTERN_TO_CHINESE: Record<ZodiacElement, ChineseElement> = { fire: 'fire', earth: 'earth', air: 'metal', water: 'water' }

export type EastWest = 'identical' | 'productive' | 'neutral' | 'conflicting'
export type CardSynergy = 'same' | 'supports' | 'supported' | 'weakens' | 'weakened'

export function eastWestHarmony(western: ZodiacElement, chinese: ChineseElement): EastWest {
  const mapped = WESTERN_TO_CHINESE[western]
  if (mapped === chinese) return 'identical'
  if (ELEMENT_CYCLE[mapped].supports === chinese || ELEMENT_CYCLE[chinese].supports === mapped) return 'productive'
  if (ELEMENT_CYCLE[mapped].weakens === chinese || ELEMENT_CYCLE[chinese].weakens === mapped) return 'conflicting'
  return 'neutral'
}

/** Dominant card element (≥ 40 % of the minor arcana) and how it relates to the sign's element. */
export function cardElementSynergy(userElement: ChineseElement, cardIds: number[]): { dominant: ChineseElement | null; synergy: CardSynergy | null } {
  const counts: Record<ChineseElement, number> = { fire: 0, water: 0, wood: 0, metal: 0, earth: 0 }
  for (const id of cardIds) {
    const element = SUIT_TO_CHINESE[(getSuitFromId(id) ?? 'major') as Suit]
    if (element) counts[element]++
  }
  let dominant: ChineseElement | null = null
  let max = 0
  for (const [element, count] of Object.entries(counts) as [ChineseElement, number][]) {
    if (count > max) {
      max = count
      dominant = element
    }
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  if (total === 0 || max < total * 0.4) dominant = null
  let synergy: CardSynergy | null = null
  if (dominant) {
    if (dominant === userElement) synergy = 'same'
    else if (ELEMENT_CYCLE[userElement].supports === dominant) synergy = 'supports'
    else if (ELEMENT_CYCLE[dominant].supports === userElement) synergy = 'supported'
    else if (ELEMENT_CYCLE[userElement].weakens === dominant) synergy = 'weakens'
    else if (ELEMENT_CYCLE[dominant].weakens === userElement) synergy = 'weakened'
  }
  return { dominant, synergy }
}

/** Symbols the website shows with the east-west harmony and the element synergy. */
export const EAST_WEST_SYMBOL: Record<EastWest, string> = { identical: '☯', productive: '⇄', conflicting: '⊘', neutral: '○' }
export const SYNERGY_SYMBOL: Record<CardSynergy, string> = { same: '=', supports: '→', supported: '←', weakens: '⊗', weakened: '⊘' }

/** Suit order of the distribution chart, and the emoji of the suit-energy impulse. */
export const SUIT_ORDER: Suit[] = ['major', 'wands', 'cups', 'swords', 'pentacles']
export const SUIT_ENERGY_EMOJI: Record<'cups' | 'wands' | 'swords' | 'pentacles', string> = { cups: '💧', wands: '🔥', swords: '⚔️', pentacles: '🌿' }
