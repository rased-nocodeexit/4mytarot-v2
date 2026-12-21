import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCALES } from './locales'
import {
  alternates,
  enumerateStaticRoutes,
  href,
  internalPath,
  resolvePath,
  hrefOrNull,
  type Route,
} from './registry'

/** Every page v1 prerendered into dist/ (3,230 URLs), captured on 2026-11-29. */
const V1_URLS = readFileSync(join(__dirname, '../../fixtures/v1-urls.txt'), 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean)

const DB_SLUG_KEYS = new Set<Route['key']>(['lexiconEntry', 'guideArticle', 'cardArticle'])
/** Routes v1 does not prerender because they are private (noindex). */
const PRIVATE_KEYS = new Set<string>([
  'login', 'profile', 'dashboard', 'myReadings', 'checkoutSuccess', 'resetPassword', 'astroProfile', 'partnerArea',
])

describe('route registry reproduces every v1 URL (Phase 0 gate)', () => {
  it('has the full fixture', () => {
    expect(V1_URLS).toHaveLength(3230)
  })

  it('resolves each v1 URL to a route whose href is the same URL', () => {
    const failures: string[] = []
    for (const url of V1_URLS) {
      if (url === '/') continue
      const res = resolvePath(url)
      if (res.kind !== 'route') {
        failures.push(`${url} → ${JSON.stringify(res)}`)
        continue
      }
      const back = href(res.locale, res.route)
      if (back !== url) failures.push(`${url} → ${back}`)
    }
    expect(failures).toEqual([])
  })

  /** Pages v2 adds (competitor analysis 2026-12, keyword gaps 2026-11): the only enumerated URLs v1 did not have. */
  const V2_ONLY_KEYS = new Set([
    'moonCalendar', 'moonCalendarMonth', 'retrogradePlanets', 'retrogradesYear', 'ascendantCalculator', 'tarotSpreads', 'spread',
    'birthCard', 'loveTarot', 'yearlyHoroscope', 'yearlyHoroscopeSign',
    // Keyword research 2026-12: moon-calendar year pages and the next full moon.
    'moonCalendarYear', 'fullMoon',
    // Keyword research 2026-12, idea 8: the life path number calculator (German first, all six since 2026-12-12).
    'lifePathNumber',
    // Keyword research 2026-12, idea 6: the monthly horoscope (all six languages, year-free URLs).
    'monthlyHoroscope', 'monthlyHoroscopeSign',
    // SEO audit 2026-12-12: the combinations hub split into five group pages (page weight).
    'guideCombinationsGroup',
    // Fresh horoscopes 2026-12: tomorrow's generated daily horoscope (hub + one page per sign).
    'tomorrowHoroscope', 'tomorrowHoroscopeSign',
    // App release 2026-12: how to delete the account and its data (Google Play requirement).
    'accountDeletion',
  ])

  it('serves the card combinations of each group under the combinations hub', () => {
    expect(href('de', { key: 'guideCombinationsGroup', group: 'cups' })).toBe('/de/ratgeber/kombinationen/kelche/')
    expect(href('en', { key: 'guideCombinationsGroup', group: 'major' })).toBe('/en/guide/combinations/major-arcana/')
    expect(href('tr', { key: 'guideCombinationsGroup', group: 'pentacles' })).toBe('/tr/rehber/kombinasyonlar/tilsimlar/')
    for (const locale of LOCALES) {
      for (const route of enumerateStaticRoutes(locale).filter((r) => r.key === 'guideCombinationsGroup')) {
        const url = href(locale, route)
        expect(resolvePath(url)).toEqual({ kind: 'route', locale, route })
      }
    }
    // Only the Major Arcana and the four suits; court/minor are not combination pages.
    expect(resolvePath('/de/ratgeber/kombinationen/hofkarten/').kind).toBe('not-found')
    // The hub and the guide articles keep their URLs.
    expect(resolvePath('/de/ratgeber/kombinationen/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'guideCombinations' } })
  })

  it('enumerates exactly the v1 public URLs that do not depend on DB slugs (plus the new v2 pages)', () => {
    const expected = new Set(
      V1_URLS.filter((url) => {
        const res = resolvePath(url)
        return res.kind === 'route' && !DB_SLUG_KEYS.has(res.route.key)
      }),
    )
    const enumerated = new Set(
      LOCALES.flatMap((locale) =>
        enumerateStaticRoutes(locale)
          .filter((route) => !PRIVATE_KEYS.has(route.key) && !V2_ONLY_KEYS.has(route.key))
          .map((route) => href(locale, route)),
      ),
    )
    expect([...enumerated].filter((u) => !expected.has(u)).sort()).toEqual([])
    expect([...expected].filter((u) => !enumerated.has(u)).sort()).toEqual([])
  })
})

describe('new v2 pages (calendars, ascendant calculator, spreads)', () => {
  it('builds and resolves the localised URLs', () => {
    expect(href('de', { key: 'moonCalendar' })).toBe('/de/mondkalender/')
    expect(href('de', { key: 'moonCalendarMonth', year: 2026, month: 12 })).toBe('/de/mondkalender/dezember-2026/')
    expect(href('fr', { key: 'moonCalendarMonth', year: 2027, month: 2 })).toBe('/fr/calendrier-lunaire/fevrier-2027/')
    expect(href('de', { key: 'retrogradesYear', year: 2027 })).toBe('/de/ruecklaeufige-planeten/2027/')
    expect(href('de', { key: 'ascendantCalculator' })).toBe('/de/aszendent-berechnen/')
    expect(href('de', { key: 'spread', spread: 'celticCross10' })).toBe('/de/legesysteme/keltisches-kreuz-10-karten/')
    for (const locale of LOCALES) {
      for (const route of [
        { key: 'moonCalendarMonth', year: 2026, month: 3 },
        { key: 'retrogradesYear', year: 2028 },
        { key: 'spread', spread: 'loveCross' },
        { key: 'tarotSpreads' },
      ] as const) {
        expect(resolvePath(href(locale, route))).toEqual({ kind: 'route', locale, route })
      }
    }
  })

  it('answers 404 outside the calendar years and for unknown slugs', () => {
    expect(resolvePath('/de/mondkalender/dezember-1999/').kind).toBe('not-found')
    expect(resolvePath('/de/mondkalender/1999/').kind).toBe('not-found')
    expect(resolvePath('/de/mondkalender/2036/').kind).toBe('not-found')
    expect(hrefOrNull('de', { key: 'moonCalendarYear', year: 2036 })).toBeNull()
    expect(resolvePath('/de/mondkalender/december-2026/').kind).toBe('not-found')
    expect(resolvePath('/de/ruecklaeufige-planeten/2099/').kind).toBe('not-found')
    expect(resolvePath('/de/legesysteme/unbekannt/').kind).toBe('not-found')
    expect(hrefOrNull('de', { key: 'retrogradesYear', year: 1999 })).toBeNull()
  })
})

describe('moon-calendar year and next full moon (new in v2)', () => {
  const FULL_MOON = { de: 'vollmond', en: 'full-moon', es: 'luna-llena', it: 'luna-piena', fr: 'pleine-lune', tr: 'dolunay' } as const
  const MOON_CALENDAR = { de: 'mondkalender', en: 'moon-calendar', es: 'calendario-lunar', it: 'calendario-lunare', fr: 'calendrier-lunaire', tr: 'ay-takvimi' } as const

  it('resolves the year page in all six languages and rewrites it to the month folder', () => {
    for (const locale of LOCALES) {
      const url = `/${locale}/${MOON_CALENDAR[locale]}/2027/`
      expect(href(locale, { key: 'moonCalendarYear', year: 2027 })).toBe(url)
      expect(resolvePath(url)).toEqual({ kind: 'route', locale, route: { key: 'moonCalendarYear', year: 2027 } })
      expect(internalPath(locale, { key: 'moonCalendarYear', year: 2027 })).toBe(`/${locale}/moon-calendar/2027/`)
      expect(enumerateStaticRoutes(locale)).toContainEqual({ key: 'moonCalendarYear', year: 2027 })
    }
    expect(alternates({ key: 'moonCalendarYear', year: 2027 })).toHaveLength(6)
    // Month pages are untouched by the year rule.
    expect(resolvePath('/de/mondkalender/januar-2027/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'moonCalendarMonth', year: 2027, month: 1 } })
  })

  it('resolves the next-full-moon page in all six languages', () => {
    for (const locale of LOCALES) {
      const url = `/${locale}/${FULL_MOON[locale]}/`
      expect(href(locale, { key: 'fullMoon' })).toBe(url)
      expect(resolvePath(url)).toEqual({ kind: 'route', locale, route: { key: 'fullMoon' } })
      expect(internalPath(locale, { key: 'fullMoon' })).toBe(`/${locale}/full-moon/`)
      expect(enumerateStaticRoutes(locale)).toContainEqual({ key: 'fullMoon' })
    }
    expect(resolvePath('/en/vollmond/').kind).toBe('not-found')
  })
})

describe('account deletion page (new in v2 with the apps)', () => {
  // The apps and the store listings link to these URLs: do not change them without a 301.
  const SLUGS = { de: 'konto-loeschen', en: 'delete-account', es: 'eliminar-cuenta', it: 'elimina-account', fr: 'supprimer-compte', tr: 'hesap-silme' } as const

  it('resolves the localised slugs in all six languages and rewrites them to the delete-account folder', () => {
    for (const locale of LOCALES) {
      const url = `/${locale}/${SLUGS[locale]}/`
      expect(href(locale, { key: 'accountDeletion' })).toBe(url)
      expect(resolvePath(url)).toEqual({ kind: 'route', locale, route: { key: 'accountDeletion' } })
      expect(internalPath(locale, { key: 'accountDeletion' })).toBe(`/${locale}/delete-account/`)
      expect(enumerateStaticRoutes(locale)).toContainEqual({ key: 'accountDeletion' })
    }
    expect(alternates({ key: 'accountDeletion' })).toHaveLength(6)
    expect(resolvePath('/de/konto-loeschen')).toEqual({ kind: 'redirect', location: '/de/konto-loeschen/' })
    expect(resolvePath('/en/konto-loeschen/').kind).toBe('not-found')
  })
})

describe('New Year spread (new in v2, keyword research 2026-12)', () => {
  const SLUGS = {
    de: 'legesysteme/neujahrslegung',
    en: 'tarot-spreads/new-year-spread',
    es: 'tiradas-de-tarot/tirada-de-ano-nuevo',
    it: 'stese-tarocchi/stesa-di-capodanno',
    fr: 'tirages-tarot/tirage-du-nouvel-an',
    tr: 'tarot-acilimlari/yilbasi-acilimi',
  } as const
  const route = { key: 'spread', spread: 'newYear' } as const

  it('resolves the localised slugs in all six languages and rewrites to the English folder', () => {
    for (const locale of LOCALES) {
      const url = `/${locale}/${SLUGS[locale]}/`
      expect(href(locale, route)).toBe(url)
      expect(resolvePath(url)).toEqual({ kind: 'route', locale, route })
      expect(internalPath(locale, route)).toBe(`/${locale}/tarot-spreads/new-year-spread/`)
      expect(enumerateStaticRoutes(locale)).toContainEqual(route)
    }
    expect(alternates(route)).toHaveLength(6)
  })

  it('does not answer a slug of another language', () => {
    expect(resolvePath('/en/tarot-spreads/neujahrslegung/').kind).toBe('not-found')
    expect(resolvePath('/de/legesysteme/new-year-spread/').kind).toBe('not-found')
  })
})

describe('redirects', () => {
  it.each([
    ['/', '/de/'],
    ['/legung', '/de/legung/'],
    ['/legung/', '/de/legung/'],
    ['/profile/', '/de/profil/'],
    ['/admin', '/admin/'],
    ['/de/legung', '/de/legung/'],
    ['/DE/Legung/', '/de/legung/'],
    ['/de//legung/', '/de/legung/'],
    // English sign keys and older translated spellings move to the localised slug
    ['/de/sternzeichen/leo/', '/de/sternzeichen/loewe/'],
    ['/de/horoskope/heute/aries/', '/de/horoskope/heute/widder/'],
    ['/de/horoskope/beruf/leo/', '/de/horoskope/karriere/loewe/'],
    ['/de/chinesische-sternzeichen/ochse/', '/de/chinesische-sternzeichen/bueffel/'],
    ['/de/chinesische-sternzeichen/ox/', '/de/chinesische-sternzeichen/bueffel/'],
    // Parent folders without a page of their own
    ['/de/horoskope/heute/', '/de/horoskope/'],
    ['/de/horoskope/woche/', '/de/horoskope/'],
    ['/en/horoscopes/today/', '/en/horoscopes/'],
    ['/de/horoskope/karriere/', '/de/horoskope/'],
    ['/de/horoskope/karriere', '/de/horoskope/'],
    ['/en/horoscopes/career/', '/en/horoscopes/'],
    ['/tr/burclar/ask/', '/tr/burclar/'],
    ['/de/tarotkarten/', '/de/lexikon/'],
    ['/en/tarot-cards/', '/en/lexicon/'],
    // v1 admin under each locale → single /admin/
    ['/de/admin/', '/admin/'],
    ['/en/admin/users/', '/admin/users/'],
  ])('%s → %s', (from, to) => {
    expect(resolvePath(from)).toEqual({ kind: 'redirect', location: to })
  })

  it('sends a mistyped URL to its target in one hop', () => {
    expect(resolvePath('/DE/Sternzeichen/Leo')).toEqual({ kind: 'redirect', location: '/de/sternzeichen/loewe/' })
  })
})

describe('not found', () => {
  it.each([
    '/xx/',
    '/de/does-not-exist/',
    '/de/sternzeichen/unicorn/',
    '/de/tarotkarten/joker/',
    '/en/rauhnaechte/',
    '/de/lexikon/Bad_Slug/',
    '/de/partner/dashboard/unknown/',
    '/does-not-exist',
  ])('%s is a 404', (url) => {
    expect(resolvePath(url).kind).toBe('not-found')
  })
})

describe('internal paths and alternates', () => {
  it('uses the English structure inside app/ and keeps DB slugs', () => {
    expect(internalPath('de', { key: 'westernSign', sign: 'leo' })).toBe('/de/zodiac-signs/leo/')
    expect(internalPath('de', { key: 'lexiconEntry', slug: 'der-narr-tarot-lexikon' })).toBe(
      '/de/lexicon/der-narr-tarot-lexikon/',
    )
    expect(internalPath('de', { key: 'rauhnaechte' })).toBe('/de/rauhnaechte/')
  })

  it('internal path equals the public path for English', () => {
    // Except the yearly horoscope: its app folder needs the extra "year" segment in every language
    // (/en/horoscopes/2027/aries/ → horoscopes/year/2027/aries/), or it would collide with
    // horoscopes/[area]/[sign].
    for (const route of enumerateStaticRoutes('en')) {
      if (route.key === 'yearlyHoroscope' || route.key === 'yearlyHoroscopeSign') {
        expect(internalPath('en', route)).toBe(href('en', route).replace('/horoscopes/', '/horoscopes/year/'))
        continue
      }
      expect(internalPath('en', route)).toBe(href('en', route))
    }
  })

  it('lists six alternates for shared routes and one for German-only ones', () => {
    expect(alternates({ key: 'yesNo' })).toHaveLength(6)
    expect(alternates({ key: 'rauhnaechte' })).toEqual([{ locale: 'de', href: '/de/rauhnaechte/' }])
    expect(
      alternates({ key: 'lexiconEntry', slug: 'x' }, { de: 'der-narr-tarot-lexikon', en: 'the-fool-tarot-lexicon' }),
    ).toHaveLength(2)
  })
})

describe('birth card and love tarot (new in v2)', () => {
  const SLUGS = {
    birthCard: { de: 'tarot-geburtskarte', en: 'tarot-birth-card', es: 'carta-de-nacimiento-tarot', it: 'carta-di-nascita-tarocchi', fr: 'carte-de-naissance-tarot', tr: 'tarot-dogum-karti' },
    loveTarot: { de: 'liebestarot', en: 'love-tarot', es: 'tarot-del-amor', it: 'tarocchi-amore', fr: 'tarot-amour', tr: 'ask-tarotu' },
  } as const

  it('resolves the localised slugs in all six languages and rewrites to the English folders', () => {
    for (const key of ['birthCard', 'loveTarot'] as const) {
      for (const locale of LOCALES) {
        const url = `/${locale}/${SLUGS[key][locale]}/`
        expect(href(locale, { key })).toBe(url)
        expect(resolvePath(url)).toEqual({ kind: 'route', locale, route: { key } })
        expect(internalPath(locale, { key })).toBe(`/${locale}/${SLUGS[key].en}/`)
        expect(enumerateStaticRoutes(locale)).toContainEqual({ key })
      }
      expect(alternates({ key })).toHaveLength(6)
    }
  })

  it('does not answer a slug of another language', () => {
    expect(resolvePath('/en/liebestarot/').kind).toBe('not-found')
    expect(resolvePath('/de/love-tarot/').kind).toBe('not-found')
  })
})

describe('blog', () => {
  it('resolves the index and posts in every language under /blog/', () => {
    for (const locale of LOCALES) {
      expect(resolvePath(`/${locale}/blog/`)).toEqual({ kind: 'route', locale, route: { key: 'blog' } })
      expect(resolvePath(`/${locale}/blog/tarot-im-alltag/`)).toEqual({ kind: 'route', locale, route: { key: 'blogPost', slug: 'tarot-im-alltag' } })
      expect(internalPath(locale, { key: 'blogPost', slug: 'a' })).toBe(`/${locale}/blog/a/`)
    }
  })

  it('rejects malformed slugs and deeper paths', () => {
    expect(resolvePath('/de/blog/_/').kind).toBe('not-found')
    expect(resolvePath('/de/blog/a/b/').kind).toBe('not-found')
    expect(resolvePath('/de/Blog/').kind).toBe('redirect')
  })

  it('keeps the blog out of the static routes (its index exists only where there are posts)', () => {
    for (const locale of LOCALES) expect(enumerateStaticRoutes(locale).some((r) => r.key === 'blog')).toBe(false)
  })
})

describe('shared analyses', () => {
  const id = '0123456789abcdef01234567'

  it('lives under the tool page in every locale and rewrites to the English app folder', () => {
    expect(href('de', { key: 'sharedAstroChart', shareId: id })).toBe(`/de/astro-profil/${id}/`)
    expect(href('fr', { key: 'sharedCompatibility', shareId: id })).toBe(`/fr/analyse-compatibilite/${id}/`)
    expect(internalPath('de', { key: 'sharedCompatibility', shareId: id })).toBe(`/de/compatibility-analysis/${id}/`)
    for (const locale of LOCALES) {
      const url = href(locale, { key: 'sharedAstroChart', shareId: id })
      expect(resolvePath(url)).toEqual({ kind: 'route', locale, route: { key: 'sharedAstroChart', shareId: id } })
    }
  })

  it('accepts only share ids', () => {
    expect(resolvePath('/de/astro-profil/nope/').kind).toBe('not-found')
    expect(resolvePath('/de/kompatibilitaet-analyse/0123456789abcdef0123456/').kind).toBe('not-found')
  })

  it('is not in the static route list (no sitemap entry)', () => {
    expect(enumerateStaticRoutes('de').some((r) => r.key === 'sharedAstroChart' || r.key === 'sharedCompatibility')).toBe(false)
  })
})

describe('yearly horoscopes (new in v2, 2027 in all six languages)', () => {
  const HUBS = {
    de: '/de/horoskope/2027/',
    en: '/en/horoscopes/2027/',
    fr: '/fr/horoscopes/2027/',
    it: '/it/oroscopi/2027/',
    es: '/es/horoscopos/2027/',
    tr: '/tr/burclar/2027/',
  } as const
  const SAGITTARIUS = { de: 'schuetze', en: 'sagittarius', fr: 'sagittaire', it: 'sagittario', es: 'sagitario', tr: 'yay' } as const

  it('builds /de/horoskope/2027/ and the sign pages, and rewrites them to the horoscopes/year folder', () => {
    expect(href('de', { key: 'yearlyHoroscope', year: 2027 })).toBe('/de/horoskope/2027/')
    expect(href('de', { key: 'yearlyHoroscopeSign', year: 2027, sign: 'leo' })).toBe('/de/horoskope/2027/loewe/')
    expect(internalPath('de', { key: 'yearlyHoroscope', year: 2027 })).toBe('/de/horoscopes/year/2027/')
    expect(internalPath('de', { key: 'yearlyHoroscopeSign', year: 2027, sign: 'leo' })).toBe('/de/horoscopes/year/2027/leo/')
    expect(resolvePath('/de/horoskope/2027/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'yearlyHoroscope', year: 2027 } })
    expect(resolvePath('/de/horoskope/2027/jungfrau/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'yearlyHoroscopeSign', year: 2027, sign: 'virgo' } })
    const routes = enumerateStaticRoutes('de')
    expect(routes).toContainEqual({ key: 'yearlyHoroscope', year: 2027 })
    expect(routes.filter((r) => r.key === 'yearlyHoroscopeSign')).toHaveLength(12)
  })

  it('builds the localised hub and sign URLs in every language, under the horoscope hub with the site’s sign slugs', () => {
    for (const locale of LOCALES) {
      const hub = HUBS[locale]
      const sign = `${hub}${SAGITTARIUS[locale]}/`
      expect(href(locale, { key: 'yearlyHoroscope', year: 2027 })).toBe(hub)
      expect(href(locale, { key: 'yearlyHoroscopeSign', year: 2027, sign: 'sagittarius' })).toBe(sign)
      // Same hub folder and sign slug as the weekly and monthly horoscopes of that language.
      expect(hub).toBe(`${href(locale, { key: 'horoscopesOverview' })}2027/`)
      expect(href(locale, { key: 'monthlyHoroscopeSign', sign: 'sagittarius' }).endsWith(`/${SAGITTARIUS[locale]}/`)).toBe(true)
      expect(internalPath(locale, { key: 'yearlyHoroscopeSign', year: 2027, sign: 'sagittarius' })).toBe(`/${locale}/horoscopes/year/2027/sagittarius/`)
      expect(resolvePath(hub)).toEqual({ kind: 'route', locale, route: { key: 'yearlyHoroscope', year: 2027 } })
      expect(resolvePath(sign)).toEqual({ kind: 'route', locale, route: { key: 'yearlyHoroscopeSign', year: 2027, sign: 'sagittarius' } })
      const routes = enumerateStaticRoutes(locale)
      expect(routes).toContainEqual({ key: 'yearlyHoroscope', year: 2027 })
      expect(routes.filter((r) => r.key === 'yearlyHoroscopeSign')).toHaveLength(12)
    }
    expect(href('en', { key: 'yearlyHoroscopeSign', year: 2027, sign: 'aries' })).toBe('/en/horoscopes/2027/aries/')
    expect(href('fr', { key: 'yearlyHoroscopeSign', year: 2027, sign: 'aries' })).toBe('/fr/horoscopes/2027/belier/')
    expect(href('tr', { key: 'yearlyHoroscopeSign', year: 2027, sign: 'aries' })).toBe('/tr/burclar/2027/koc/')
  })

  it('takes no URL of another page: every yearly URL is new and unique in its language', () => {
    for (const locale of LOCALES) {
      const all = enumerateStaticRoutes(locale).map((r) => href(locale, r))
      expect(new Set(all).size, locale).toBe(all.length)
      const yearly = enumerateStaticRoutes(locale).filter((r) => r.key === 'yearlyHoroscope' || r.key === 'yearlyHoroscopeSign').map((r) => href(locale, r))
      expect(new Set(yearly).size).toBe(13)
      for (const url of yearly) expect(V1_URLS.some((v1) => v1 === url || v1 === url.replace(/\/$/, '')), url).toBe(false)
    }
  })

  it('keeps the life-area pages and answers 404 for other years, unknown signs and the internal folder', () => {
    expect(resolvePath('/de/horoskope/liebe/loewe/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'lifeAreaHoroscope', area: 'love', sign: 'leo' } })
    expect(resolvePath('/en/horoscopes/love/leo/')).toEqual({ kind: 'route', locale: 'en', route: { key: 'lifeAreaHoroscope', area: 'love', sign: 'leo' } })
    expect(resolvePath('/tr/burclar/ask/koc/')).toEqual({ kind: 'route', locale: 'tr', route: { key: 'lifeAreaHoroscope', area: 'love', sign: 'aries' } })
    expect(resolvePath('/de/horoskope/2026/').kind).toBe('not-found')
    expect(resolvePath('/de/horoskope/2028/widder/').kind).toBe('not-found')
    expect(resolvePath('/de/horoskope/2027/unbekannt/').kind).toBe('not-found')
    expect(resolvePath('/en/horoscopes/2028/').kind).toBe('not-found')
    expect(resolvePath('/en/horoscopes/year/2027/leo/').kind).toBe('not-found')
    expect(resolvePath('/de/horoskope/2027/loewe/extra/').kind).toBe('not-found')
    expect(resolvePath('/it/oroscopi/2027/unknown/').kind).toBe('not-found')
  })

  it('redirects a sign slug of another language to the localised one', () => {
    expect(resolvePath('/de/horoskope/2027/leo/')).toEqual({ kind: 'redirect', location: '/de/horoskope/2027/loewe/' })
    expect(resolvePath('/fr/horoscopes/2027/aries/')).toEqual({ kind: 'redirect', location: '/fr/horoscopes/2027/belier/' })
  })

  it('lists all six languages as hreflang alternates of each other', () => {
    expect(alternates({ key: 'yearlyHoroscope', year: 2027 })).toEqual(LOCALES.map((locale) => ({ locale, href: HUBS[locale] })))
    const aries = alternates({ key: 'yearlyHoroscopeSign', year: 2027, sign: 'aries' })
    expect(aries.map((a) => a.locale)).toEqual([...LOCALES])
    expect(aries.find((a) => a.locale === 'de')!.href).toBe('/de/horoskope/2027/widder/')
    expect(aries.find((a) => a.locale === 'es')!.href).toBe('/es/horoscopos/2027/aries/')
    expect(aries.find((a) => a.locale === 'tr')!.href).toBe('/tr/burclar/2027/koc/')
  })
})

/** The life path number calculator: German first (2026-12-09), the other five languages on 2026-12-12. */
const LIFE_PATH_URLS = {
  de: '/de/lebenszahl-berechnen/',
  en: '/en/life-path-number-calculator/',
  es: '/es/calcular-numero-de-vida/',
  it: '/it/calcolo-numero-del-destino/',
  fr: '/fr/calcul-chemin-de-vie/',
  tr: '/tr/yasam-yolu-sayisi-hesaplama/',
} as const

describe('life path number calculator (new in v2, all six languages)', () => {
  it('lives at each market’s own slug and rewrites to the life-path-number-calculator folder (the English slug, as for every page)', () => {
    for (const locale of LOCALES) {
      expect(href(locale, { key: 'lifePathNumber' })).toBe(LIFE_PATH_URLS[locale])
      expect(resolvePath(LIFE_PATH_URLS[locale])).toEqual({ kind: 'route', locale, route: { key: 'lifePathNumber' } })
      expect(internalPath(locale, { key: 'lifePathNumber' })).toBe(`/${locale}/life-path-number-calculator/`)
      expect(enumerateStaticRoutes(locale)).toContainEqual({ key: 'lifePathNumber' })
      expect(LIFE_PATH_URLS[locale]).toMatch(/^\/[a-z]{2}\/[a-z0-9]+(-[a-z0-9]+)*\/$/)
    }
  })

  it('links all six languages to each other with hreflang', () => {
    expect(alternates({ key: 'lifePathNumber' })).toEqual(LOCALES.map((locale) => ({ locale, href: LIFE_PATH_URLS[locale] })))
  })

  it('uses slugs no other page of the language has, and no other language’s slug', () => {
    for (const locale of LOCALES) {
      const others = enumerateStaticRoutes(locale).filter((r) => r.key !== 'lifePathNumber').map((r) => href(locale, r))
      expect(others).not.toContain(LIFE_PATH_URLS[locale])
      for (const other of LOCALES.filter((l) => l !== locale)) {
        expect(resolvePath(LIFE_PATH_URLS[other].replace(`/${other}/`, `/${locale}/`)).kind).toBe('not-found')
      }
    }
    expect(new Set(Object.values(LIFE_PATH_URLS).map((u) => u.split('/')[2])).size).toBe(6)
  })

  it('does not exist under its folder name in other languages; wrong case redirects', () => {
    for (const locale of LOCALES.filter((l) => l !== 'en')) expect(resolvePath(`/${locale}/life-path-number-calculator/`).kind).toBe('not-found')
    expect(resolvePath('/de/Lebenszahl-Berechnen').kind).toBe('redirect')
    expect(resolvePath('/en/Life-Path-Number-Calculator')).toEqual({ kind: 'redirect', location: LIFE_PATH_URLS.en })
  })
})

describe('monthly horoscopes (new in v2, all six languages, year-free URLs)', () => {
  const HUBS = {
    de: '/de/horoskope/monat/',
    en: '/en/horoscopes/monthly/',
    fr: '/fr/horoscopes/mois/',
    it: '/it/oroscopi/mese/',
    es: '/es/horoscopos/mensual/',
    tr: '/tr/burclar/aylik/',
  } as const
  const SAGITTARIUS = { de: 'schuetze', en: 'sagittarius', fr: 'sagittaire', it: 'sagittario', es: 'sagitario', tr: 'yay' } as const

  it('builds /de/horoskope/monat/ and the sign pages, and rewrites them to the horoscopes/monthly folder', () => {
    expect(href('de', { key: 'monthlyHoroscope' })).toBe('/de/horoskope/monat/')
    expect(href('de', { key: 'monthlyHoroscopeSign', sign: 'leo' })).toBe('/de/horoskope/monat/loewe/')
    expect(internalPath('de', { key: 'monthlyHoroscope' })).toBe('/de/horoscopes/monthly/')
    expect(internalPath('de', { key: 'monthlyHoroscopeSign', sign: 'leo' })).toBe('/de/horoscopes/monthly/leo/')
    expect(resolvePath('/de/horoskope/monat/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'monthlyHoroscope' } })
    expect(resolvePath('/de/horoskope/monat/schuetze/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'monthlyHoroscopeSign', sign: 'sagittarius' } })
    expect(resolvePath('/de/horoskope/monat/sagittarius/')).toEqual({ kind: 'redirect', location: '/de/horoskope/monat/schuetze/' })
    const routes = enumerateStaticRoutes('de')
    expect(routes).toContainEqual({ key: 'monthlyHoroscope' })
    expect(routes.filter((r) => r.key === 'monthlyHoroscopeSign')).toHaveLength(12)
  })

  it('builds the localised hub and sign URLs in every language, with the site’s sign slugs', () => {
    for (const locale of LOCALES) {
      const hub = HUBS[locale]
      const sign = `${hub}${SAGITTARIUS[locale]}/`
      expect(href(locale, { key: 'monthlyHoroscope' })).toBe(hub)
      expect(href(locale, { key: 'monthlyHoroscopeSign', sign: 'sagittarius' })).toBe(sign)
      // Same hub folder and sign slug as the weekly and daily horoscopes of that language.
      expect(sign.replace(/[^/]+\/[^/]+\/$/, '')).toBe(href(locale, { key: 'horoscopesOverview' }))
      expect(href(locale, { key: 'weeklyHoroscopeSign', sign: 'sagittarius' }).endsWith(`/${SAGITTARIUS[locale]}/`)).toBe(true)
      expect(internalPath(locale, { key: 'monthlyHoroscopeSign', sign: 'sagittarius' })).toBe(`/${locale}/horoscopes/monthly/sagittarius/`)
      expect(resolvePath(hub)).toEqual({ kind: 'route', locale, route: { key: 'monthlyHoroscope' } })
      expect(resolvePath(sign)).toEqual({ kind: 'route', locale, route: { key: 'monthlyHoroscopeSign', sign: 'sagittarius' } })
      const routes = enumerateStaticRoutes(locale)
      expect(routes).toContainEqual({ key: 'monthlyHoroscope' })
      expect(routes.filter((r) => r.key === 'monthlyHoroscopeSign')).toHaveLength(12)
    }
    expect(href('tr', { key: 'monthlyHoroscopeSign', sign: 'aries' })).toBe('/tr/burclar/aylik/koc/')
    expect(href('fr', { key: 'monthlyHoroscopeSign', sign: 'aries' })).toBe('/fr/horoscopes/mois/belier/')
  })

  it('takes no URL of another page: every monthly URL is new and unique in its language', () => {
    for (const locale of LOCALES) {
      const all = enumerateStaticRoutes(locale).map((r) => href(locale, r))
      expect(new Set(all).size, locale).toBe(all.length)
      const monthly = enumerateStaticRoutes(locale).filter((r) => r.key === 'monthlyHoroscope' || r.key === 'monthlyHoroscopeSign').map((r) => href(locale, r))
      expect(new Set(monthly).size).toBe(13)
      for (const url of monthly) expect(V1_URLS.some((v1) => v1 === url || v1 === url.replace(/\/$/, '')), url).toBe(false)
    }
  })

  it('keeps the life-area and existing pages and answers 404 for unknown signs and the internal folder', () => {
    expect(resolvePath('/de/horoskope/karriere/widder/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'lifeAreaHoroscope', area: 'career', sign: 'aries' } })
    expect(resolvePath('/en/horoscopes/career/aries/')).toEqual({ kind: 'route', locale: 'en', route: { key: 'lifeAreaHoroscope', area: 'career', sign: 'aries' } })
    expect(resolvePath('/tr/burclar/ask/koc/')).toEqual({ kind: 'route', locale: 'tr', route: { key: 'lifeAreaHoroscope', area: 'love', sign: 'aries' } })
    expect(resolvePath('/fr/horoscopes/semaine/belier/')).toEqual({ kind: 'route', locale: 'fr', route: { key: 'weeklyHoroscopeSign', sign: 'aries' } })
    expect(resolvePath('/de/horoskope/monat/unbekannt/').kind).toBe('not-found')
    expect(resolvePath('/de/horoskope/monat/widder/extra/').kind).toBe('not-found')
    expect(resolvePath('/de/horoskope/monthly/widder/').kind).toBe('not-found')
    expect(resolvePath('/de/horoskope/month/widder/').kind).toBe('not-found')
    expect(resolvePath('/en/horoscopes/month/aries/').kind).toBe('not-found')
    expect(resolvePath('/fr/horoscopes/monthly/belier/').kind).toBe('not-found')
    expect(resolvePath('/es/horoscopos/mensual/escorpion/').kind).toBe('not-found')
  })

  it('redirects a sign slug of another language to the localised one', () => {
    expect(resolvePath('/de/horoskope/monat/sagittarius/')).toEqual({ kind: 'redirect', location: '/de/horoskope/monat/schuetze/' })
    expect(resolvePath('/fr/horoscopes/mois/aries/')).toEqual({ kind: 'redirect', location: '/fr/horoscopes/mois/belier/' })
  })

  it('lists all six languages as hreflang alternates of each other', () => {
    expect(alternates({ key: 'monthlyHoroscope' })).toEqual(LOCALES.map((locale) => ({ locale, href: HUBS[locale] })))
    const aries = alternates({ key: 'monthlyHoroscopeSign', sign: 'aries' })
    expect(aries.map((a) => a.locale)).toEqual([...LOCALES])
    expect(aries.find((a) => a.locale === 'de')!.href).toBe('/de/horoskope/monat/widder/')
    expect(aries.find((a) => a.locale === 'it')!.href).toBe('/it/oroscopi/mese/ariete/')
    for (const locale of LOCALES) expect(hrefOrNull(locale, { key: 'monthlyHoroscopeSign', sign: 'aries' })).not.toBeNull()
  })
})

describe('tomorrow horoscope pages', () => {
  const HUBS = { de: '/de/horoskope/morgen/', en: '/en/horoscopes/tomorrow/', es: '/es/horoscopos/manana/', it: '/it/oroscopi/domani/', fr: '/fr/horoscopes/demain/', tr: '/tr/burclar/yarin/' } as const
  const ARIES = { de: 'widder', en: 'aries', es: 'aries', it: 'ariete', fr: 'belier', tr: 'koc' } as const

  it('builds, resolves and rewrites the localised URLs in all six languages', () => {
    for (const locale of LOCALES) {
      const hub = HUBS[locale]
      const sign = `${hub}${ARIES[locale]}/`
      expect(href(locale, { key: 'tomorrowHoroscope' })).toBe(hub)
      expect(href(locale, { key: 'tomorrowHoroscopeSign', sign: 'aries' })).toBe(sign)
      expect(resolvePath(hub)).toEqual({ kind: 'route', locale, route: { key: 'tomorrowHoroscope' } })
      expect(resolvePath(sign)).toEqual({ kind: 'route', locale, route: { key: 'tomorrowHoroscopeSign', sign: 'aries' } })
      expect(internalPath(locale, { key: 'tomorrowHoroscope' })).toBe(`/${locale}/horoscopes/tomorrow/`)
      expect(internalPath(locale, { key: 'tomorrowHoroscopeSign', sign: 'aries' })).toBe(`/${locale}/horoscopes/tomorrow/aries/`)
      // ASCII slugs only.
      expect(hub).toMatch(/^[a-z/]+$/)
      const routes = enumerateStaticRoutes(locale)
      expect(routes).toContainEqual({ key: 'tomorrowHoroscope' })
      expect(routes.filter((r) => r.key === 'tomorrowHoroscopeSign')).toHaveLength(12)
    }
  })

  it('redirects the English key and old spellings of a sign to the localised slug', () => {
    expect(resolvePath('/de/horoskope/morgen/aries/')).toEqual({ kind: 'redirect', location: '/de/horoskope/morgen/widder/' })
    expect(resolvePath('/de/horoskope/morgen/nosign/').kind).toBe('not-found')
  })

  it('does not collide with the life areas, the monthly folder or the daily/weekly folders', () => {
    expect(resolvePath('/de/horoskope/liebe/widder/')).toEqual({ kind: 'route', locale: 'de', route: { key: 'lifeAreaHoroscope', area: 'love', sign: 'aries' } })
    expect(resolvePath('/es/horoscopos/manana/leo/')).toEqual({ kind: 'route', locale: 'es', route: { key: 'tomorrowHoroscopeSign', sign: 'leo' } })
    const all = LOCALES.flatMap((l) => enumerateStaticRoutes(l).map((r) => href(l, r)))
    expect(new Set(all).size).toBe(all.length)
  })

  it('has hreflang alternates in all six languages', () => {
    expect(alternates({ key: 'tomorrowHoroscopeSign', sign: 'aries' })).toEqual(LOCALES.map((locale) => ({ locale, href: `${HUBS[locale]}${ARIES[locale]}/` })))
    expect(alternates({ key: 'tomorrowHoroscope' })).toEqual(LOCALES.map((locale) => ({ locale, href: HUBS[locale] })))
  })
})
