/**
 * How the drawn cards are laid out while they are revealed (step 7 of the reading). Pure data:
 * the tool turns it into classes and inline grid positions; covered by board.test.ts.
 *
 *   row     the older layouts: three per row on phones, five per row from md (3, 5, 10 cards)
 *   grid4   four cards: two by two on phones, one row from sm (Four Elements)
 *   arc     seven cards in a U from md, three per row on phones (Horseshoe)
 *   column  one card above the other, the first at the bottom (Chakra: root up to crown)
 *   tree    the ten sephiroth of the Tree of Life on three pillars, on every screen size
 *   houses  twelve cards: 3 × 4 on phones, 4 × 3 from md, 6 × 2 from lg (Astrological Houses)
 */
import type { LayoutType } from './logic'

export type BoardKind = 'row' | 'grid4' | 'arc' | 'column' | 'tree' | 'houses'

const BOARDS: Partial<Record<LayoutType, BoardKind>> = {
  fourElements: 'grid4',
  horseshoe: 'arc',
  chakra: 'column',
  treeOfLife: 'tree',
  astroHouses: 'houses',
}

export const boardKind = (layout: LayoutType): BoardKind => BOARDS[layout] ?? 'row'

/** Horseshoe: how far each card sits below the first (rem, from md): a U, the obstacle at the bottom. */
export const ARC_OFFSETS_REM = [0, 2.5, 4.75, 5.75, 4.75, 2.5, 0] as const

/**
 * Tree of Life on a three-column grid of half rows (each card spans two): [column, first row] per
 * position, in the layout's order (Keter … Malkuth). Column 1 is the pillar of severity (Binah,
 * Geburah, Hod), 2 the middle pillar, 3 the pillar of mercy (Chokmah, Chesed, Netzach).
 */
export const TREE_CELLS: readonly (readonly [column: 1 | 2 | 3, row: number])[] = [
  [2, 1],
  [3, 2],
  [1, 2],
  [3, 4],
  [1, 4],
  [2, 5],
  [3, 7],
  [1, 7],
  [2, 8],
  [2, 10],
]

/** Half rows the tree needs (the last card starts at 10 and spans two). */
export const TREE_ROWS = Math.max(...TREE_CELLS.map(([, row]) => row)) + 1
