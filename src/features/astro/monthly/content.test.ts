/**
 * Monthly horoscope: which issue a date shows, and every written issue against its computed
 * sky (sections, lengths, dates it quotes) and against itself (no two signs alike).
 */
import { describe, expect, it } from 'vitest'
import { monthKey, monthlyIssue, monthlyIssueAt, monthlyIssueKey, monthlyIssueKeys, zurichMonth } from '@core/data/monthlyHoroscope'
import { ZODIAC_ORDER } from '@core/lib/astroDay'
import { MONTHLY_HOROSCOPE_SEGMENT } from '@/routes/monthly'
import type { Locale } from '@/routes/locales'
import { monthlyCopy } from './copy'
import { backgroundRows, skyRows } from './rows'
import { eventDays, monthSky, moonDaysIn } from './sky'

const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

describe('issue selection', () => {
  const keys = ['2027-01', '2027-02', '2027-04']

  it('shows the current month when it has an issue', () => {
    expect(monthlyIssueKey(keys, '2027-02')).toBe('2027-02')
  })

  it('shows the first issue before it starts (goes live early) and the newest earlier one after a gap', () => {
    expect(monthlyIssueKey(keys, '2026-12')).toBe('2027-01')
    expect(monthlyIssueKey(keys, '2026-03')).toBe('2027-01')
    expect(monthlyIssueKey(keys, '2027-03')).toBe('2027-02')
    expect(monthlyIssueKey(keys, '2027-09')).toBe('2027-04')
    expect(monthlyIssueKey([], '2027-01')).toBeNull()
  })

  it('switches at midnight Swiss time, not UTC', () => {
    // 31 Dec 2026, 23:30 UTC is already 1 January in Zurich (UTC+1).
    expect(zurichMonth(new Date('2026-12-31T23:30:00Z'))).toEqual({ year: 2027, month: 1 })
    expect(zurichMonth(new Date('2027-01-31T22:59:00Z'))).toEqual({ year: 2027, month: 1 })
    expect(zurichMonth(new Date('2027-01-31T23:00:00Z'))).toEqual({ year: 2027, month: 2 })
    // Summer time: UTC+2.
    expect(zurichMonth(new Date('2027-06-30T22:30:00Z'))).toEqual({ year: 2027, month: 7 })
  })

  it('picks the German issue for an injected date', () => {
    expect(monthlyIssueAt('de', new Date('2026-12-28T10:00:00Z'))?.key).toBe('2027-01')
    expect(monthlyIssueAt('de', new Date('2027-01-15T10:00:00Z'))?.key).toBe('2027-01')
    expect(monthlyIssueAt('en', new Date('2027-01-15T10:00:00Z'))).toBeNull()
  })

  it('has at least one issue in every language with monthly pages', () => {
    for (const locale of Object.keys(MONTHLY_HOROSCOPE_SEGMENT) as Locale[]) {
      expect(monthlyIssueKeys(locale).length).toBeGreaterThan(0)
      expect(monthlyCopy(locale)).not.toBeNull()
    }
  })
})

describe('titles', () => {
  const copy = monthlyCopy('de')!

  it('follows the keyword research and stays within 60 characters for every month and sign', () => {
    expect(copy.signMetaTitle(2027, 1, 'Widder')).toBe('Monatshoroskop Widder Januar 2027: Liebe & Beruf')
    expect(copy.signTitle(2027, 1, 'Widder')).toBe('Monatshoroskop Widder: Januar 2027')
    expect(copy.hubMetaTitle(2027, 1)).toBe('Monatshoroskop Januar 2027: alle 12 Sternzeichen')
    for (let m = 1; m <= 12; m++) {
      for (const sign of ['Wassermann', 'Zwillinge', 'Steinbock', 'Jungfrau']) expect(copy.signMetaTitle(2027, m, sign).length).toBeLessThanOrEqual(60)
      expect(copy.hubMetaTitle(2027, m).length).toBeLessThanOrEqual(60)
      const d = copy.hubMetaDescription(2027, m).length
      expect(d).toBeGreaterThanOrEqual(130)
      expect(d).toBeLessThanOrEqual(160)
    }
  })
})

