import { describe, expect, it } from 'vitest'
import { birthCards } from '@core/utils/birthCard'
import { LIFE_PATH_NUMBERS, daysInMonth, lifePath, rootNumber } from '@core/utils/lifePath'
import { LIFE_PATH_COPY, LIFE_PATH_TEXTS, fillLifePath, lifePathAnchor, lifePathHeading, lifePathText } from './content'

const PARTS = ['essence', 'strengths', 'shadows', 'love', 'work', 'question'] as const
const words = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length
const fullText = (n: number) => PARTS.map((p) => lifePathText(n)[p]).join(' ')

describe('the twelve number texts', () => {
  it('has one text per life path number, in order', () => {
    expect(LIFE_PATH_TEXTS.map((t) => t.number)).toEqual([...LIFE_PATH_NUMBERS])
  })

  it('fills every part of every number', () => {
    for (const t of LIFE_PATH_TEXTS) {
      for (const part of PARTS) expect(t[part].trim().length, `${t.number} ${part}`).toBeGreaterThan(40)
      expect(t.name.length).toBeGreaterThan(5)
      expect(new Set(t.keywords).size).toBe(3)
      expect(t.question.endsWith('?'), `${t.number} question`).toBe(true)
    }
  })

  it('gives every number a substantial text of 180-260 words', () => {
    for (const n of LIFE_PATH_NUMBERS) {
      const count = words(fullText(n))
      expect(count, `Lebenszahl ${n}: ${count} words`).toBeGreaterThanOrEqual(180)
      expect(count, `Lebenszahl ${n}: ${count} words`).toBeLessThanOrEqual(260)
    }
  })

  it('talks about its own number and shares no sentence with another', () => {
    const owner = new Map<string, number>()
    for (const n of LIFE_PATH_NUMBERS) {
      expect(lifePathText(n).essence).toContain(`Lebenszahl ${n}`)
      for (const sentence of fullText(n).split(/(?<=[.?!])\s+/)) {
        const key = sentence.toLowerCase().replace(/\d+/g, '#')
        if (key.length < 25) continue
        expect(owner.get(key) ?? n, sentence).toBe(n)
        owner.set(key, n)
      }
    }
    expect(new Set(LIFE_PATH_TEXTS.map((t) => t.name)).size).toBe(12)
    expect(new Set(LIFE_PATH_TEXTS.map((t) => t.question)).size).toBe(12)
  })

  it('makes no promises about the future', () => {
    const all = [...LIFE_PATH_TEXTS.flatMap((t) => PARTS.map((p) => t[p])), ...LIFE_PATH_COPY.faq.map((f) => f.answer)].join(' ')
    expect(all).not.toMatch(/\bwirst du (bestimmt|sicher)|\bgarantiert\b|\bvorherbestimmt\b/i)
  })

  it('gives each number a unique anchor and the searched heading', () => {
    expect(new Set(LIFE_PATH_NUMBERS.map(lifePathAnchor)).size).toBe(12)
    expect(lifePathAnchor(7)).toBe('lebenszahl-7')
    expect(lifePathHeading(7)).toBe('Lebenszahl 7: Bedeutung')
    expect(lifePathHeading(33)).toBe('Lebenszahl 33: Bedeutung')
  })
})

describe('page copy', () => {
  it('keeps the keyword-research title, H1 and a description of 140-155 characters', () => {
    expect(LIFE_PATH_COPY.title).toBe('Lebenszahl berechnen: Numerologie-Rechner mit Bedeutung')
    expect(LIFE_PATH_COPY.title.length).toBeLessThanOrEqual(60)
    expect(LIFE_PATH_COPY.h1).toBe('Lebenszahl berechnen')
    expect(LIFE_PATH_COPY.description.length).toBeGreaterThanOrEqual(140)
    expect(LIFE_PATH_COPY.description.length).toBeLessThanOrEqual(155)
  })

  it('has the difference, limits and FAQ sections filled', () => {
    expect(LIFE_PATH_COPY.difference.title).toBe('Lebenszahl und Schicksalszahl: der Unterschied')
    expect(LIFE_PATH_COPY.limits.title).toBe('Grenzen der Numerologie')
    for (const p of [...LIFE_PATH_COPY.difference.paragraphs, ...LIFE_PATH_COPY.limits.paragraphs]) expect(words(p)).toBeGreaterThan(30)
    expect(LIFE_PATH_COPY.faq.length).toBeGreaterThanOrEqual(5)
    expect(new Set(LIFE_PATH_COPY.faq.map((f) => f.question)).size).toBe(LIFE_PATH_COPY.faq.length)
  })

  it('fills placeholders', () => {
    expect(fillLifePath(LIFE_PATH_COPY.result.readMore, { n: 11 })).toBe('Bedeutung der Lebenszahl 11 lesen')
    expect(fillLifePath(LIFE_PATH_COPY.result.master, { root: 2 })).toBe('Meisterzahl mit der Grundzahl 2')
  })
})

describe('facts the copy states', () => {
  it('works the examples on the page out as the calculator does', () => {
    expect(lifePath(17, 12, 1992).number).toBe(5)
    expect(lifePath(29, 2, 1996)).toMatchObject({ sum: 20, number: 2 })
    expect(lifePath(25, 12, 1985)).toMatchObject({ sum: 15, number: 6 })
    expect('2512' + '1985').toSatisfy((d: string) => d.split('').reduce((s, x) => s + Number(x), 0) === 33)
  })

  it('the soul card of the tarot birth card always carries the root of the life path number', () => {
    for (let year = 1900; year <= 2030; year += 7)
      for (let month = 1; month <= 12; month++)
        for (let day = 1; day <= daysInMonth(month, year); day++) {
          if (birthCards(day, month, year).soul !== rootNumber(lifePath(day, month, year).number)) throw new Error(`${day}.${month}.${year}`)
        }
  })

  it('33 comes up for less than one per cent of the dates since 1900', () => {
    let all = 0
    let master33 = 0
    for (let year = 1900; year <= 2026; year++)
      for (let month = 1; month <= 12; month++)
        for (let day = 1; day <= daysInMonth(month, year); day++) {
          all++
          if (lifePath(day, month, year).number === 33) master33++
        }
    expect(master33).toBeGreaterThan(0)
    expect(master33 / all).toBeLessThan(0.01)
  })
})
