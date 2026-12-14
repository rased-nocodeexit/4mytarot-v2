import { describe, expect, it } from 'vitest'
import { ARC_OFFSETS_REM, TREE_CELLS, TREE_ROWS, boardKind } from './board'
import { LAYOUTS } from './logic'

describe('card board while revealing', () => {
  it('gives the new shapes their own board and keeps the older layouts in rows', () => {
    expect(boardKind('basic')).toBe('row')
    expect(boardKind('celticCross10')).toBe('row')
    expect(boardKind('fourElements')).toBe('grid4')
    expect(boardKind('horseshoe')).toBe('arc')
    expect(boardKind('chakra')).toBe('column')
    expect(boardKind('treeOfLife')).toBe('tree')
    expect(boardKind('astroHouses')).toBe('houses')
  })

  it('has one arc offset per horseshoe card, symmetric, lowest in the middle', () => {
    expect(ARC_OFFSETS_REM).toHaveLength(LAYOUTS.horseshoe.cardCount)
    expect([...ARC_OFFSETS_REM].reverse()).toEqual([...ARC_OFFSETS_REM])
    expect(Math.max(...ARC_OFFSETS_REM)).toBe(ARC_OFFSETS_REM[3])
  })

  it('places the ten sephiroth on three pillars without overlaps', () => {
    expect(TREE_CELLS).toHaveLength(LAYOUTS.treeOfLife.cardCount)
    // Each card spans two half rows; no two cards of a pillar may share one.
    for (const column of [1, 2, 3]) {
      const rows = TREE_CELLS.filter(([c]) => c === column).flatMap(([, r]) => [r, r + 1])
      expect(new Set(rows).size, `pillar ${column}`).toBe(rows.length)
    }
    // Keter on top of the middle pillar, Malkuth at its foot, Chokmah right of Binah.
    expect(TREE_CELLS[0]).toEqual([2, 1])
    expect(TREE_CELLS[9][1] + 1).toBe(TREE_ROWS)
    expect(TREE_CELLS[1][0]).toBe(3)
    expect(TREE_CELLS[2][0]).toBe(1)
  })
})