for (const key of monthlyIssueKeys('de')) {
  const issue = monthlyIssue('de', key)!
  const sky = monthSky(issue.year, issue.month)
  const signText = (sign: (typeof ZODIAC_ORDER)[number]) => {
    const s = issue.signs[sign]
    return [...s.overview, ...s.love, ...s.career, ...s.wellbeing, ...s.keyDays.map((d) => d.text)]
  }

  describe(`German issue ${key}`, () => {
    it('is keyed by its own month', () => {
      expect(issue.key).toBe(key)
      expect(monthKey(issue.year, issue.month)).toBe(key)
      expect(issue.modified.getTime()).toBeGreaterThanOrEqual(issue.published.getTime())
    })

    it('has every section for all 12 signs', () => {
      for (const sign of ZODIAC_ORDER) {
        const s = issue.signs[sign]
        for (const part of [s.overview, s.love, s.career, s.wellbeing]) expect(part.length, sign).toBeGreaterThan(0)
        expect(s.keyDays.length, sign).toBeGreaterThanOrEqual(3)
        expect(s.teaser.length, sign).toBeGreaterThan(40)
        expect(s.description.length, `${sign}: ${s.description.length}`).toBeGreaterThanOrEqual(135)
        expect(s.description.length, `${sign}: ${s.description.length}`).toBeLessThanOrEqual(158)
        expect(s.description.toLowerCase()).toContain('monatshoroskop')
      }
      expect(issue.hubOverview.length).toBeGreaterThan(0)
    })

    it('has between 400 and 600 written words per sign', () => {
      for (const sign of ZODIAC_ORDER) {
        const words = signText(sign).join(' ').split(/\s+/).length
        expect(words, sign).toBeGreaterThanOrEqual(400)
        expect(words, sign).toBeLessThanOrEqual(600)
      }
    })

    it('dates key days on computed events of the month (or the Moon in the sign), in order', () => {
      const days = eventDays(sky)
      for (const sign of ZODIAC_ORDER) {
        const moon = moonDaysIn(sky, sign)
        const list = issue.signs[sign].keyDays
        for (const d of list) {
          expect(d.date.startsWith(`${key}-`), `${sign} ${d.date}`).toBe(true)
          expect(days.has(d.date) || moon.has(d.date), `${sign} ${d.date} ${d.title}`).toBe(true)
          if (d.title.includes('Mond in deinem Zeichen')) expect(moon.has(d.date), `${sign} ${d.date}`).toBe(true)
        }
        expect([...list.map((d) => d.date)].sort(), sign).toEqual(list.map((d) => d.date))
      }
    })

    it('quotes only days of computed events, and no day of another month', () => {
      const days = eventDays(sky)
      const re = new RegExp(`(\\d{1,2})\\. (${MONTHS.join('|')})`, 'g')
      const wrong: string[] = []
      const texts = [
        ...issue.hubOverview.map((p) => ({ p, moon: new Set<string>() })),
        { p: issue.hubIntro, moon: new Set<string>() },
        ...ZODIAC_ORDER.flatMap((sign) => {
          const s = issue.signs[sign]
          const moon = moonDaysIn(sky, sign)
          return [...signText(sign), s.description, s.teaser].map((p) => ({ p, moon }))
        }),
      ]
      for (const { p, moon } of texts) {
        for (const m of p.matchAll(re)) {
          const month = MONTHS.indexOf(m[2]) + 1
          const day = `${monthKey(issue.year, month)}-${m[1].padStart(2, '0')}`
          if (month !== issue.month || !(days.has(day) || moon.has(day))) wrong.push(`${m[0]} in: ${p.slice(0, 60)}…`)
        }
      }
      expect(wrong).toEqual([])
    })

    it('shares no sentence between two signs, and no sign reads like another with the name swapped', () => {
      const sentences = new Map<string, string>()
      const trigrams = (words: string[]) => new Set(words.slice(2).map((_, i) => words.slice(i, i + 3).join(' ')))
      const grams: Record<string, Set<string>> = {}
      for (const sign of ZODIAC_ORDER) {
        const text = signText(sign).join(' ')
        for (const sentence of text.split(/(?<=[a-zäöüß][.!?])\s+/)) {
          const k = sentence.toLowerCase().trim()
          if (k.length < 40) continue
          expect(sentences.get(k), `"${sentence}" in ${sign} and ${sentences.get(k)}`).toBeUndefined()
          sentences.set(k, sign)
        }
        grams[sign] = trigrams(text.toLowerCase().replace(/[^a-zäöüß0-9 ]/g, ' ').split(/\s+/).filter(Boolean))
      }
      for (const a of ZODIAC_ORDER) {
        for (const b of ZODIAC_ORDER) {
          if (a >= b) continue
          const inter = [...grams[a]].filter((g) => grams[b].has(g)).length
          expect(inter / (grams[a].size + grams[b].size - inter), `${a} / ${b}`).toBeLessThan(0.1)
        }
      }
    })

    it('uses informal du and no predictive or medical wording', () => {
      for (const sign of ZODIAC_ORDER) {
        const text = signText(sign).join(' ')
        expect(text, sign).not.toMatch(/\b(Sie|Ihr|Ihre|Ihnen)\b(?! (?:ist|sind|war))/)
        expect(text, sign).not.toMatch(/\bwird (?:passieren|geschehen|eintreffen)\b|\bgarantiert\b|\bArzt\b|\bTherapie\b|\bDiät\b/i)
      }
    })
  })
}

