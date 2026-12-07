import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/routes/locales'
import { CALENDAR_YEAR_MAX, CALENDAR_YEAR_MIN } from '@/routes/calendar'
import { PHASES, PLANETS, SIGNS } from './astro'
import { CALENDAR_COPY } from './copy'

const years = Array.from({ length: CALENDAR_YEAR_MAX - CALENDAR_YEAR_MIN + 1 }, (_, i) => CALENDAR_YEAR_MIN + i)

describe('calendar copy', () => {
  it.each(LOCALES)('%s: titles ≤ 60 and descriptions ≤ 155 characters', (locale) => {
    const c = CALENDAR_COPY[locale]
    expect(c.moon.hubMetaDescription.length).toBeLessThanOrEqual(155)
    expect(c.retro.hubMetaDescription.length).toBeLessThanOrEqual(155)
    for (const year of years) {
      expect(c.moon.hubMetaTitle(year).length).toBeLessThanOrEqual(60)
      expect(c.retro.hubMetaTitle(year).length).toBeLessThanOrEqual(60)
      expect(c.retro.yearMetaTitle(year).length).toBeLessThanOrEqual(60)
      expect(c.retro.yearMetaDescription(year).length).toBeLessThanOrEqual(155)
      for (const month of c.months) {
        expect(c.moon.monthMetaTitle(month, year).length, c.moon.monthMetaTitle(month, year)).toBeLessThanOrEqual(60)
        expect(c.moon.monthMetaDescription(month, year).length, c.moon.monthMetaDescription(month, year)).toBeLessThanOrEqual(155)
      }
    }
  })

  it.each(LOCALES)('%s: every phase, sign and planet has text', (locale) => {
    const c = CALENDAR_COPY[locale]
    expect(c.months).toHaveLength(12)
    for (const p of PHASES) expect(c.moon.phases[p].name && c.moon.phases[p].text && c.moon.phases[p].question).toBeTruthy()
    for (const s of SIGNS) expect(c.moon.signs[s].text && c.moon.signs[s].question).toBeTruthy()
    for (const p of PLANETS) expect(c.retro.planets[p].name && c.retro.planets[p].note).toBeTruthy()
    expect(c.moon.faq.length).toBeGreaterThanOrEqual(3)
    expect(c.retro.faq.length).toBeGreaterThanOrEqual(3)
  })
})
