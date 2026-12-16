import { describe, expect, it } from 'vitest'
import { reversedKeywords } from '@core/data/reversedKeywords'
import { getCardTranslation, loadTarotTranslations } from '@core/data/tarotTranslations'
import { LOCALES } from '@/routes/locales'
import { PIN_COPY, PIN_START, fillPin, pinFeedXml, releasedPins } from './pins'

describe('releasedPins', () => {
  it('releases three cards a day, newest first, and stops at 78', () => {
    expect(releasedPins('2026-12-16')).toEqual([])
    expect(releasedPins(PIN_START).map((p) => p.cardId)).toEqual([2, 1, 0])
    expect(releasedPins('2026-12-18')[0]).toEqual({ cardId: 5, date: '2026-12-18' })
    expect(releasedPins('2027-06-01')).toHaveLength(78)
  })
})

describe('pin texts', () => {
  it('fit Pinterest (title 100, description 500 characters) for every card and language', async () => {
    for (const lang of LOCALES) {
      await loadTarotTranslations(lang)
      for (let id = 0; id < 78; id++) {
        const card = getCardTranslation(id, lang)
        const values = { card: card.name, up: card.keywords.slice(0, 3).join(', '), rev: reversedKeywords(lang, id).slice(0, 3).join(', ') }
        const title = fillPin(PIN_COPY[lang].title, values)
        const text = fillPin(PIN_COPY[lang].text, values)
        expect(title.length, title).toBeLessThanOrEqual(100)
        expect(text.length, text).toBeLessThanOrEqual(500)
        expect(title + text).not.toMatch(/[{}]|undefined/)
        expect(values.up && values.rev, `${lang} ${id}`).toBeTruthy()
      }
    }
  })
  it('escapes XML', () => {
    const xml = pinFeedXml({ title: 'A & B', link: 'https://x/', self: 'https://x/f', language: 'de' }, [{ title: '<t>', link: 'https://x/?a=1&b=2', image: 'https://x/i', description: '"d"', date: '2026-12-17' }])
    expect(xml).toContain('A &amp; B')
    expect(xml).toContain('&lt;t&gt;')
    expect(xml).toContain('a=1&amp;b=2')
    expect(xml).toContain('Thu, 17 Dec 2026 07:00:00 GMT')
  })
})
