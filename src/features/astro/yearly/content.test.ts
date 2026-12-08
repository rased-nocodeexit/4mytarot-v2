/**
 * The written 2027 texts against the computed sky: every date they quote must be the day of a
 * computed event (ingress, station or eclipse, Zurich time), and no two signs may share
 * sentences or read like the same text with the name swapped (scaled-content check).
 */
import { describe, expect, it } from 'vitest'
import { yearlyTexts } from '@core/data/yearlyHoroscopeContent'
import { ZODIAC_ORDER } from '@core/lib/astroDay'
import { zurichDayKey } from '@/features/calendar/astro'
import { yearlyCopy } from './copy'
import { signRows, skyFacts } from './rows'
import { YEAR_PLANETS, yearSky } from './transits'

const texts = yearlyTexts('de', 2027)!
const copy = yearlyCopy('de')!
const sky = yearSky(2027)
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']

const signText = (sign: (typeof ZODIAC_ORDER)[number]) => {
  const s = texts.signs[sign]
  return [...s.summary, ...s.love, ...s.career, ...s.firstHalf, ...s.secondHalf]
}

/** Zurich days (MM-DD) of every computed event of 2027 and the turn of the year before. */
function eventDays(): Set<string> {
  const days = new Set<string>()
  const add = (iso: string | null) => {
    if (iso) days.add(zurichDayKey(new Date(iso)))
  }
  for (const planet of YEAR_PLANETS) {
    for (const s of sky.stays[planet]) {
      add(s.start)
      add(s.end)
    }
    for (const r of sky.retrogrades[planet]) {
      add(r.start.time)
      add(r.end.time)
    }
  }
  for (const e of sky.eclipses) add(e.time)
  return days
}

describe('German 2027 texts', () => {
  it('has every section for all 12 signs', () => {
    for (const sign of ZODIAC_ORDER) {
      const s = texts.signs[sign]
      expect(s.summary).toHaveLength(3)
      for (const part of [s.love, s.career, s.firstHalf, s.secondHalf]) expect(part.length).toBeGreaterThan(0)
      expect(s.description.length).toBeLessThanOrEqual(160)
      expect(s.description.length).toBeGreaterThan(110)
    }
  })

  it('keeps titles short, with at most three modifiers', () => {
    expect(copy.hubMetaTitle(2027)).toBe('Jahreshoroskop 2027: alle 12 Sternzeichen im Überblick')
    expect(copy.signMetaTitle(2027, 'Widder')).toBe('Jahreshoroskop 2027 Widder: Liebe, Beruf & Geld')
    expect(copy.signMetaTitle(2027, 'Wassermann').length).toBeLessThanOrEqual(60)
    expect(copy.hubMetaDescription(2027).length).toBeLessThanOrEqual(160)
  })

  it('quotes only dates of computed events', () => {
    const days = eventDays()
    const re = new RegExp(`(\\d{1,2})\\. (${MONTHS.join('|')})`, 'g')
    const wrong: string[] = []
    const all = [texts.hubIntro, ...texts.hubOverview, ...ZODIAC_ORDER.flatMap(signText), ...ZODIAC_ORDER.map((s) => texts.signs[s].description)]
    for (const paragraph of all) {
      for (const m of paragraph.matchAll(re)) {
        const key = `2027-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`
        // "13. Dezember 2026" is not quoted; Jupiter's station of 2026 is the only earlier event.
        if (!days.has(key)) wrong.push(`${m[0]} in: ${paragraph.slice(0, 60)}…`)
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
      // A sentence ends after a letter ("am 6. Februar" does not end one).
      for (const sentence of text.split(/(?<=[a-zäöüß][.!?])\s+/)) {
        const key = sentence.toLowerCase().trim()
        if (key.length < 40) continue
        expect(sentences.get(key), `"${sentence}" in ${sign} and ${sentences.get(key)}`).toBeUndefined()
        sentences.set(key, sign)
      }
      grams[sign] = trigrams(text.toLowerCase().replace(/[^a-zäöüß0-9 ]/g, ' ').split(/\s+/).filter(Boolean))
    }
    for (const a of ZODIAC_ORDER) {
      for (const b of ZODIAC_ORDER) {
        if (a >= b) continue
        const inter = [...grams[a]].filter((g) => grams[b].has(g)).length
        const jaccard = inter / (grams[a].size + grams[b].size - inter)
        expect(jaccard, `${a} / ${b}`).toBeLessThan(0.12)
      }
    }
  })

  it('has between 420 and 750 written words per sign', () => {
    for (const sign of ZODIAC_ORDER) {
      const words = signText(sign).join(' ').split(/\s+/).length
      expect(words, sign).toBeGreaterThan(420)
      expect(words, sign).toBeLessThan(750)
    }
  })
})

describe('computed rows', () => {
  it('words the key periods of Leo from the sky', () => {
    const rows = signRows(sky, 'leo', copy, 'de-DE')
    expect(rows[0]).toMatchObject({ when: '13. Dezember 2026 – 13. April', what: 'Jupiter rückläufig (im Löwen)', strong: true })
    expect(rows.find((r) => r.what.startsWith('Totale Sonnenfinsternis'))).toMatchObject({ when: '2. August', what: 'Totale Sonnenfinsternis im Löwen (9°)' })
    expect(rows.find((r) => r.what === 'Jupiter in der Jungfrau')).toMatchObject({ when: 'ab 26. Juli', forYou: '2. Bereich: Geld, Besitz und Selbstwert' })
    expect(rows.find((r) => r.what === 'Saturn im Widder')).toMatchObject({ when: 'das ganze Jahr', forYou: '9. Bereich: Reisen, Weiterbildung und Weltbild (Trigon zu deinem Zeichen)' })
  })

  it('summarises the year for the hub', () => {
    const facts = Object.fromEntries(skyFacts(sky, copy, 'de-DE').map((f) => [f.label, f.text]))
    expect(facts.Jupiter).toBe('im Löwen bis 26. Juli, in der Jungfrau ab 26. Juli; rückläufig 13. Dezember 2026 – 13. April (im Löwen)')
    expect(facts.Venus).toBe('Venus läuft 2027 nicht rückläufig.')
    expect(facts['Merkur rückläufig']).toBe(
      '9. Februar – 3. März (in den Fischen → im Wassermann) · 10. Juni – 4. Juli (im Krebs → in den Zwillingen) · 7. Oktober – 28. Oktober (im Skorpion → in der Waage)',
    )
  })
})
