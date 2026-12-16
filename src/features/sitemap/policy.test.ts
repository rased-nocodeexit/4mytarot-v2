import { describe, expect, it } from 'vitest'
import { yearlyTextsModified } from '@core/data/yearlyHoroscopeContent'
import { LOCALES, type Locale } from '@/routes/locales'
import { enumerateStaticRoutes, href, type Route } from '@/routes/registry'
import { SPREADS_COPY } from '@/features/spreads/copy'
import { publishedStaticRoutes } from './routes'
import { codeContentModified } from './contentDates'
import { buildSiteMapSections } from './html'
import {
  blogEntries,
  dbEntries,
  escapeXml,
  guideEntries,
  hreflangMap,
  inCalendarSitemapWindow,
  inCrawlFocus,
  isCalendarMonthIndexable,
  isCalendarYearIndexable,
  isSitemapRoute,
  latestLastmod,
  sitemapIndexXml,
  staticRouteEntries,
  TOMORROW_ROUTE_KEYS,
  tomorrowEntries,
  urlsetXml,
  type DbDoc,
} from './policy'

const abs = (p: string) => `https://4mytarot.com${p}`
// What data.ts lists: every static route minus spread pages that are drafts in a language.
const ROUTES = Object.fromEntries(LOCALES.map((l) => [l, publishedStaticRoutes(l)])) as Record<Locale, Route[]>

