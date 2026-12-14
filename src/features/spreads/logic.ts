/**
 * Pure data of the spreads library: the order of the spreads, their access level (from the
 * reading tool's LAYOUTS, never duplicated), the start link into the tool and the diagram
 * geometry. The New Year spread is not a tool layout: its 12 + 1 cards are drawn on its own
 * page, free of charge. No React; covered by logic.test.ts.
 */
import { LAYOUTS, LAYOUT_ORDER, isLayoutType, layoutAccessLevel, type LayoutType } from '@/features/reading/logic'
import { SPREADS, SPREAD_SLUGS, spreadFromSlug, type Spread } from '@/routes/calendar'

/** Spreads that are not reading-tool layouts (drawn on their own page). */
export type PageSpread = Exclude<Spread, LayoutType>

/** The spreads in the order the tool lists them, then the page-only spreads. */
export const SPREAD_ORDER: readonly Spread[] = [...LAYOUT_ORDER, 'newYear']

/**
 * The spreads added 2026-12-14. Their page copy lives in ./addedCopy (de and en written, the
 * other languages drafts until their copy is written).
 */
export const ADDED_SPREADS = ['fourElements', 'dreamInterpretation', 'horseshoe', 'chakra', 'shadowWork', 'careerGuidance', 'treeOfLife', 'astroHouses'] as const
export type AddedSpread = (typeof ADDED_SPREADS)[number]
export const isAddedSpread = (id: Spread): id is AddedSpread => (ADDED_SPREADS as readonly string[]).includes(id)

/** True for the spreads the reading tool lays (positions and names come from its translations). */
export const isToolSpread = (id: Spread): id is LayoutType => isLayoutType(id)

/** New Year spread: one card per month and the optional motto card in the centre. */
export const NEW_YEAR_CARD_COUNT = 13

export function spreadCardCount(id: Spread): number {
  return isToolSpread(id) ? LAYOUTS[id].cardCount : NEW_YEAR_CARD_COUNT
}

export type SpreadAccess = 'free' | 'premium' | 'subscription'

export function spreadAccess(id: Spread): SpreadAccess {
  return isToolSpread(id) ? layoutAccessLevel(id) : 'free'
}

/** `/de/legung/?layout=celticCross` — the reading tool with this spread preselected. */
export function startHref(readingHref: string, id: LayoutType): string {
  return `${readingHref}?layout=${encodeURIComponent(id)}`
}

/** The app folder's [spread] param is the English slug (internalPath builds with 'en'). */
export function spreadFromParam(param: string): Spread | null {
  return spreadFromSlug('en', param)
}

export function spreadParams(): { spread: string }[] {
  return SPREADS.map((spread) => ({ spread: SPREAD_SLUGS.en[spread] }))
}

// ---------------------------------------------------------------------------
// Diagram geometry
// ---------------------------------------------------------------------------

export interface DiagramSlot {
  /** Centre of the card in diagram units. */
  x: number
  y: number
  /** Laid across the previous card (Celtic Cross position 2). */
  crossing?: boolean
  /** An optional card (New Year spread: the motto in the centre), drawn with a dashed edge. */
  optional?: boolean
  /** Offset of the number badge from the card centre. */
  labelDx?: number
  labelDy?: number
}

export interface Diagram {
  /** Box size in units (the box keeps this aspect ratio). */
  width: number
  height: number
  /** Card width in units (cards are 2:3). */
  card: number
  /** One slot per position, in the layout's position order. */
  slots: DiagramSlot[]
}

