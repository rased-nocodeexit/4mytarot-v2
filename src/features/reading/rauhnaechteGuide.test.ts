import { describe, expect, it } from 'vitest'
import { seasonLabel } from '@core/utils/rauhnaechte'
import { RAUHNAECHTE_COPY } from './content'
import { RAUHNAECHTE_GUIDE, nightCounts, nightsBetween, weekdayDe } from './rauhnaechteGuide'

describe('Rauhnächte metadata (keyword research 2026-12, row 16)', () => {
  it('uses the researched title and description within the length limits', () => {
    const label = seasonLabel(2026)
    expect(RAUHNAECHTE_COPY.title(label)).toBe('Rauhnächte 2026/27: Karten online ziehen, Daten & Rituale')
    expect(RAUHNAECHTE_COPY.title(label).length).toBeLessThanOrEqual(60)
    expect(RAUHNAECHTE_COPY.description(label).length).toBeLessThanOrEqual(155)
    expect(RAUHNAECHTE_COPY.description(label)).toContain('13 Wünschen')
  })
})

describe('Rauhnächte counts', () => {
  it('counts the nights between December and January', () => {
    expect(nightsBetween(24, 5)).toBe(12)
    expect(nightsBetween(25, 6)).toBe(12)
    expect(nightsBetween(20, 6)).toBe(17)
  })

  it('names the weekday of the first evening for the season', () => {
    expect(weekdayDe(2026, 12, 24)).toBe('Donnerstag')
    expect(weekdayDe(2026, 12, 25)).toBe('Freitag')
    expect(weekdayDe(2026, 12, 20)).toBe('Sonntag')
    const [holyNight, christmas, thomas] = nightCounts(2026)
    expect(holyNight).toMatchObject({ first: '24./25. Dezember 2026', last: '4./5. Januar 2027', nights: 12, firstEvening: 'Donnerstag' })
    expect(christmas).toMatchObject({ first: '25./26. Dezember 2026', last: '5./6. Januar 2027', nights: 12 })
    expect(thomas).toMatchObject({ first: '20./21. Dezember 2026', nights: 17 })
  })

  it('keeps one heading per question and a FAQ without duplicate questions', () => {
    const headings = [RAUHNAECHTE_GUIDE.start.title, RAUHNAECHTE_GUIDE.wishes.title, RAUHNAECHTE_GUIDE.switzerland.title]
    expect(new Set(headings).size).toBe(headings.length)
    const questions = RAUHNAECHTE_GUIDE.faq.map((f) => f.question)
    expect(new Set(questions).size).toBe(questions.length)
    expect(RAUHNAECHTE_GUIDE.wishes.steps).toHaveLength(5)
    expect(RAUHNAECHTE_GUIDE.wishes.sheetTitle(2027)).toBe('Meine 13 Wünsche für 2027')
  })
})
