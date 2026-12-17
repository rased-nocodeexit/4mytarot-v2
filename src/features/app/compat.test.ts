import { describe, expect, it } from 'vitest'
import { getChineseCompatibilityDetail } from '@core/data/chineseZodiacCompatibility'
import { combinedScore } from '@/features/astro/compat/logic'
import { getCompatibilityDetail } from '@core/data/zodiacCompatibility'
import { LOCALES } from '@/routes/locales'
import { buildAppCompat, buildCompatAnalysis, CompatAnalysisBody } from './compat'
import { badStrings } from './testing'

describe('app compatibility', () => {
  it.each(LOCALES)('has the three 12 × 12 tables and the texts in %s', async (lang) => {
    const c = await buildAppCompat(lang)
    expect(c.sun).toHaveLength(144)
    expect(c.moon).toHaveLength(144)
    expect(c.chineseTable).toHaveLength(144)
    // The website looks tips up by the alphabetically sorted pair: 7 of the 12 written tips are reachable.
    expect(c.sun.filter((p) => p.tip)).toHaveLength(14)
    for (const p of c.sun) if (p.tip) expect(c.texts[p.tip]).toBeTruthy()
    expect(Object.keys(c.texts).length).toBeGreaterThan(200)
    expect(badStrings({ western: c.western, chinese: c.chinese, names: c.names })).toEqual([])
    // Chinese pairs keep their order (the website passes person 1 first).
    const ratOx = c.chineseTable.find((p) => p.a === 'rat' && p.b === 'ox')!
    expect(ratOx.scores).toEqual(getChineseCompatibilityDetail('rat', 'ox')!.scores)
  }, 60_000)

  it('computes the East-West quiz like the website and gates the premium insights', async () => {
    const input = { lang: 'de' as const, person1: { name: 'A', birthDate: '1990-06-15', birthTime: '14:30' }, person2: { birthDate: '1985-01-20' } }
    const free = (await buildCompatAnalysis(input, false))!
    expect(free.person1.sun.sign).toBe('gemini')
    expect(free.person2.chinese.sign).toBe('ox') // Gregorian year, as on the website
    const western = getCompatibilityDetail('gemini', free.person2.sun.sign)!
    const moon = getCompatibilityDetail(free.person1.moon!.sign, free.person2.moon!.sign)
    const chinese = getChineseCompatibilityDetail(free.person1.chinese.sign, free.person2.chinese.sign)
    expect(free.combinedScore).toBe(combinedScore(western, moon, chinese))
    expect(free.insights).toBeNull()
    expect(free.locked).toEqual(['insights'])
    expect(free.save).toMatchObject({ westernScore: western.scores.overall, combinedScore: free.combinedScore, person2: { name: null, birthTime: null } })
    const premium = (await buildCompatAnalysis(input, true))!
    expect(badStrings(premium.insights)).toEqual([])
    expect(CompatAnalysisBody.safeParse({ ...input, person2: { birthDate: '1985-02-30' } }).success).toBe(false)
  })
})
