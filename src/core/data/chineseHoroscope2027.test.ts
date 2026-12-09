/**
 * The German 2027 texts: complete for all twelve animals, within the length range, no shared
 * sentences and no two animals that read like the same text with the name swapped
 * (scaled-content check), no predictive wording; the hub meta and headings match the year
 * table.
 */
import { describe, expect, it } from 'vitest'
import { CHINESE_HOROSCOPE_META } from './astroSeoMeta'
import { chineseHoroscope2027 } from './chineseHoroscope2027'
import { chineseYearRow, formatDateDe } from './chineseNewYear'
import { CHINESE_ZODIAC_SIGNS } from './chineseZodiacSigns'

const texts = chineseHoroscope2027('de')!
const ANIMALS = CHINESE_ZODIAC_SIGNS.map((s) => s.key as keyof typeof texts.animals)
const animalText = (a: (typeof ANIMALS)[number]) => {
  const t = texts.animals[a]
  return [t.intro, t.love, t.career, t.family, t.wellbeing, t.mantra, t.question].join(' ')
}
const words = (s: string) => s.split(/\s+/).filter(Boolean).length

describe('Chinese horoscope 2027 texts', () => {
  it('exists in German only', () => {
    for (const locale of ['en', 'fr', 'it', 'es', 'tr'] as const) expect(chineseHoroscope2027(locale)).toBeNull()
  })

  it('has every part for all 12 animals, 350 to 500 words each', () => {
    expect(Object.keys(texts.animals).sort()).toEqual([...ANIMALS].sort())
    for (const a of ANIMALS) {
      const t = texts.animals[a]
      for (const part of [t.relation, t.intro, t.love, t.career, t.family, t.wellbeing, t.mantra, t.question]) expect(part.trim().length, a).toBeGreaterThan(0)
      expect(words(t.intro), a).toBeGreaterThanOrEqual(50)
      expect(words(t.love), a).toBeGreaterThanOrEqual(50)
      expect(words(t.career), a).toBeGreaterThanOrEqual(50)
      expect(t.question.endsWith('?'), a).toBe(true)
      expect(t.mantra).toMatch(/^„.+“$/)
      const n = words(animalText(a))
      expect(n, a).toBeGreaterThanOrEqual(350)
      expect(n, a).toBeLessThanOrEqual(500)
    }
  })

  it('shares no sentence between two animals, and no animal reads like another', () => {
    const seen = new Map<string, string>()
    const trigrams = (text: string) => {
      const w = text.toLowerCase().replace(/[^a-zäöüß0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
      return new Set(w.slice(2).map((_, i) => w.slice(i, i + 3).join(' ')))
    }
    const grams: Record<string, Set<string>> = {}
    for (const a of ANIMALS) {
      for (const sentence of animalText(a).split(/(?<=[a-zäöüß“][.!?])\s+/)) {
        const key = sentence.toLowerCase().trim()
        if (key.length < 40) continue
        expect(seen.get(key), `"${sentence}" in ${a} and ${seen.get(key)}`).toBeUndefined()
        seen.set(key, a)
      }
      grams[a] = trigrams(animalText(a))
    }
    for (const a of ANIMALS) {
      for (const b of ANIMALS) {
        if (a >= b) continue
        const inter = [...grams[a]].filter((g) => grams[b].has(g)).length
        expect(inter / (grams[a].size + grams[b].size - inter), `${a} / ${b}`).toBeLessThan(0.08)
      }
    }
  })

  it('reflects instead of predicting, and gives no health advice', () => {
    const banned = /\b(wirst|garantiert|mit Sicherheit|Krankheit|Arzt|Ärztin|Diät|Medikament|Unglück)\b/i
    for (const a of ANIMALS) expect(animalText(a), a).not.toMatch(banned)
    for (const p of texts.newYear) expect(p).not.toMatch(banned)
  })
})

describe('hub', () => {
  it('names the New Year date of the year table', () => {
    const row = chineseYearRow(2027)!
    expect(row).toMatchObject({ sign: 'goat', element: 'fire', start: '2027-02-06' })
    expect(texts.bannerTitle).toBe(`2027: Jahr der Feuer-Ziege (ab ${formatDateDe(row.start, false)})`)
    expect(texts.bannerText).toContain(formatDateDe(row.start))
    expect(texts.bannerText).toContain(formatDateDe(row.end))
    expect(new Date(`${row.start}T12:00:00Z`).getUTCDay()).toBe(6) // "Samstag, den 6. Februar"
    expect(texts.newYear[0]).toContain('Samstag, den 6. Februar')
    expect(texts.newYear[0]).toContain(formatDateDe(chineseYearRow(1967)!.start))
    expect(texts.newYearTitle).toBe('Chinesisches Neujahr 2027: Datum und Tier')
    const facts = Object.fromEntries(texts.newYearFacts.map((f) => [f.label, f.value]))
    expect(facts.Datum).toBe(`Samstag, ${formatDateDe(row.start)}`)
    expect(facts.Dauer).toBe(`${formatDateDe(row.start)} bis ${formatDateDe(row.end)}`)
    // Lantern Festival: 15th day of the first month.
    const lantern = new Date(`${row.start}T00:00:00Z`)
    lantern.setUTCDate(lantern.getUTCDate() + 14)
    expect(facts.Laternenfest).toBe(formatDateDe(lantern.toISOString().slice(0, 10)))
  })

  it('keeps titles and descriptions within the limits', () => {
    // CHINESE_HOROSCOPE_META reads its year when loaded; the 2027 wording applies from November 2026.
    const meta = CHINESE_HOROSCOPE_META.de
    expect(meta.title.length).toBeLessThanOrEqual(60)
    expect(meta.description.length).toBeGreaterThanOrEqual(120)
    expect(meta.description.length).toBeLessThanOrEqual(160)
    if (meta.title.includes('2027')) {
      expect(meta.title).toBe('Chinesisches Horoskop 2027: Jahr der Feuer-Ziege & Rechner')
      expect(meta.description).toContain('Am 6. Februar beginnt das Jahr der Feuer-Ziege')
    }
    expect(texts.animalTitle('Ziege')).toBe('Ziege im Jahr der Feuer-Ziege 2027')
    expect(texts.tableTitle.length).toBeLessThanOrEqual(70)
  })
})
