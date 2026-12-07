import { describe, expect, it } from 'vitest'
import { LAYOUTS, isLayoutType, layoutFromSearch } from './logic'

describe('layoutFromSearch (?layout= preselection)', () => {
  it('reads every known layout id', () => {
    for (const id of Object.keys(LAYOUTS)) {
      expect(layoutFromSearch(`?layout=${id}`)).toBe(id)
      expect(layoutFromSearch(new URLSearchParams({ layout: id }))).toBe(id)
    }
  })

  it('ignores a missing, empty or unknown parameter', () => {
    expect(layoutFromSearch(undefined)).toBeNull()
    expect(layoutFromSearch(null)).toBeNull()
    expect(layoutFromSearch('')).toBeNull()
    expect(layoutFromSearch('?topic=love')).toBeNull()
    expect(layoutFromSearch('?layout=')).toBeNull()
    expect(layoutFromSearch('?layout=celtic-cross')).toBeNull()
    expect(layoutFromSearch('?layout=CelticCross')).toBeNull()
  })

  it('does not accept prototype keys', () => {
    expect(layoutFromSearch('?layout=toString')).toBeNull()
    expect(layoutFromSearch('?layout=__proto__')).toBeNull()
    expect(isLayoutType('constructor')).toBe(false)
  })

  it('works with other parameters and without the leading "?"', () => {
    expect(layoutFromSearch('?utm_source=x&layout=loveCross')).toBe('loveCross')
    expect(layoutFromSearch('layout=decisionMirror')).toBe('decisionMirror')
    expect(layoutFromSearch('?layout=%20basic%20')).toBe('basic')
  })
})
