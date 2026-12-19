import { describe, expect, it } from 'vitest'
import { getLifeAreaHoroscope, getLifeAreaName } from '@core/data/lifeAreaHoroscopeTexts'
import { freshCopy } from '@/features/astro/fresh/copy'
import { LIFE_AREAS, WESTERN_SIGNS } from '@/routes/astro'
import { LOCALES } from '@/routes/locales'
import { AREA_SECTION, lifeAreaSections } from './horoscopeArea'
import { parseHoroscopeQuery } from './horoscopePeriod'
import { badStrings } from './testing'

const LABELS = { area: 'Liebe', today: 'Liebe heute', opportunities: 'Chancen', challenges: 'Herausforderungen', advice: 'Rat' }
const GENERAL = { theme: 'Thema', currentEnergy: 'Energie', opportunities: 'Chance', challenges: 'Hürde', advice: 'Tipp' }

describe('app life-area horoscope', () => {
  it('reads the area section of the generated daily text (health: wellbeing, finance: money)', () => {
    expect(AREA_SECTION).toEqual({ love: 'love', career: 'career', finance: 'money', health: 'wellbeing' })
    const out = lifeAreaSections('finance', GENERAL, '  Geld heute.  ', LABELS)
    expect(out.source).toBe('generated')
    expect(out.sections).toEqual([
      { key: 'money', title: 'Liebe heute', paragraphs: ['Geld heute.'] },
      { key: 'opportunities', title: 'Chancen', paragraphs: ['Chance'] },
      { key: 'challenges', title: 'Herausforderungen', paragraphs: ['Hürde'] },
      { key: 'advice', title: 'Rat', paragraphs: ['Tipp'] },
    ])
  })

  it('falls back to the static theme and current energy without a generated text', () => {
    for (const today of [null, undefined, '   ']) {
      const out = lifeAreaSections('love', GENERAL, today, LABELS)
      expect(out.source).toBe('static')
      expect(out.sections[0]).toEqual({ key: 'theme', title: 'Liebe', paragraphs: ['Thema', 'Energie'] })
      expect(out.sections.map((s) => s.key)).toEqual(['theme', 'opportunities', 'challenges', 'advice'])
    }
  })

  it('leaves empty texts out', () => {
    const out = lifeAreaSections('career', { ...GENERAL, challenges: ' ', currentEnergy: '' }, null, LABELS)
    expect(out.sections.map((s) => s.key)).toEqual(['theme', 'opportunities', 'advice'])
    expect(out.sections[0].paragraphs).toEqual(['Thema'])
  })

  it.each(LOCALES)('has a complete static text for every area and sign in %s', (lang) => {
    const copy = freshCopy(lang)
    for (const area of LIFE_AREAS) {
      const labels = { area: getLifeAreaName(area, lang), today: copy.sections[AREA_SECTION[area]], opportunities: 'o', challenges: 'c', advice: 'a' }
      expect(labels.area && labels.today, `${lang} ${area}`).toBeTruthy()
      for (const sign of WESTERN_SIGNS) {
        const out = lifeAreaSections(area, getLifeAreaHoroscope(area, sign, lang), null, labels)
        expect(out.sections.map((s) => s.key), `${lang} ${area} ${sign}`).toEqual(['theme', 'opportunities', 'challenges', 'advice'])
        expect(out.sections[0].paragraphs, `${lang} ${area} ${sign}`).toHaveLength(2)
        expect(badStrings(out)).toEqual([])
      }
    }
  })
})

describe('app horoscope query', () => {
  const q = (query: string) => parseHoroscopeQuery(new URLSearchParams(query))

  it('defaults to the general horoscope of today', () => {
    expect(q('')).toEqual({ period: 'day', year: null, area: null })
    expect(q('period=year&year=2027')).toEqual({ period: 'year', year: 2027, area: null })
    expect(q('period=week')).toEqual({ period: 'week', year: null, area: null })
  })

  it('takes an area with the day period only', () => {
    expect(q('area=love')).toEqual({ period: 'day', year: null, area: 'love' })
    expect(q('period=day&area=health')).toEqual({ period: 'day', year: null, area: 'health' })
    expect(q('period=week&area=love')).toEqual({ error: 'period' })
    expect(q('period=year&area=career')).toEqual({ error: 'period' })
    expect(q('area=money')).toEqual({ error: 'area' })
    expect(q('area=')).toEqual({ error: 'area' })
  })

  it('rejects bad periods and years as before', () => {
    expect(q('period=decade')).toEqual({ error: 'period' })
    expect(q('period=day&year=2027')).toEqual({ error: 'year' })
    expect(q('period=year&year=27')).toEqual({ error: 'year' })
  })
})