describe('static routes', () => {
  const main = staticRouteEntries(ROUTES, 'main', abs, () => undefined)
  const astro = staticRouteEntries(ROUTES, 'astro', abs, () => undefined)
  const all = [...main, ...astro].map((e) => e.loc)

  it('leaves out every private route', () => {
    for (const path of [
      '/de/anmelden/',
      '/de/profil/',
      '/de/mein-bereich/',
      '/de/meine-legungen/',
      '/de/checkout/success/',
      '/de/passwort-zuruecksetzen/',
      '/de/astro-profil/',
      '/de/partner/dashboard/',
      '/de/partner/set-password/',
      '/en/login/',
    ]) {
      expect(all).not.toContain(abs(path))
    }
    expect(isSitemapRoute({ key: 'partnerArea', section: 'dashboard' })).toBe(false)
    expect(isSitemapRoute({ key: 'faq' })).toBe(true)
  })

  it('keeps the public pages, the partner signup page and Rauhnächte (German only)', () => {
    for (const path of ['/de/', '/en/', '/de/legung/', '/de/partner/', '/de/seitenuebersicht/', '/de/tarotkarten/kelche/', '/de/rauhnaechte/', '/de/lebenszahl-berechnen/']) {
      expect(all).toContain(abs(path))
    }
    expect(all.some((u) => /\/(en|es|it|fr|tr)\/rauhnaechte\//.test(u))).toBe(false)
  })

  it('lists the life path number calculator in all six languages with reciprocal hreflang and its release dates', () => {
    const urls = {
      de: abs('/de/lebenszahl-berechnen/'),
      en: abs('/en/life-path-number-calculator/'),
      es: abs('/es/calcular-numero-de-vida/'),
      it: abs('/it/calcolo-numero-del-destino/'),
      fr: abs('/fr/calcul-chemin-de-vie/'),
      tr: abs('/tr/yasam-yolu-sayisi-hesaplama/'),
    }
    const dated = staticRouteEntries(ROUTES, 'main', abs, codeContentModified)
    const entries = dated.filter((e) => Object.values(urls).includes(e.loc))
    expect(entries.map((e) => e.loc)).toEqual(LOCALES.map((l) => urls[l]))
    expect(astro.some((e) => Object.values(urls).includes(e.loc))).toBe(false)
    for (const e of entries) expect(e.alternates).toEqual({ ...urls, 'x-default': urls.de })
    expect(entries.map((e) => e.lastmod)).toEqual(LOCALES.map((l) => (l === 'de' ? '2026-12-09' : '2026-12-12')))
  })

  it('splits astro pages into their own part, one URL per page and locale', () => {
    expect(astro.map((e) => e.loc)).toContain(abs('/de/horoskope/heute/widder/'))
    expect(main.map((e) => e.loc)).not.toContain(abs('/de/horoskope/heute/widder/'))
    // 12 signs × (profile + daily + weekly + 4 areas) + 12 Chinese signs, plus (new in v2) the moon
    // calendar, next full moon, retrograde and ascendant pages and, for each of the 12 calendar years
    // (2024–2035), 12 months + 1 moon year + 1 retrograde year, and the year-free monthly horoscope
    // (hub + 12 signs), the tomorrow horoscope (12 signs in the 12 × 8, + hub) and the yearly horoscope 2027
    // (hub + 12 signs) — × 6 locales. (data.ts lists the tomorrow pages separately.)
    expect(astro).toHaveLength((12 * 8 + 12 + 4 + 12 * 14 + 13 + 1 + 13) * 6)
    expect(new Set(all).size).toBe(all.length)
  })

  it('keeps calendar pages of far years out of the XML sitemap (months: last year to three years ahead; year pages: to two years ahead)', () => {
    const windowed = Object.fromEntries(LOCALES.map((l) => [l, ROUTES[l].filter((r) => inCalendarSitemapWindow(r, 2026))])) as Record<Locale, Route[]>
    const locs = staticRouteEntries(windowed, 'astro', abs, () => undefined).map((e) => e.loc)
    for (const path of ['/de/mondkalender/2027/', '/de/mondkalender/januar-2025/', '/de/mondkalender/dezember-2029/', '/de/ruecklaeufige-planeten/2028/', '/de/vollmond/', '/de/mondkalender/', '/de/mondkalender/2025/', '/de/mondkalender/2028/', '/en/retrograde-planets/2025/', '/tr/ay-takvimi/2026/']) {
      expect(locs).toContain(abs(path))
    }
    for (const path of ['/de/mondkalender/dezember-2024/', '/de/mondkalender/januar-2030/', '/en/moon-calendar/december-2035/', '/tr/ay-takvimi/aralik-2035/', '/de/mondkalender/2024/', '/de/mondkalender/2029/', '/de/mondkalender/2035/', '/de/ruecklaeufige-planeten/2029/', '/en/retrograde-planets/2024/', '/tr/ay-takvimi/2033/']) {
      expect(locs).not.toContain(abs(path))
    }
    // Months of 5 years, moon and retrograde year pages of 4 years, monthly, tomorrow and yearly horoscope in every language; the yearly horoscope is not a calendar page.
    expect(locs).toHaveLength((12 * 8 + 12 + 4 + 5 * 12 + 4 * 2 + 13 + 1 + 13) * 6)
    expect(isCalendarMonthIndexable(2025, 2026)).toBe(true)
    expect(isCalendarMonthIndexable(2029, 2026)).toBe(true)
    expect(isCalendarMonthIndexable(2024, 2026)).toBe(false)
    expect(isCalendarMonthIndexable(2030, 2026)).toBe(false)
    expect(isCalendarMonthIndexable(2030, 2027)).toBe(true)
    expect(inCalendarSitemapWindow({ key: 'faq' }, 2026)).toBe(true)
    expect(isCalendarYearIndexable(2025, 2026)).toBe(true)
    expect(isCalendarYearIndexable(2028, 2026)).toBe(true)
    expect(isCalendarYearIndexable(2024, 2026)).toBe(false)
    expect(isCalendarYearIndexable(2029, 2026)).toBe(false)
    expect(isCalendarYearIndexable(2029, 2027)).toBe(true)
    expect(inCalendarSitemapWindow({ key: 'retrogradesYear', year: 2030 }, 2026)).toBe(false)
    expect(inCalendarSitemapWindow({ key: 'moonCalendarYear', year: 2027 }, 2026)).toBe(true)
  })

  it('lists the yearly horoscope 2027 in all six languages, cross-linked with hreflang', () => {
    const locs = astro.map((e) => e.loc)
    const hubs = ['/de/horoskope/2027/', '/en/horoscopes/2027/', '/fr/horoscopes/2027/', '/it/oroscopi/2027/', '/es/horoscopos/2027/', '/tr/burclar/2027/']
    const signs = ['/de/horoskope/2027/loewe/', '/en/horoscopes/2027/leo/', '/fr/horoscopes/2027/lion/', '/it/oroscopi/2027/leone/', '/es/horoscopos/2027/leo/', '/tr/burclar/2027/aslan/']
    for (const url of [...hubs, ...signs]) expect(locs).toContain(abs(url))
    for (const locale of LOCALES) {
      expect(ROUTES[locale].filter((r) => r.key === 'yearlyHoroscope' || r.key === 'yearlyHoroscopeSign')).toHaveLength(13)
    }
    // Reciprocal: every language page lists all six (itself included) and x-default = German.
    for (const list of [hubs, signs]) {
      for (const url of list) {
        const e = astro.find((x) => x.loc === abs(url))!
        expect(Object.keys(e.alternates!).sort()).toEqual([...LOCALES, 'x-default'].sort())
        expect(Object.values(e.alternates!).filter((u) => u !== abs(list[0])).sort()).toEqual(list.slice(1).map(abs).sort())
        expect(e.alternates!['x-default']).toBe(abs(list[0]))
      }
    }
  })

  it('dates the yearly pages by their texts: German 2026-12-08, the other five 2026-12-14', () => {
    // Same rule as astroLastmod in ./data.ts: the texts' own `modified`, never the build date.
    const dated = staticRouteEntries(ROUTES, 'astro', abs, (route, locale) =>
      route.key === 'yearlyHoroscope' || route.key === 'yearlyHoroscopeSign' ? yearlyTextsModified(locale, route.year)?.toISOString().slice(0, 10) : undefined,
    )
    const yearly = dated.filter((e) => /\/(?:horoskope|horoscopes|oroscopi|horoscopos|burclar)\/2027\//.test(e.loc))
    expect(yearly).toHaveLength(13 * 6)
    for (const e of yearly) expect(e.lastmod, e.loc).toBe(e.loc.includes('/de/') ? '2026-12-08' : '2026-12-14')
  })

  it('lists the yearly horoscope in the HTML sitemap of every language, with local link texts', () => {
    const labels = { de: 'Jahreshoroskop 2027 für zodiac.leo', en: 'zodiac.leo Horoscope 2027', fr: 'Horoscope zodiac.leo 2027', it: 'Oroscopo zodiac.leo 2027', es: 'Horóscopo zodiac.leo 2027', tr: 'zodiac.leo burcu 2027 yorumu' } as const
    for (const locale of LOCALES) {
      const section = buildSiteMapSections({ locale, t: (k) => k, lexicon: [], articles: [], cardName: String, guides: [] }).find((s) => s.id === 'yearly-2027')!
      expect(section.items, locale).toHaveLength(13)
      expect(section.items.map((i) => i.label), locale).toContain(labels[locale])
    }
  })

  it('lists the year-free monthly horoscope in all six languages, cross-linked with hreflang', () => {
    const locs = astro.map((e) => e.loc)
    const hubs = ['/de/horoskope/monat/', '/en/horoscopes/monthly/', '/fr/horoscopes/mois/', '/it/oroscopi/mese/', '/es/horoscopos/mensual/', '/tr/burclar/aylik/']
    for (const hub of hubs) expect(locs).toContain(abs(hub))
    const signs = ['/de/horoskope/monat/steinbock/', '/en/horoscopes/monthly/capricorn/', '/fr/horoscopes/mois/capricorne/', '/it/oroscopi/mese/capricorno/', '/es/horoscopos/mensual/capricornio/', '/tr/burclar/aylik/oglak/']
    for (const sign of signs) expect(locs).toContain(abs(sign))
    for (const locale of LOCALES) {
      expect(ROUTES[locale].filter((r) => r.key === 'monthlyHoroscope' || r.key === 'monthlyHoroscopeSign')).toHaveLength(13)
    }
    // Reciprocal: every language page lists all six (itself included) and x-default = German.
    for (const sign of signs) {
      const e = astro.find((x) => x.loc === abs(sign))!
      expect(Object.keys(e.alternates!).sort()).toEqual([...LOCALES, 'x-default'].sort())
      expect(Object.values(e.alternates!).filter((u) => u !== abs('/de/horoskope/monat/steinbock/')).sort()).toEqual(signs.slice(1).map(abs).sort())
      expect(e.alternates!['x-default']).toBe(abs('/de/horoskope/monat/steinbock/'))
    }
    const hub = astro.find((x) => x.loc === abs('/tr/burclar/aylik/'))!
    expect(Object.values(hub.alternates!)).toEqual(expect.arrayContaining(hubs.map(abs)))
  })

  it('cross-links translations with hreflang + x-default, but not single-locale pages', () => {
    const faq = main.find((e) => e.loc === abs('/de/faq/'))!
    expect(Object.keys(faq.alternates!).sort()).toEqual([...LOCALES, 'x-default'].sort())
    expect(faq.alternates!['x-default']).toBe(abs('/de/faq/'))
    expect(faq.alternates!.en).toBe(abs('/en/faq/'))
    const rauh = main.find((e) => e.loc === abs('/de/rauhnaechte/'))!
    expect(rauh.alternates).toBeUndefined()
  })
})

describe('database pages', () => {
  const doc = (over: Partial<DbDoc>): DbDoc => ({
    group: '0',
    locale: 'de',
    path: '/de/lexikon/der-narr-tarot-lexikon/',
    isPublished: true,
    indexable: true,
    updatedAt: new Date('2026-03-04T10:00:00Z'),
    ...over,
  })

  it('lists only published, indexable documents with their updatedAt', () => {
    const entries = dbEntries(
      [
        doc({}),
        doc({ locale: 'en', path: '/en/lexicon/the-fool-tarot-lexikon/', indexable: false }),
        doc({ locale: 'fr', path: '/fr/lexique/le-mat/', isPublished: false }),
        doc({ locale: 'es', path: '/es/lexico/el-loco/', updatedAt: new Date('2026-05-01T00:00:00Z') }),
      ],
      abs,
    )
    expect(entries.map((e) => e.loc)).toEqual([abs('/de/lexikon/der-narr-tarot-lexikon/'), abs('/es/lexico/el-loco/')])
    expect(entries[0].lastmod).toBe('2026-03-04')
    // hreflang only to the indexable translations
    expect(Object.keys(entries[0].alternates!).sort()).toEqual(['de', 'es', 'x-default'])
    expect(latestLastmod(entries)).toBe('2026-05-01')
  })

  it('gives a lone indexable translation no hreflang', () => {
    const [entry] = dbEntries([doc({}), doc({ locale: 'en', indexable: false })], abs)
    expect(entry.alternates).toBeUndefined()
  })

  it('lists guide articles under every locale with the German slug', () => {
    const entries = guideEntries(
      [
        { slug: 'was-ist-tarot', isPublished: true, indexable: true, updatedAt: '2026-02-17T16:54:36.467Z' },
        { slug: 'hidden', isPublished: true, indexable: false, updatedAt: new Date() },
      ],
      abs,
    )
    expect(entries).toHaveLength(6)
    expect(entries.map((e) => e.loc)).toContain(abs('/en/guide/was-ist-tarot/'))
    expect(entries[0].lastmod).toBe('2026-02-17')
  })

  it('falls back to the first locale for x-default when German is missing', () => {
    expect(hreflangMap({ en: '/en/a/', fr: '/fr/a/' }, abs)!['x-default']).toBe(abs('/en/a/'))
  })
})

describe('XML', () => {
  it('escapes and declares only the namespaces it uses', () => {
    const xml = urlsetXml([{ loc: 'https://4mytarot.com/de/?a=1&b=<2>', lastmod: '2026-01-01' }])
    expect(xml).toContain('<loc>https://4mytarot.com/de/?a=1&amp;b=&lt;2&gt;</loc>')
    expect(xml).not.toContain('xmlns:xhtml')
    expect(xml).not.toContain('xmlns:image')
    expect(escapeXml(`"'`)).toBe('&quot;&apos;')
  })

  it('writes hreflang links and images', () => {
    const xml = urlsetXml([{ loc: abs('/de/'), alternates: { de: abs('/de/'), en: abs('/en/'), 'x-default': abs('/de/') }, images: [abs('/cards/back.jpg')] }])
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"')
    expect(xml).toContain('<xhtml:link rel="alternate" hreflang="x-default" href="https://4mytarot.com/de/"/>')
    expect(xml).toContain('<image:image><image:loc>https://4mytarot.com/cards/back.jpg</image:loc></image:image>')
    expect(xml).not.toContain('<lastmod>')
  })

  it('builds the index', () => {
    const xml = sitemapIndexXml([{ loc: abs('/sitemap-main.xml'), lastmod: '2026-11-04' }, { loc: abs('/sitemap-astro.xml') }])
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<sitemapindex/)
    expect(xml.match(/<sitemap>/g)).toHaveLength(2)
  })
})

describe('HTML site map', () => {
  it('links every public static route of the registry', () => {
    for (const locale of LOCALES) {
      const sections = buildSiteMapSections({ locale, t: (k) => k, lexicon: [], articles: [], cardName: String, guides: [] })
      const linked = new Set(sections.flatMap((s) => s.items.map((i) => i.href)))
      const missing = staticRouteEntries(
        ROUTES,
        'main',
        (p) => p,
        () => undefined,
      )
        .concat(
          staticRouteEntries(
            ROUTES,
            'astro',
            (p) => p,
            () => undefined,
          ),
        )
        .map((e) => e.loc)
        .filter((p) => p.startsWith(`/${locale}/`) && !linked.has(p))
      // The site map links to everything except itself.
      expect(missing.filter((p) => !/\/(seitenuebersicht|site-map|mapa-del-sitio|mappa-del-sito|plan-du-site|site-haritasi)\/$/.test(p))).toEqual([])
    }
  })
})

describe('blog', () => {
  const post = (slug: string, over: Partial<Parameters<typeof blogEntries>[0][number]> = {}) => ({
    slug,
    isPublished: true,
    indexable: true,
    updatedAt: new Date('2026-11-20T10:00:00Z'),
    translations: [
      { lang: 'de' as const, title: 'Titel', content: '<p>Text</p>' },
      { lang: 'en' as const, title: 'Title', content: '<p>Text</p>' },
    ],
    ...over,
  })

  it('has no blog entries without posts', () => {
    expect(blogEntries([], abs)).toEqual([])
  })

  it('lists the index only in languages with a complete published post', () => {
    const entries = blogEntries(
      [
        post('a', {
          translations: [
            { lang: 'de', title: 'T', content: '<p>x</p>' },
            { lang: 'fr', title: 'T', content: '' },
          ],
        }),
        post('b', { isPublished: false, translations: [{ lang: 'it', title: 'T', content: '<p>x</p>' }] }),
      ],
      abs,
    )
    const locs = entries.map((e) => e.loc)
    expect(locs).toContain(abs('/de/blog/'))
    expect(locs).toContain(abs('/de/blog/a/'))
    expect(locs).not.toContain(abs('/fr/blog/'))
    expect(locs).not.toContain(abs('/fr/blog/a/'))
    expect(locs).not.toContain(abs('/it/blog/'))
  })

  it('cross-links translations of a post and of the index with hreflang', () => {
    const entries = blogEntries([post('tarot-im-alltag')], abs)
    const de = entries.find((e) => e.loc === abs('/de/blog/tarot-im-alltag/'))!
    expect(de.alternates).toEqual({ de: abs('/de/blog/tarot-im-alltag/'), en: abs('/en/blog/tarot-im-alltag/'), 'x-default': abs('/de/blog/tarot-im-alltag/') })
    expect(entries.find((e) => e.loc === abs('/en/blog/'))!.alternates?.de).toBe(abs('/de/blog/'))
    expect(de.lastmod).toBe('2026-11-20')
  })

  it('keeps noindex posts out but still lists the index', () => {
    const locs = blogEntries([post('x', { indexable: false })], abs).map((e) => e.loc)
    expect(locs).toEqual([abs('/de/blog/'), abs('/en/blog/')])
  })

  it('links the blog from the HTML site map only when there are posts', () => {
    const base = { locale: 'de' as const, t: (k: string) => k, lexicon: [], articles: [], cardName: String, guides: [] }
    expect(buildSiteMapSections(base).some((s) => s.id === 'blog')).toBe(false)
    const withPosts = buildSiteMapSections({ ...base, blogPosts: [{ slug: 'a', title: 'A' }] }).find((s) => s.id === 'blog')!
    expect(withPosts.items.map((i) => i.href)).toEqual(['/de/blog/', '/de/blog/a/'])
  })

  it('lists only indexable pages in the HTML site map (card articles, calendar window)', () => {
    const sections = buildSiteMapSections({
      locale: 'de',
      t: (k: string) => k,
      lexicon: [],
      articles: [
        { cardId: 0, context: 'love', href: '/de/ratgeber/karten/a/', indexable: true },
        { cardId: 0, context: 'career', href: '/de/ratgeber/karten/b/', indexable: false },
      ],
      cardName: String,
      guides: [],
      currentYear: 2026,
    })
    const hrefs = sections.flatMap((s) => s.items.map((i) => i.href))
    expect(hrefs).toContain('/de/ratgeber/karten/a/')
    expect(hrefs).not.toContain('/de/ratgeber/karten/b/')
    expect(sections.some((s) => s.id === 'articles-career')).toBe(false)
    for (const path of ['/de/mondkalender/2025/', '/de/mondkalender/2028/', '/de/ruecklaeufige-planeten/2027/', '/de/mondkalender/dezember-2029/']) expect(hrefs).toContain(path)
    for (const path of ['/de/mondkalender/2029/', '/de/ruecklaeufige-planeten/2024/', '/de/mondkalender/januar-2030/', '/de/mondkalender/dezember-2024/']) expect(hrefs).not.toContain(path)
  })
})

describe('tomorrow horoscope entries', () => {
  const pathOf = (locale: Locale, sign: string | null) =>
    href(locale, sign ? { key: 'tomorrowHoroscopeSign', sign: sign as 'aries' } : { key: 'tomorrowHoroscope' })
  const none = Object.fromEntries(LOCALES.map((l) => [l, {}])) as Record<Locale, Record<string, string>>

  it('lists a sign only in the languages where tomorrow\'s text exists, dated the day it was written', () => {
    const entries = tomorrowEntries({ ...none, de: { aries: '2026-12-14', leo: '2026-12-15' }, en: { aries: '2026-12-14' } }, pathOf, abs)
    const byLoc = Object.fromEntries(entries.map((e) => [e.loc, e]))
    expect(Object.keys(byLoc).sort()).toEqual(
      [abs('/de/horoskope/morgen/'), abs('/de/horoskope/morgen/widder/'), abs('/de/horoskope/morgen/loewe/'), abs('/en/horoscopes/tomorrow/'), abs('/en/horoscopes/tomorrow/aries/')].sort(),
    )
    expect(byLoc[abs('/de/horoskope/morgen/loewe/')].lastmod).toBe('2026-12-15')
    // The hub carries the newest day of its language.
    expect(byLoc[abs('/de/horoskope/morgen/')].lastmod).toBe('2026-12-15')
    // hreflang only between listed languages; Leo exists in German only, so it has none.
    expect(byLoc[abs('/de/horoskope/morgen/widder/')].alternates).toEqual({
      de: abs('/de/horoskope/morgen/widder/'),
      en: abs('/en/horoscopes/tomorrow/aries/'),
      'x-default': abs('/de/horoskope/morgen/widder/'),
    })
    expect(byLoc[abs('/de/horoskope/morgen/loewe/')].alternates).toBeUndefined()
  })

  it('lists nothing while no text exists, and the tomorrow keys belong to the astro part', () => {
    expect(tomorrowEntries(none, pathOf, abs)).toEqual([])
    expect([...TOMORROW_ROUTE_KEYS]).toEqual(['tomorrowHoroscope', 'tomorrowHoroscopeSign'])
    const astro = staticRouteEntries(ROUTES, 'astro', abs, () => undefined).map((e) => e.loc)
    expect(astro).toContain(abs('/de/horoskope/morgen/widder/'))
  })
})

describe('spread pages in the sitemap (drafts left out)', () => {
  const main = staticRouteEntries(ROUTES, 'main', abs, codeContentModified)
  const horseshoe = {
    de: abs('/de/legesysteme/hufeisen-legung/'),
    en: abs('/en/tarot-spreads/horseshoe-spread/'),
    es: abs('/es/tiradas-de-tarot/tirada-de-herradura/'),
    it: abs('/it/stese-tarocchi/stesa-a-ferro-di-cavallo/'),
    fr: abs('/fr/tirages-tarot/tirage-en-fer-a-cheval/'),
    tr: abs('/tr/tarot-acilimlari/at-nali-acilimi/'),
  }
  const horseshoePattern = /hufeisen-legung|horseshoe-spread|herradura|ferro-di-cavallo|fer-a-cheval|at-nali/

  it('lists a new spread in all six languages, each with hreflang to the other five', () => {
    const entries = main.filter((e) => horseshoePattern.test(e.loc))
    expect(entries.map((e) => e.loc)).toEqual(Object.values(horseshoe))
    for (const e of entries) expect(e.alternates).toEqual({ ...horseshoe, 'x-default': horseshoe.de })
  })

  it('leaves a draft page out; the live versions list hreflang among themselves only', () => {
    // No real page is a draft any more; mark the Turkish horseshoe page for the test and restore it.
    const s = SPREADS_COPY.tr.spreads.horseshoe
    s.draft = true
    try {
      const routes = Object.fromEntries(LOCALES.map((l) => [l, publishedStaticRoutes(l)])) as Record<Locale, Route[]>
      const entries = staticRouteEntries(routes, 'main', abs, codeContentModified).filter((e) => horseshoePattern.test(e.loc))
      const live = Object.fromEntries(Object.entries(horseshoe).filter(([locale]) => locale !== 'tr'))
      expect(entries.map((e) => e.loc)).toEqual(Object.values(live))
      for (const e of entries) expect(e.alternates).toEqual({ ...live, 'x-default': horseshoe.de })
      // The registry still knows the route (the draft page answers with noindex, follow).
      expect(enumerateStaticRoutes('tr').some((r) => r.key === 'spread' && r.spread === 'horseshoe')).toBe(true)
      expect(routes.tr.some((r) => r.key === 'spread' && r.spread === 'horseshoe')).toBe(false)
    } finally {
      delete s.draft
    }
  })

  it('lists all 14 spread pages in all six languages', () => {
    const spreads = main.filter((e) => /\/(legesysteme|tarot-spreads|tiradas-de-tarot|stese-tarocchi|tirages-tarot|tarot-acilimlari)\/[^/]+\/$/.test(e.loc))
    for (const locale of LOCALES) expect(ROUTES[locale].filter((r) => r.key === 'spread').length, locale).toBe(14)
    expect(spreads).toHaveLength(14 * 6)
  })

  it('dates the new pages and the overview with their releases', () => {
    expect(main.find((e) => e.loc === horseshoe.de)?.lastmod).toBe('2026-12-14')
    expect(main.find((e) => e.loc === horseshoe.en)?.lastmod).toBe('2026-12-14')
    // Spanish, Italian, French and Turkish went live a day later with their own copy.
    for (const locale of ['es', 'it', 'fr', 'tr'] as const) expect(main.find((e) => e.loc === horseshoe[locale])?.lastmod, locale).toBe('2026-12-15')
    expect(codeContentModified({ key: 'spread', spread: 'celticCross' }, 'de')).toBe('2026-12-08')
    for (const locale of LOCALES) expect(codeContentModified({ key: 'tarotSpreads' }, locale), locale).toBe('2026-12-14')
  })
})

describe('crawl focus', () => {
  it('leaves life-area horoscopes and distant moon months out, keeps everything else', () => {
    const today = '2026-12-16'
    const months = ROUTES.de.filter((r) => r.key === 'moonCalendarMonth' && inCrawlFocus(r, today, true))
    expect(months).toHaveLength(14)
    expect(inCrawlFocus({ key: 'moonCalendarMonth', year: 2026, month: 11 }, today, true)).toBe(true)
    expect(inCrawlFocus({ key: 'moonCalendarMonth', year: 2026, month: 10 }, today, true)).toBe(false)
    expect(inCrawlFocus({ key: 'moonCalendarMonth', year: 2027, month: 12 }, today, true)).toBe(true)
    expect(inCrawlFocus({ key: 'moonCalendarMonth', year: 2028, month: 1 }, today, true)).toBe(false)
    const rest = ROUTES.de.filter((r) => r.key !== 'moonCalendarMonth' && !inCrawlFocus(r, today, true))
    expect(new Set(rest.map((r) => r.key))).toEqual(new Set(['lifeAreaHoroscope']))
  })
  it('can be switched off', () => {
    expect(ROUTES.de.every((r) => inCrawlFocus(r, '2026-12-16', false))).toBe(true)
  })
})
