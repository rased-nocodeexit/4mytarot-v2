import { describe, expect, it } from 'vitest'
import { getChineseCompatibilityDetail } from '@core/data/chineseZodiacCompatibility'
import { getCompatibilityDetail } from '@core/data/zodiacCompatibility'
import {
  chineseSignForYear,
  combinedScore,
  getMoonCompatibilityDetail,
  getMoonDynamicsKey,
  isChineseKey,
  isWesternKey,
  parseIsoDate,
  signsForBirth,
  tipKeyFor,
  v1Title,
} from './logic'

describe('comparison logic', () => {
  it('parses ISO dates as local calendar days', () => {
    const d = parseIsoDate('1990-03-21')!
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([1990, 2, 21])
    expect(parseIsoDate('21.03.1990')).toBeNull()
  })

  it('derives sun sign and Chinese animal from the birth date', () => {
    const s = signsForBirth('1990-03-21', '')!
    expect(s.sunSign).toBe('aries')
    expect(s.chineseSign).toBe('horse')
    expect(s.moonIsExact).toBe(false)
    expect(signsForBirth('1990-03-21', '14:30')!.moonIsExact).toBe(true)
    // 1 January stays in that year (v1 parsed UTC and could slip to the previous one).
    expect(signsForBirth('2000-01-01', '')!.chineseSign).toBe('dragon')
  })

  it('validates birth years like v1 (1900 … current year)', () => {
    expect(chineseSignForYear('1899', 2026)).toBeNull()
    expect(chineseSignForYear('2027', 2026)).toBeNull()
    expect(chineseSignForYear('abc', 2026)).toBeNull()
    expect(chineseSignForYear('1900', 2026)).toEqual({ sign: 'rat', element: 'metal' })
  })

  it('weights the combined score 40/30/30, or 60/0/30 without Moon signs', () => {
    const w = getCompatibilityDetail('aries', 'leo')!
    const m = getCompatibilityDetail('cancer', 'pisces')!
    const c = getChineseCompatibilityDetail('rat', 'dragon')!
    expect(combinedScore(w, m, c)).toBe(Math.round(w.scores.overall * 0.4 + m.scores.overall * 0.3 + c.scores.overall * 0.3))
    expect(combinedScore(w, null, c)).toBe(Math.round(w.scores.overall * 0.6 + c.scores.overall * 0.3))
    expect(combinedScore(null, m, c)).toBe(0)
  })

  it('adds the emotional bonus to Moon compatibility and caps at 100', () => {
    const base = getCompatibilityDetail('aries', 'leo')!
    const moon = getMoonCompatibilityDetail('aries', 'leo')!
    const bonus = base.dynamics === 'harmonious' ? 10 : base.dynamics === 'creative_tension' ? 5 : 0
    expect(moon.scores.overall).toBe(Math.min(100, base.scores.overall + bonus))
    for (const v of Object.values(moon.scores)) expect(v).toBeLessThanOrEqual(110)
    expect(getMoonDynamicsKey('creative_tension')).toBe('moonCompatibility.dynamics.creativeTension')
    expect(getMoonDynamicsKey('x')).toBe('moonCompatibility.dynamics.neutral')
  })

  it('keys, guards and titles', () => {
    expect(tipKeyFor('leo', 'aries')).toBe('zodiac.compatibility.tips.aries_leo')
    expect(isWesternKey('leo')).toBe(true)
    expect(isWesternKey('loewe')).toBe(false)
    expect(isChineseKey('rat')).toBe(true)
    expect(isChineseKey(null)).toBe(false)
    expect(v1Title('Short | 4mytarot')).toBe('Short | 4mytarot')
    expect(v1Title(`${'x'.repeat(60)} | 4mytarot`)).toBe('x'.repeat(60))
  })
})