describe('computed sky of January 2027', () => {
  const sky = monthSky(2027, 1)
  const copy = monthlyCopy('de')!

  it('finds the phases, ingresses and the Mars station (Zurich time)', () => {
    const rows = skyRows(sky, copy, 'de-DE')
    expect(rows.map((r) => `${r.when} ${r.what}`)).toEqual([
      '7. Januar, 09:53 Venus wechselt in den Schützen',
      '7. Januar, 21:25 Neumond im Steinbock',
      '10. Januar, 14:01 Mars wird rückläufig (10° Jungfrau)',
      '13. Januar, 07:06 Merkur wechselt in den Wassermann',
      '15. Januar, 21:35 Zunehmender Halbmond im Widder',
      '20. Januar, 08:29 Sonne wechselt in den Wassermann',
      '22. Januar, 13:17 Vollmond im Löwen',
      '29. Januar, 11:56 Abnehmender Halbmond im Skorpion',
    ])
  })

  it('lists the retrogrades and slow planets of the whole month', () => {
    expect(backgroundRows(sky, copy, 'de-DE')).toEqual([
      { what: 'Mars rückläufig in der Jungfrau', when: 'ab 10. Januar, bis 1. April' },
      { what: 'Jupiter rückläufig im Löwen', when: 'seit 13. Dezember 2026, bis 13. April' },
      { what: 'Saturn im Widder', when: null },
      { what: 'Uranus rückläufig in den Zwillingen', when: 'seit 10. September 2026, bis 8. Februar' },
      { what: 'Neptun im Widder', when: null },
      { what: 'Pluto im Wassermann', when: null },
    ])
  })

  it('knows the Moon in each sign', () => {
    expect([...moonDaysIn(sky, 'aries')]).toEqual(['2027-01-13', '2027-01-14', '2027-01-15', '2027-01-16'])
    expect(moonDaysIn(sky, 'scorpio').has('2027-01-02')).toBe(true)
    expect(moonDaysIn(sky, 'scorpio').has('2027-01-30')).toBe(true)
  })
})
