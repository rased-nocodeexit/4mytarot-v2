/**
 * Pure data of the spreads library: the order of the spreads, their access level (from the
 * reading tool's LAYOUTS, never duplicated), the start link into the tool and the diagram
 * geometry. The New Year spread is not a tool layout: its 12 + 1 cards are drawn on its own
 * page, free of charge. No React; covered by logic.test.ts.
 */
import { LAYOUTS, isLayoutType, type LayoutType } from '@/features/reading/logic'
import { SPREADS, SPREAD_SLUGS, spreadFromSlug, type Spread } from '@/routes/calendar'

/** Spreads that are not reading-tool layouts (drawn on their own page). */
export type PageSpread = Exclude<Spread, LayoutType>

/** The spreads in the order the tool lists them, then the page-only spreads. */
export const SPREAD_ORDER: readonly Spread[] = [...(Object.keys(LAYOUTS) as LayoutType[]), 'newYear']

/** True for the spreads the reading tool lays (positions and names come from its translations). */
export const isToolSpread = (id: Spread): id is LayoutType => isLayoutType(id)

/** New Year spread: one card per month and the optional motto card in the centre. */
export const NEW_YEAR_CARD_COUNT = 13

export function spreadCardCount(id: Spread): number {
  return isToolSpread(id) ? LAYOUTS[id].cardCount : NEW_YEAR_CARD_COUNT
}

export type SpreadAccess = 'free' | 'premium' | 'subscription'

export function spreadAccess(id: Spread): SpreadAccess {
  if (!isToolSpread(id)) return 'free'
  const cfg = LAYOUTS[id]
  if (cfg.isSubscriptionOnly) return 'subscription'
  return cfg.isPremium ? 'premium' : 'free'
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

export const DIAGRAMS: Record<Spread, Diagram> = { ...TOOL_DIAGRAMS, newYear: yearWheel() }
