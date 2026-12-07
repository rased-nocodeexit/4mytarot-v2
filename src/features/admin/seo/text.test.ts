import { describe, expect, it } from 'vitest'
import { META_MAX, cardGroup, changedFields, clampMeta, missingModules, sameValue, splitLines, toStringList, wordCount } from './text'

describe('lists', () => {
  it('splitLines trims and drops empty lines', () => {
    expect(splitLines(' a \r\n\n b\n  ')).toEqual(['a', 'b'])
  })
  it('toStringList keeps strings and numbers only', () => {
    expect(toStringList([' x ', 3, null, {}, ''])).toEqual(['x', '3'])
    expect(toStringList('nope')).toEqual([])
  })
})

describe('clampMeta', () => {
  it('returns null for empty input and collapses whitespace', () => {
    expect(clampMeta('   ')).toBeNull()
    expect(clampMeta(null)).toBeNull()
    expect(clampMeta(' a   b ')).toBe('a b')
  })
  it('cuts long text at a word boundary within the limit', () => {
    const long = 'Wort '.repeat(60)
    const out = clampMeta(long)!
    expect(out.length).toBeLessThanOrEqual(META_MAX)
    expect(out.endsWith('…')).toBe(true)
    expect(out).not.toContain('Wo…')
  })
})

describe('changedFields / sameValue', () => {
  it('compares nested arrays and objects', () => {
    expect(sameValue([{ a: 1 }], [{ a: 1 }])).toBe(true)
    expect(sameValue([{ a: 1 }], [{ a: 2 }])).toBe(false)
    expect(sameValue(null, undefined)).toBe(true)
  })
  it('lists only the keys that differ', () => {
    const prev = { title: 'A', keywords: ['x'], content: 'c' }
    expect(changedFields(prev, { title: 'A', keywords: ['x', 'y'], content: 'c' })).toEqual(['keywords'])
    expect(changedFields(prev, { title: 'A' })).toEqual([])
  })
})

describe('missingModules', () => {
  it('flags any empty module', () => {
    const full = { reflectionQuestions: ['q'], notMeanings: ['n'], lifeSituations: ['l'], cardCombinations: [{}] }
    expect(missingModules(full)).toBe(false)
    expect(missingModules({ ...full, cardCombinations: [] })).toBe(true)
    expect(missingModules({ ...full, notMeanings: null })).toBe(true)
  })
})

describe('misc', () => {
  it('wordCount', () => {
    expect(wordCount(' one  two\nthree ')).toBe(3)
    expect(wordCount(null)).toBe(0)
  })
  it('cardGroup follows the v1 id ranges', () => {
    expect([0, 21, 22, 35, 36, 49, 50, 63, 64, 77].map(cardGroup)).toEqual([
      'major', 'major', 'wands', 'wands', 'cups', 'cups', 'swords', 'swords', 'pentacles', 'pentacles',
    ])
  })
})
