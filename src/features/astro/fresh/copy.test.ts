import { describe, expect, it } from 'vitest'
import { WESTERN_SIGN_NAMES, WESTERN_SIGNS } from '@/routes/astro'
import { LOCALES } from '@/routes/locales'
import { HOUSE_LABEL, factLines, freshCopy, longDate, teaser, weekRange } from './copy'
import { horoscopeFacts } from './sky'

describe('fact lines', () => {
  const facts = horoscopeFacts('daily', '2026-12-15', 'aries')

  it('names the Moon, both signs, the ingress time and the houses in every language', () => {
    const de = factLines('de', facts)
    expect(de[0]).toBe(
      'Mond im Wassermann (11. Bereich: Freundschaften, Netzwerke und Pläne), ab 05:35 Uhr in den Fischen (12. Bereich: Rückzug, Erholung und Innenschau)',
    )
    expect(factLines('en', facts)[0]).toContain('from 05:35 in Pisces (12th house: retreat, rest and your inner life)')
    expect(factLines('fr', facts)[0]).toContain('à partir de 5h35 en Poissons (maison 12 : ')
    expect(factLines('tr', facts)[0]).toContain('05:35 itibarıyla Balık burcunda (12. ev: ')
    for (const locale of LOCALES) {
      const lines = factLines(locale, facts)
      expect(lines.length, locale).toBeGreaterThanOrEqual(3)
      expect(lines.join(' '), locale).toContain(HOUSE_LABEL[locale](12))
    }
  })

  it('lists the key days of a week', () => {
    const lines = factLines('de', horoscopeFacts('weekly', '2026-12-14', 'aries'))
    expect(lines.at(-1)).toMatch(/^Wichtige Tage für dich: Donnerstag, 17\. Dezember/)
    expect(lines[0]).toContain('ab Do 15:34 Uhr im Widder')
  })
})

describe('page chrome', () => {
  it('keeps every tomorrow title keyword-first and within 60 characters', () => {
    for (const locale of LOCALES) {
      for (const sign of WESTERN_SIGNS) {
        const title = freshCopy(locale).tomorrowTitle(WESTERN_SIGN_NAMES[locale][sign])
        expect(title.length, `${locale} ${sign}: ${title}`).toBeLessThanOrEqual(60)
      }
      expect(freshCopy(locale).tomorrowHubTitle.length).toBeLessThanOrEqual(60)
    }
    expect(freshCopy('de').tomorrowTitle('Widder')).toBe('Horoskop morgen Widder: Liebe, Beruf & Tagesenergie')
    expect(freshCopy('en').tomorrowTitle('Aries')).toMatch(/^Aries Horoscope Tomorrow/)
  })

  it('dates the h1 in the page language', () => {
    expect(freshCopy('de').dailyH1('Widder', longDate('de', '2026-12-15'))).toBe('Widder Horoskop heute, 15. Dezember 2026')
    expect(longDate('es', '2026-12-15')).toBe('15 de diciembre de 2026')
    expect(weekRange('de', '2026-12-14', '2026-12-20')).toBe('14.–20. Dezember 2026')
  })

  it('cuts teasers at a sentence or word', () => {
    expect(teaser('Kurz.')).toBe('Kurz.')
    const long = `${'Ein Satz mit einigen Wörtern. '.repeat(10)}`
    expect(teaser(long, 80).endsWith('.')).toBe(true)
    expect(teaser('wort '.repeat(60), 50).endsWith('…')).toBe(true)
  })
})
