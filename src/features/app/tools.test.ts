import { describe, expect, it } from 'vitest'
import { BIRTH_CARD_COPY } from '@core/data/birthCardContent'
import { LOVE_TAROT_COPY } from '@core/data/loveTarotContent'
import { GROUP_PAGE_LABELS } from '@core/data/tarotGroupContent'
import { YEAR_CARD_COPY } from '@core/data/yearCardContent'
import { YEAR_CARD_REFLECTION } from '@core/data/yearCardReflection'
import { YES_NO_COPY } from '@core/data/yesNoContent'
import { yesNoReason } from '@core/data/yesNoReasons'
import { birthCards } from '@core/utils/birthCard'
import { yearCard } from '@core/utils/yearCard'
import { QUICK_DRAW_COPY } from '@/features/reading/quickDrawCopy'
import { LOCALES } from '@/routes/locales'
import { buildAppTools } from './tools'
import { forApp, forAppDeep } from './appWording'

/** Every string anywhere in a value. */
function strings(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]]
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k))
  return []
}

describe('app tools bundle', () => {
  it.each(LOCALES)('is complete in %s: 78 yes/no and love cards, 22 birth and year cards, no empty text', async (lang) => {
    const tools = await buildAppTools(lang)
    expect(tools.lang).toBe(lang)
    expect(tools.names).toHaveLength(78)
    expect(tools.yesNo.cards.map((c) => c.id)).toEqual(Array.from({ length: 78 }, (_, i) => i))
    expect(tools.love.cards.map((c) => c.id)).toEqual(Array.from({ length: 78 }, (_, i) => i))
    expect(tools.birthCard.cards.map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => i))
    expect(tools.yearCard.cards.map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => i))
    for (const card of tools.love.cards) expect(card.texts.length, `love ${card.id}`).toBeGreaterThan(0)
    for (const card of tools.yesNo.cards) {
      expect(['yes', 'no', 'maybe']).toContain(card.answer)
      expect(card.text).toBe(forApp(lang, yesNoReason(lang, card.id)))
    }
    const empty = strings(tools).filter(([, s]) => !s.trim())
    expect(empty, empty.map(([p]) => p).join(', ')).toEqual([])
    // Card placeholders of the birth-card copy are filled with the deck's names.
    expect(strings(tools.birthCard).filter(([, s]) => /\{c\d+\}/.test(s))).toEqual([])
  }, 60_000)

  it('has a version that changes with the content', async () => {
    const [de, de2, en] = await Promise.all([buildAppTools('de'), buildAppTools('de'), buildAppTools('en')])
    expect(de.version).toMatch(/^[0-9a-f]{16}$/)
    expect(de.version).toBe(de2.version)
    expect(de.version).not.toBe(en.version)
  })
})


describe('tool algorithms the app re-implements (test vectors for docs/app/API.md)', () => {
  it('birth cards', () => {
    expect(birthCards(14, 3, 1985)).toMatchObject({ total: 2002, steps: [2002, 4], number: 4, personality: 4, soul: 4, middle: null })
    expect(birthCards(6, 5, 1969)).toMatchObject({ total: 1980, steps: [1980, 18, 9], personality: 18, soul: 9, middle: null })
    expect(birthCards(1, 1, 1997)).toMatchObject({ total: 1999, steps: [1999, 28, 10, 1], personality: 10, soul: 1, middle: null })
    // 19 → 10 → 1: The Sun with the Wheel of Fortune and the Magician.
    expect(birthCards(1, 1, 1988)).toMatchObject({ total: 1990, steps: [1990, 19, 10, 1], personality: 19, middle: 10, soul: 1 })
    // 22 stands for The Fool (card 0); its soul card is 4.
    expect(birthCards(1, 1, 1991)).toMatchObject({ total: 1993, steps: [1993, 22, 4], number: 22, personality: 0, soul: 4 })
    expect(() => birthCards(30, 2, 2000)).toThrow(RangeError)
    expect(() => birthCards(29, 2, 1999)).toThrow(RangeError)
  })

  it('year cards', () => {
    // 14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10.
    expect(yearCard(14, 3, 2027)).toBe(10)
    // 29 February counts in every year: 29 + 2 + 2027 = 2058 → 15.
    expect(yearCard(29, 2, 2027)).toBe(15)
    // 1 + 1 + 1991 = 1993 → 22 → The Fool (0).
    expect(yearCard(1, 1, 1991)).toBe(0)
    expect(() => yearCard(31, 4, 2027)).toThrow(RangeError)
  })
})

