import { describe, expect, it } from 'vitest'
import { birthCards } from '@core/utils/birthCard'
import { LIFE_PATH_NUMBERS, daysInMonth, lifePath, rootNumber } from '@core/utils/lifePath'
import { tarotDE } from '@core/data/tarotTranslations/de'
import { tarotEN } from '@core/data/tarotTranslations/en'
import { tarotES } from '@core/data/tarotTranslations/es'
import { frTarotTranslations } from '@core/data/tarotTranslations/fr'
import { tarotIT } from '@core/data/tarotTranslations/it'
import { trTarotTranslations } from '@core/data/tarotTranslations/tr'
import { LOCALES, type Locale } from '@/routes/locales'
import { LIFE_PATH_CONTENT, fillLifePath, lifePathAnchor, lifePathHeading, lifePathText, type LifePathContent } from './content'

const PARTS = ['essence', 'strengths', 'shadows', 'love', 'work', 'question'] as const
const words = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length
const fullText = (c: LifePathContent, n: number) => PARTS.map((p) => lifePathText(c, n)[p]).join(' ')
const lower = (locale: Locale, s: string) => s.toLocaleLowerCase(locale)

/** Words per number (all six parts). Turkish packs more into a word; the Romance languages need more. */
const WORD_RANGE: Record<Locale, [number, number]> = {
  de: [180, 260],
  en: [180, 280],
  es: [190, 300],
  it: [190, 300],
  fr: [190, 300],
  tr: [140, 230],
}
/** The market's term for the number, as people search it (Turkish: stem of "sayısı" / "sayın"). */
const TERM: Record<Locale, string> = {
  de: 'lebenszahl',
  en: 'life path number',
  es: 'número de vida',
  it: 'numero del destino',
  fr: 'chemin de vie',
  tr: 'yaşam yolu sayı',
}
/** Card names as the site's deck has them (VII and II are named in the tarot section). */
const CARD_NAMES: Record<Locale, Record<number, { name: string }>> = {
  de: tarotDE,
  en: tarotEN,
  es: tarotES,
  it: tarotIT,
  fr: frTarotTranslations,
  tr: trTarotTranslations,
}
const NO_PROMISES: Record<Locale, RegExp> = {
  de: /\bwirst du (bestimmt|sicher)|\bgarantiert\b|\bvorherbestimmt\b/i,
  en: /\byou will (definitely|certainly|surely)\b|\bguaranteed\b|\bpredestined\b/i,
  es: /\bseguro que (vas|tendrás)|\bgarantizad[oa]\b|\bpredestinad[oa]\b/i,
  it: /\bsicuramente (avrai|sarai)|\bgarantit[oa]\b|\bpredestinat[oa]\b/i,
  fr: /\btu vas forcément|\bgaranti(e)?\b|\bprédestiné(e)?\b/i,
  tr: /kesinlikle olacaksın|garantili|alnına yazılmış/i,
}

/** Whole words only, with Unicode letters as word characters (\b would split "yaşandığında"). */
const wordRe = (list: string[]) => new RegExp(`(?<!\\p{L})(${list.join('|')})(?!\\p{L})`, 'iu')
const GERMAN = wordRe(['und', 'nicht', 'oder', 'deine?', 'Zahl', 'Lebenszahl', 'Meisterzahl', 'Grundzahl', 'Quersumme', 'Schicksalszahl', 'Rechenweg', 'berechnen', 'Bedeutung'])
const ENGLISH = wordRe(['the', 'and', 'your', 'with', 'number'])

/** Every string of a locale's content, for the language checks. */
function allStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(allStrings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(allStrings)
  return []
}