const TOOL_DIAGRAMS: Record<LayoutType, Diagram> = {
  basic: {
    width: 100,
    height: 44,
    card: 20,
    slots: [
      { x: 26, y: 22 },
      { x: 50, y: 22 },
      { x: 74, y: 22 },
    ],
  },
  loveCross: {
    width: 100,
    height: 84,
    card: 16,
    slots: [
      { x: 31, y: 42 },
      { x: 69, y: 42 },
      { x: 50, y: 42 },
      { x: 50, y: 69 },
      { x: 50, y: 15 },
    ],
  },
  celticCross: {
    width: 100,
    height: 84,
    card: 16,
    slots: [
      { x: 56, y: 42, labelDy: -9 },
      { x: 56, y: 42, crossing: true, labelDx: 8 },
      { x: 56, y: 69 },
      { x: 32, y: 42 },
      { x: 56, y: 15 },
    ],
  },
  celticCross10: {
    width: 100,
    height: 85,
    card: 12,
    slots: [
      { x: 38, y: 42.5, labelDy: -7 },
      { x: 38, y: 42.5, crossing: true, labelDx: 6 },
      { x: 38, y: 63.5 },
      { x: 20, y: 42.5 },
      { x: 38, y: 21.5 },
      { x: 56, y: 42.5 },
      { x: 82, y: 72.5 },
      { x: 82, y: 52.5 },
      { x: 82, y: 32.5 },
      { x: 82, y: 12.5 },
    ],
  },
  decisionMirror: {
    width: 100,
    height: 52,
    card: 20,
    slots: [
      { x: 26, y: 32 },
      { x: 74, y: 32 },
      { x: 50, y: 20 },
    ],
  },
  /** A diamond: fire at the top, water to the right, air to the left, earth at the bottom. */
  fourElements: {
    width: 100,
    height: 84,
    card: 16,
    slots: [
      { x: 50, y: 14 },
      { x: 74, y: 42 },
      { x: 26, y: 42 },
      { x: 50, y: 70 },
    ],
  },
  /** Three cards in a gentle arc, the dream's message raised in the middle. */
  dreamInterpretation: {
    width: 100,
    height: 50,
    card: 18,
    slots: [
      { x: 26, y: 28 },
      { x: 50, y: 22 },
      { x: 74, y: 28 },
    ],
  },
  horseshoe: horseshoe(),
  /** A rising zigzag from the root at the bottom to the crown at the top. */
  chakra: {
    width: 100,
    height: 84,
    card: 12,
    slots: Array.from({ length: 7 }, (_, i) => ({ x: i % 2 === 0 ? 40 : 60, y: 72 - i * 10 })),
  },
  /** Situation in the middle, origin and trigger at the sides, the gift above, integration below. */
  shadowWork: {
    width: 100,
    height: 84,
    card: 16,
    slots: [
      { x: 50, y: 42 },
      { x: 26, y: 42 },
      { x: 74, y: 42 },
      { x: 50, y: 14 },
      { x: 50, y: 70 },
    ],
  },
  /** A rising line: where you stand, then up the steps to the next one. */
  careerGuidance: {
    width: 100,
    height: 60,
    card: 14,
    slots: [
      { x: 14, y: 44 },
      { x: 32, y: 38 },
      { x: 50, y: 32 },
      { x: 68, y: 26 },
      { x: 86, y: 18 },
    ],
  },
  /**
   * The classic Tree of Life seen from the front: the middle pillar (Keter, Tiphareth, Yesod,
   * Malkuth), the pillar of mercy on the right (Chokmah, Chesed, Netzach) and of severity on
   * the left (Binah, Geburah, Hod).
   */
  treeOfLife: {
    width: 100,
    height: 100,
    card: 10,
    slots: [
      { x: 50, y: 8 },
      { x: 74, y: 23 },
      { x: 26, y: 23 },
      { x: 74, y: 41 },
      { x: 26, y: 41 },
      { x: 50, y: 52 },
      { x: 74, y: 63 },
      { x: 26, y: 63 },
      { x: 50, y: 75 },
      { x: 50, y: 92 },
    ],
  },
  astroHouses: houseWheel(),
}

/**
 * New Year spread: the twelve months in a ring read like a clock face (January at one o'clock,
 * December at twelve), the motto card in the centre.
 */
function yearWheel(): Diagram {
  const months = Array.from({ length: 12 }, (_, i) => {
    const angle = ((i + 1) * Math.PI) / 6
    return { x: Math.round((50 + 38 * Math.sin(angle)) * 10) / 10, y: Math.round((50 - 38 * Math.cos(angle)) * 10) / 10 }
  })
  return { width: 100, height: 100, card: 11, slots: [...months, { x: 50, y: 50, optional: true }] }
}

/** Horseshoe: seven cards in a U, the first and the last at the top. */
function horseshoe(): Diagram {
  const ys = [12, 28, 42, 50, 42, 28, 12]
  return { width: 100, height: 64, card: 11, slots: ys.map((y, i) => ({ x: 8 + i * 14, y })) }
}

/**
 * Astrological houses: the wheel of a horoscope chart. The first house lies just below the
 * ascendant (nine o'clock) and the houses run counter-clockwise, so houses 1–6 fill the lower
 * half and the tenth sits next to the top (the midheaven).
 */
function houseWheel(): Diagram {
  const slots = Array.from({ length: 12 }, (_, i) => {
    const angle = ((255 - i * 30) * Math.PI) / 180
    return { x: Math.round((50 + 38 * Math.sin(angle)) * 10) / 10, y: Math.round((50 - 38 * Math.cos(angle)) * 10) / 10 }
  })
  return { width: 100, height: 100, card: 11, slots }
}

export const DIAGRAMS: Record<Spread, Diagram> = { ...TOOL_DIAGRAMS, newYear: yearWheel() }
