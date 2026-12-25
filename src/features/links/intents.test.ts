import { describe, expect, it } from 'vitest'
import { YEAR_CARD_COPY, fillYearCard } from '@core/data/yearCardContent'
import { FIRST_CARD_META } from '@/features/reading/content'
import { QUICK_DRAW_COPY } from '@/features/reading/quickDrawCopy'
import { LOCALES, type Locale } from '@/routes/locales'
import { TITLE_MAX, pageTitle } from '@/seo/metadata'

/**
 * One intent per page around free tarot: the tarotOnline page carries the head term in its h1 and
 * title, the home page the breadth of the site. Search Console 2026 showed tarotOnline for the head
 * searches, so the term must not move back to the home page.
 */
const HEAD_TERM: Record<Locale, { h1: string; words: RegExp }> = {
  de: { h1: 'Tarotkarten online legen – kostenlos', words: /online legen|kostenlos|gratis/i },
  en: { h1: 'Free Online Tarot Reading', words: /free|online|reading/i },
  es: { h1: 'Tirada de tarot gratis online', words: /gratis|online|tirada/i },
  fr: { h1: 'Tirage tarot gratuit en ligne', words: /gratuit|en ligne|tirage/i },
  // Natives search "tarocchi online gratis" first (autocomplete, Dec 2026), so it leads the h1.
  it: { h1: 'Tarocchi online gratis: la tua lettura', words: /gratis|online|lettura/i },
  tr: { h1: 'Ücretsiz Online Tarot Falı Bak', words: /ücretsiz|online|fal/i },
}

const table = async (locale: Locale) => ((await import(`@core/i18n/translations/${locale}.ts`)) as Record<string, Record<string, string>>)[locale]

describe.each([...LOCALES])('free-tarot pages in %s', (locale) => {
  it('gives the head term to the tarot online page only', async () => {
    const t = await table(locale)
    expect(t['tarotOnline.h1']).toBe(HEAD_TERM[locale].h1)
    for (const key of ['hero.h1', 'meta.title']) expect(t[key], key).not.toMatch(HEAD_TERM[locale].words)
    expect(t['hero.h1']).toMatch(/taro/i)
  })

  it('has distinct titles within 60 characters that keep the brand where it fits', async () => {
    const t = await table(locale)
    const titles = ['meta.title', 'tarotOnline.meta.title', 'reading.meta.title', 'tarotFree.meta.title'].map((k) => pageTitle(t[k]))
    titles.push(pageTitle(FIRST_CARD_META[locale].title), fillYearCard(YEAR_CARD_COPY[locale].title, { year: 2027 }))
    expect(new Set(titles).size).toBe(titles.length)
    for (const title of titles) expect(title.length, title).toBeLessThanOrEqual(TITLE_MAX)
    expect(titles[1]).toMatch(/ \| 4mytarot$/)
    for (const key of ['meta.description', 'tarotOnline.meta.description']) expect(t[key].length, key).toBeLessThanOrEqual(160)
  })

  it('keeps "Kartenlegen" on the tarot online page, not on the free-or-Premium page (German)', async () => {
    if (locale !== 'de') return
    const t = await table(locale)
    expect(t['tarotOnline.meta.title']).toMatch(/Kartenlegen/)
    for (const key of ['tarotFree.meta.title', 'tarotFree.h1']) expect(t[key], key).not.toMatch(/Kartenlegen|Karten legen/)
  })

  it('leaves no placeholder in the tool and year card copy', () => {
    const copy = YEAR_CARD_COPY[locale]
    const vars = { year: 2028, steps: 'S', card: 'C', count: 13, cards: 'L', min: 1, max: 2, n: 3, sums: '4' }
    for (const text of [copy.h1, copy.title, copy.lead, copy.example, copy.listYear, copy.cardHeading, copy.sums, copy.notInYear, ...copy.faq.flatMap((f) => [f.q, f.a])]) {
      expect(fillYearCard(text, vars)).not.toMatch(/[{}]|2027/)
      for (const [, key] of text.matchAll(/\{(\w+)\}/g)) expect(Object.keys(vars)).toContain(key)
    }
    expect(QUICK_DRAW_COPY[locale].pick).toContain('{position}')
    expect(QUICK_DRAW_COPY[locale].meaning).toContain('{card}')
  })
})