describe('app tools bundle, milestone 4', () => {
  it.each(LOCALES)('has the 12 life path texts in %s; Rauhnächte only in German', async (lang) => {
    const tools = await buildAppTools(lang, 2026)
    expect(tools.lifePath.texts.map((t) => t.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33])
    expect(tools.lifePath.masterNumbers).toEqual([11, 22, 33])
    for (const t of tools.lifePath.texts) expect(t.keywords).toHaveLength(3)
    expect(tools.lifePath.copy.faq.length).toBeGreaterThan(0)
    expect(tools.rauhnaechte !== undefined).toBe(lang === 'de')
  }, 60_000)

  it('dates the twelve nights of the season and fills the sheet title', async () => {
    const r = (await buildAppTools('de', 2026)).rauhnaechte!
    expect(r.seasonLabel).toBe('2026/27')
    expect(r.nights).toHaveLength(12)
    expect(r.nights[0]).toMatchObject({ night: 1, label: '24./25. Dezember', start: '2026-12-24', month: 'Januar' })
    expect(r.nights[7]).toMatchObject({ label: '31. Dezember/1. Januar', start: '2026-12-31' })
    expect(r.nights[11]).toMatchObject({ label: '4./5. Januar', start: '2027-01-04', month: 'Dezember' })
    expect(r.guide.wishes.sheetTitle).toBe('Meine 13 Wünsche für 2027')
    expect(r.counts).toHaveLength(3)
    expect(r.explainer.length).toBeGreaterThan(0)
  })
})

describe('app tools bundle, milestone 5 (the rest of the tool pages)', () => {
  it.each(LOCALES)('carries the tables, lists and FAQs of the tool pages in %s, from the page copy', async (lang) => {
    const tools = await buildAppTools(lang, 2026)
    const yn = YES_NO_COPY[lang]
    expect(tools.yesNo.table).toEqual({ title: yn.tableTitle, intro: forApp(lang, yn.tableIntro) })
    expect(tools.yesNo.faq.title).toBe(GROUP_PAGE_LABELS[lang].faq)
    expect(tools.yesNo.faq.items.map((f) => f.question)).toEqual(yn.faq.map((f) => f.q.trim()))
    expect(tools.love.faq.items).toHaveLength(LOVE_TAROT_COPY[lang].faq.length)
    expect(tools.birthCard.faq.items).toHaveLength(BIRTH_CARD_COPY[lang].faq.length)
    expect(tools.yearCard.faq.items).toHaveLength(YEAR_CARD_COPY[lang].faq.length)
    // Card placeholders are filled; the year-card templates keep theirs for the app.
    for (const part of [tools.love.faq, tools.birthCard.faq, tools.birthCard.table, tools.birthCard.list]) {
      expect(strings(part).filter(([, s]) => /\{c\d+\}/.test(s))).toEqual([])
    }
    expect(tools.yearCard.list.heading).toContain('{card}')
    expect(tools.yearCard.list.sums).toContain('{sums}')
    expect(tools.yearCard.faq.items.some((f) => f.answer.includes('{year}'))).toBe(true)
    expect(tools.quickDraw).toEqual(forAppDeep(lang, QUICK_DRAW_COPY[lang]))
  }, 60_000)

  it.each(LOCALES)('carries the year card questions, examples and method section in %s, placeholders filled', async (lang) => {
    const { reflection } = (await buildAppTools(lang, 2026)).yearCard
    expect(reflection.cards.map((c) => c.id)).toEqual(Array.from({ length: 22 }, (_, i) => i))
    for (const card of reflection.cards) expect(card.questions.length, `card ${card.id}`).toBeGreaterThanOrEqual(2)
    expect(reflection.method.differ).toHaveLength(YEAR_CARD_REFLECTION[lang].method.differ.length)
    expect(strings(reflection).filter(([, s]) => /\{\w+\}/.test(s))).toEqual([])
    // The worked example: 14 March 2027 → 10 with our method, 19 with the plain digit sum.
    expect(reflection.method.differ[0].text).toContain('14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10')
    expect(reflection.method.differ[0].text).toContain('1 + 4 + 3 + 2 + 0 + 2 + 7 = 19')
  }, 60_000)

  it('lists every birth-card number 2–22 with its cards, as the page table does', async () => {
    const { rows } = (await buildAppTools('en', 2026)).birthCard.table
    expect(rows.map((r) => r.number)).toEqual(Array.from({ length: 21 }, (_, i) => i + 2))
    expect(rows.find((r) => r.number === 19)).toEqual({ number: 19, path: [19, 10, 1], personality: 19, middle: 10, soul: 1 })
    expect(rows.find((r) => r.number === 22)).toEqual({ number: 22, path: [22, 4], personality: 0, middle: null, soul: 4 })
    expect(rows.find((r) => r.number === 7)).toEqual({ number: 7, path: [7], personality: 7, middle: null, soul: 7 })
  })
})

describe('app wording of website copy', () => {
  it.each(LOCALES)('speaks of the device and tapping, never of a browser or clicking, in %s', async (lang) => {
    const json = JSON.stringify(await buildAppTools(lang))
    expect(json).not.toMatch(/browser|navegador|navigateur|tarayıcı|in one click|mit einem Klick|con un clic|en un clic|tek tıkla/i)
  })
})
