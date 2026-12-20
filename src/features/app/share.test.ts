import { describe, expect, it } from 'vitest'
import type { SharedAstroChart, SharedCompatibility } from '@/features/share/server'
import { appSharedAstro, appSharedCompatibility, isAppShareKind } from './share'

const ID = '0123456789abcdef01234567'

const astro: SharedAstroChart = {
  sunSign: 'aries',
  moonSign: 'pisces',
  risingSign: null,
  lang: 'en',
  createdAt: new Date('2026-12-01T10:00:00Z'),
  analysis: {
    personalityAnalysis: 'You lead.',
    strengths: [{ title: 'Courage', description: 'You start things.' }],
    weaknesses: [{ title: 'Haste', description: 'Too fast.', growth: 'Pause.' }],
    relationshipInsights: 'Warm.',
    careerGuidance: 'Lead teams.',
    cached: true,
  },
}

const person = (over: Partial<SharedCompatibility['person1']>): SharedCompatibility['person1'] => ({
  name: null,
  birthDate: '1990-04-01',
  birthTime: '12:30',
  sunSign: 'aries',
  moonSign: 'leo',
  chineseSign: 'horse',
  ...over,
})

const compat: SharedCompatibility = {
  person1: person({ name: 'Lena' }),
  person2: person({ sunSign: 'libra', moonSign: 'cancer', chineseSign: 'snake' }),
  scores: { western: 78, moon: 46, chinese: 60, combined: 68 },
  dynamics: { western: 'harmonious', moon: 'an old free text', chinese: null },
  createdAt: new Date('2026-12-02T10:00:00Z'),
}

const TEXTS: Record<string, string> = {
  'combinedCompatibility.westernSun': 'Western Sun Signs',
  'combinedCompatibility.moonSigns': 'Moon Sign Harmony',
  'combinedCompatibility.chineseZodiac': 'Chinese Zodiac',
  'zodiac.compatibility.dynamics.harmonious': 'Harmonious Connection',
  'combinedCompatibility.strength.harmonious': 'Natural harmony',
}
const raw = (key: string) => TEXTS[key]

describe('shared analyses for the app', () => {
  it('knows the two kinds', () => {
    expect(isAppShareKind('astro')).toBe(true)
    expect(isAppShareKind('compatibility')).toBe(true)
    expect(isAppShareKind('astroChart')).toBe(false)
  })

  it('builds the astro chart with sign names in the app language and the text in its own', () => {
    const dto = appSharedAstro(ID, astro, 'de')
    expect(dto).toMatchObject({
      kind: 'astroChart',
      shareId: ID,
      textLang: 'en',
      url: `https://4mytarot.com/en/astro-profile/${ID}/`,
      createdAt: '2026-12-01T10:00:00.000Z',
      sun: { sign: 'aries', name: 'Widder' },
      moon: { sign: 'pisces', name: 'Fische' },
      rising: null,
    })
    expect(dto.analysis).toEqual({
      personality: 'You lead.',
      strengths: [{ title: 'Courage', description: 'You start things.' }],
      weaknesses: [{ title: 'Haste', description: 'Too fast.', growth: 'Pause.' }],
      relationships: 'Warm.',
      career: 'Lead teams.',
    })
  })

  it('builds the compatibility analysis like the page, without birth data', () => {
    const dto = appSharedCompatibility(ID, compat, 'en', raw)
    expect(dto.url).toBe(`https://4mytarot.com/en/compatibility-analysis/${ID}/`)
    expect(dto.combined).toBe(68)
    expect(dto.people[0]).toEqual({ label: 'Lena', sun: { sign: 'aries', name: 'Aries' }, moon: { sign: 'leo', name: 'Leo' }, chinese: { sign: 'horse', name: 'Horse' } })
    // No name: the sun sign's name, as on the page.
    expect(dto.people[1].label).toBe('Libra')
    expect(dto.systems).toEqual([
      { key: 'western', title: 'Western Sun Signs', score: 78, pair: 'Aries × Libra', label: 'Harmonious Connection', detail: 'Natural harmony' },
      { key: 'moon', title: 'Moon Sign Harmony', score: 46, pair: 'Leo × Cancer', label: null, detail: 'an old free text' },
      { key: 'chinese', title: 'Chinese Zodiac', score: 60, pair: 'Horse × Snake', label: null, detail: null },
    ])
    const json = JSON.stringify(dto)
    expect(json).not.toContain('1990-04-01')
    expect(json).not.toContain('12:30')
  })

  it('leaves the moon out when a moon sign or its score is missing', () => {
    const dto = appSharedCompatibility(ID, { ...compat, person2: person({ moonSign: null }), scores: { ...compat.scores, moon: null } }, 'en', raw)
    expect(dto.systems.map((s) => s.key)).toEqual(['western', 'chinese'])
    expect(dto.people[1].moon).toBeNull()
  })
})
