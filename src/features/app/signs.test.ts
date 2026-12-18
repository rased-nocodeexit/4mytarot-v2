import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/routes/locales'
import { buildAppSigns, buildSignEssay, parseDateRange } from './signs'
import { badStrings } from './testing'

describe('app signs', () => {
  it('parses the date ranges', () => {
    expect(parseDateRange('21.03 – 19.04')).toEqual({ from: '03-21', to: '04-19' })
    expect(parseDateRange('22.12 – 19.01')).toEqual({ from: '12-22', to: '01-19' })
  })

  it.each(LOCALES)('has 12 western and 12 Chinese signs with texts in %s', async (lang) => {
    const s = await buildAppSigns(lang)
    expect(s.western).toHaveLength(12)
    expect(s.chinese).toHaveLength(12)
    for (const w of s.western) {
      expect(w.name && w.summary && w.element.name && w.modality.name && w.ruler.name, w.key).toBeTruthy()
      for (const text of Object.values(w.profile)) expect(text, w.key).not.toBe('')
    }
    for (const c of s.chinese) expect(c.name && c.personality && c.element.name, c.key).toBeTruthy()
    expect(s.chineseYears.find((y) => y.year === 2027)).toMatchObject({ sign: 'goat', start: '2027-02-06' })
    expect(s.version).toMatch(/^[0-9a-f]{16}$/)
  })
})

describe('app signs, milestone 4', () => {
  it.each(LOCALES)('has the moon signs, the 2027 texts and every essay in %s', async (lang) => {
    const s = await buildAppSigns(lang)
    expect(s.moonSigns.signs).toHaveLength(12)
    for (const m of s.moonSigns.signs) expect(m.keywords.length, m.key).toBeGreaterThanOrEqual(3)
    expect(s.chineseYearTexts).toHaveLength(1)
    expect(s.chineseYearTexts[0].animals).toHaveLength(12)
    expect(badStrings({ moonSigns: s.moonSigns, chineseYearTexts: s.chineseYearTexts })).toEqual([])
    for (const sign of [...s.western.map((w) => w.key), ...s.chinese.map((c) => c.key)]) {
      const essay = await buildSignEssay(lang, sign)
      expect(essay?.blocks.length, `${lang} ${sign}`).toBeGreaterThan(5)
      expect(badStrings(essay)).toEqual([])
    }
    expect(await buildSignEssay(lang, 'nope')).toBeNull()
  }, 60_000)
})