describe.each(LOCALES)('life path content (%s)', (locale) => {
  const c = LIFE_PATH_CONTENT[locale]
  const { copy } = c

  it('has one text per life path number, in order', () => {
    expect(c.texts.map((t) => t.number)).toEqual([...LIFE_PATH_NUMBERS])
  })

  it('fills every part of every number', () => {
    for (const t of c.texts) {
      for (const part of PARTS) expect(t[part].trim().length, `${t.number} ${part}`).toBeGreaterThan(40)
      expect(t.name.length).toBeGreaterThan(5)
      expect(new Set(t.keywords).size).toBe(3)
      expect(t.question.endsWith('?'), `${t.number} question`).toBe(true)
    }
  })

  it('gives every number a substantial text', () => {
    const [min, max] = WORD_RANGE[locale]
    for (const n of LIFE_PATH_NUMBERS) {
      const count = words(fullText(c, n))
      expect(count, `${locale} ${n}: ${count} words`).toBeGreaterThanOrEqual(min)
      expect(count, `${locale} ${n}: ${count} words`).toBeLessThanOrEqual(max)
    }
  })

  it('talks about its own number with the market term and shares no sentence with another', () => {
    const owner = new Map<string, number>()
    for (const n of LIFE_PATH_NUMBERS) {
      const essence = lifePathText(c, n).essence
      expect(lower(locale, essence), `${locale} ${n}`).toContain(TERM[locale])
      expect(essence).toMatch(new RegExp(`(?<!\\d)${n}(?!\\d)`))
      for (const sentence of fullText(c, n).split(/(?<=[.?!])\s+/)) {
        const key = sentence.toLowerCase().replace(/\d+/g, '#')
        if (key.length < 25) continue
        expect(owner.get(key) ?? n, sentence).toBe(n)
        owner.set(key, n)
      }
    }
    expect(new Set(c.texts.map((t) => t.name)).size).toBe(12)
    expect(new Set(c.texts.map((t) => t.question)).size).toBe(12)
  })

  it('makes no promises about the future', () => {
    const all = [...c.texts.flatMap((t) => PARTS.map((p) => t[p])), ...copy.faq.map((f) => f.answer)].join(' ')
    expect(all).not.toMatch(NO_PROMISES[locale])
  })

  it('gives each number a unique anchor, a heading with the market term, and unique section ids', () => {
    const anchors = LIFE_PATH_NUMBERS.map((n) => lifePathAnchor(c, n))
    expect(new Set(anchors).size).toBe(12)
    for (const a of [...anchors, ...Object.values(c.ids)]) expect(a).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(new Set(Object.values(c.ids)).size).toBe(Object.keys(c.ids).length)
    expect(lower(locale, lifePathHeading(c, 7))).toContain(TERM[locale])
    expect(lifePathHeading(c, 33)).toContain('33')
    for (const s of [c.numberName, c.heading, c.keywordsLabel, copy.result.readMore]) expect(s).toContain('{n}')
    for (const s of [copy.result.master, copy.result.readRoot, copy.labels.master, copy.labels.root]) expect(s).toContain('{root}')
  })

  it('has a meta title of at most 60 characters and a description of 120-155, both with the market term', () => {
    expect(copy.title.length, copy.title).toBeLessThanOrEqual(60)
    expect(copy.description.length, copy.description).toBeGreaterThanOrEqual(locale === 'de' ? 140 : 120)
    expect(copy.description.length, copy.description).toBeLessThanOrEqual(155)
    for (const s of [copy.title, copy.description, copy.h1, copy.linkLabel]) expect(lower(locale, s)).toContain(TERM[locale])
  })

  it('has the method, difference, limits, tarot and FAQ sections filled', () => {
    expect(copy.how.length).toBe(4)
    for (const p of [...copy.difference.paragraphs, ...copy.limits.paragraphs]) expect(words(p)).toBeGreaterThan(30)
    expect(copy.limits.paragraphs.length).toBe(3)
    expect(copy.faq.length).toBeGreaterThanOrEqual(5)
    expect(new Set(copy.faq.map((f) => f.question)).size).toBe(copy.faq.length)
    for (const f of copy.faq) expect(f.question.endsWith('?'), f.question).toBe(true)
  })

  it('names the Chariot (VII) and the High Priestess (II) as the site deck does', () => {
    expect(copy.tarot.text).toContain(CARD_NAMES[locale][7].name)
    expect(copy.tarot.text).toContain(CARD_NAMES[locale][2].name)
  })

  it('works the examples with the dates the calculator is checked with below', () => {
    const page = [...copy.how, copy.example, copy.method].join(' ')
    for (const n of ['1992', '1996', '1985']) expect(page).toContain(n)
    expect(page).toMatch(/(?<!\d)33(?!\d)/)
  })

  it.skipIf(locale === 'de')('contains no German', () => {
    for (const s of allStrings(c)) {
      expect(s, s).not.toMatch(GERMAN)
      expect(s, s).not.toMatch(/[äßÄ]/)
    }
  })

  it.skipIf(locale === 'de' || locale === 'en')('contains no English', () => {
    // The Italian difference section quotes the English «destiny number» on purpose.
    for (const s of allStrings(c).map((x) => x.replace(/«destiny number»/gi, ''))) expect(s, s).not.toMatch(ENGLISH)
  })
})

describe('German page copy (unchanged)', () => {
  const de = LIFE_PATH_CONTENT.de
  it('keeps the keyword-research title, H1, anchors and headings', () => {
    expect(de.copy.title).toBe('Lebenszahl berechnen: Numerologie-Rechner mit Bedeutung')
    expect(de.copy.h1).toBe('Lebenszahl berechnen')
    expect(lifePathAnchor(de, 7)).toBe('lebenszahl-7')
    expect(lifePathHeading(de, 7)).toBe('Lebenszahl 7: Bedeutung')
    expect(lifePathHeading(de, 33)).toBe('Lebenszahl 33: Bedeutung')
    expect(de.copy.difference.title).toBe('Lebenszahl und Schicksalszahl: der Unterschied')
    expect(de.copy.limits.title).toBe('Grenzen der Numerologie')
  })

  it('fills placeholders', () => {
    expect(fillLifePath(de.copy.result.readMore, { n: 11 })).toBe('Bedeutung der Lebenszahl 11 lesen')
    expect(fillLifePath(de.copy.result.master, { root: 2 })).toBe('Meisterzahl mit der Grundzahl 2')
    expect(fillLifePath(de.numberName, { n: 7 })).toBe('Lebenszahl 7')
  })
})

describe('the six languages', () => {
  it('each have their own title, H1 and anchor prefix', () => {
    const all = LOCALES.map((l) => LIFE_PATH_CONTENT[l])
    expect(new Set(all.map((c) => c.copy.title)).size).toBe(6)
    expect(new Set(all.map((c) => c.copy.h1)).size).toBe(6)
    expect(new Set(all.map((c) => c.anchor)).size).toBe(6)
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
