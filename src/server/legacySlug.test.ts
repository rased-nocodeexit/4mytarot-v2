import { describe, expect, it } from 'vitest'
import { asciiSpellings, matchLegacySlug, transliterate } from './legacySlug'

const LEX = '-tarot-lexikon'

describe('transliterate', () => {
  it('handles umlauts, Turkish letters, accents and encoded input', () => {
    expect(transliterate('de', 'k%C3%B6nig-der-st%C3%A4be')).toBe('koenig-der-staebe')
    expect(transliterate('tr', 'baş-rahibe')).toBe('bas-rahibe')
    expect(transliterate('fr', 'sept-de-bâtons')).toBe('sept-de-batons')
  })
})

describe('asciiSpellings', () => {
  it('spells an accented slug by the rules of the URL language first, then of the others', () => {
    // /fr/lexique/der-geh%C3%A4ngte (Search Console, 21 Dec 2026): a German name under the French folder.
    expect(asciiSpellings('fr', 'der-geh%C3%A4ngte')).toEqual(['der-gehangte', 'der-gehaengte'])
    expect(asciiSpellings('de', 'könig-der-stäbe')).toEqual(['koenig-der-staebe', 'konig-der-stabe'])
    expect(asciiSpellings('en', 'büyücü')).toEqual(['buyucu', 'bueyuecue'])
  })

  it('has nothing to offer for a slug that is already plain', () => {
    expect(asciiSpellings('fr', 'le-pendu')).toEqual([])
    expect(asciiSpellings('de', '')).toEqual([])
  })
})

describe('matchLegacySlug', () => {
  const de = new Set(['bube-der-muenzen-tarot-lexikon', 'koenig-der-staebe-tarot-lexikon'])
  const deArticles = new Set(['koenig-der-staebe-tarot-spiritualitaet', 'vier-der-staebe-tarot-liebe', 'zwei-der-staebe-tarot-spiritualitaet'])
  const es = new Set(['tres-de-bastos-tarot-lexikon', 'tres-de-copas-tarot-lexikon'])
  const fr = new Set(['sept-de-batons-tarot-lexikon', 'sept-de-coupes-tarot-lexikon'])
  const it_ = new Set(['il-ierofante-tarot-lexikon', 'il-mago-tarot-lexikon'])
  const tr = new Set(['basrahibe-tarot-lexikon', 'guc-tarot-lexikon', 'gunes-tarot-lexikon', 'ay-tarot-lexikon'])

  it('maps the old URLs Google still shows', () => {
    expect(matchLegacySlug('de', 'page-der-muenzen', de, LEX)).toBe('bube-der-muenzen-tarot-lexikon')
    expect(matchLegacySlug('de', 'k%C3%B6nig-der-st%C3%A4be-tarot-spiritualit%C3%A4t', deArticles)).toBe('koenig-der-staebe-tarot-spiritualitaet')
    expect(matchLegacySlug('de', 'vier-der-st%C3%A4be-tarot-liebe', deArticles)).toBe('vier-der-staebe-tarot-liebe')
    expect(matchLegacySlug('es', 'tres-de-varas', es, LEX)).toBe('tres-de-bastos-tarot-lexikon')
    expect(matchLegacySlug('fr', 'sept-de-b-tons', fr, LEX)).toBe('sept-de-batons-tarot-lexikon')
    expect(matchLegacySlug('it', 'il-papa', it_, LEX)).toBe('il-ierofante-tarot-lexikon')
    expect(matchLegacySlug('tr', 'ba-rahibe', tr, LEX)).toBe('basrahibe-tarot-lexikon')
    expect(matchLegacySlug('tr', 'gue', tr, LEX)).toBe('guc-tarot-lexikon')
  })

  it('maps the 13 lexicon URLs from the Search Console 404 report (18 Dec 2026)', () => {
    const cases: ['fr' | 'tr', string, string][] = [
      ['fr', 'quatre-d-p-es', 'quatre-d-epees-tarot-lexikon'],
      ['fr', 'deux-de-pentacles', 'deux-de-deniers-tarot-lexikon'],
      ['fr', 'page-de-coupes', 'valet-de-coupes-tarot-lexikon'],
      ['fr', 'cinq-d-p-es', 'cinq-d-epees-tarot-lexikon'],
      ['fr', 'sept-d-p-es', 'sept-d-epees-tarot-lexikon'],
      ['fr', 'la-tour', 'la-maison-dieu-tarot-lexikon'],
      ['fr', 'page-de-pentacles', 'valet-de-deniers-tarot-lexikon'],
      ['fr', 'le-pape', 'le-hierophante-tarot-lexikon'],
      ['fr', 'neuf-d-p-es', 'neuf-d-epees-tarot-lexikon'],
      ['tr', 't-ls-mlar-n-alt-s', 't-ls-mlar-alt-l-s-tarot-lexikon'],
      ['tr', 't-ls-mlar-n-prensi', 't-ls-mlar-usag-tarot-lexikon'],
      ['tr', 'k-l-lar-n-be-lisi', 'k-l-clar-beslisi-tarot-lexikon'],
      ['tr', 'asalar-n-onlusu', 'degnekler-onlusu-tarot-lexikon'],
    ]
    const lexicon = { fr: new Set(cases.filter((c) => c[0] === 'fr').map((c) => c[2])), tr: new Set(cases.filter((c) => c[0] === 'tr').map((c) => c[2])) }
    for (const [lang, old, target] of cases) expect(matchLegacySlug(lang, old, lexicon[lang], LEX), old).toBe(target)
    // Only when the target page exists; never across languages.
    expect(matchLegacySlug('fr', 'la-tour', new Set(['la-tour-tarot-lexikon']), LEX)).toBe('la-tour-tarot-lexikon')
    expect(matchLegacySlug('de', 'le-pape', lexicon.fr, LEX)).toBeNull()
  })

  it('maps the German lexicon names crawlers took from the card articles (server log, Dec 2026)', () => {
    const lexicon = new Set(['die-kaiserin-tarot-lexikon', 'der-kaiser-tarot-lexikon', 'ass-der-muenzen-tarot-lexikon'])
    expect(matchLegacySlug('de', 'die-herrscherin-tarot-lexikon', lexicon, LEX)).toBe('die-kaiserin-tarot-lexikon')
    expect(matchLegacySlug('de', 'die-herrscherin', lexicon, LEX)).toBe('die-kaiserin-tarot-lexikon')
    expect(matchLegacySlug('de', 'der-herrscher-tarot-lexikon', lexicon, LEX)).toBe('der-kaiser-tarot-lexikon')
    expect(matchLegacySlug('de', 'ass-der-pentakel-tarot-lexikon', lexicon, LEX)).toBe('ass-der-muenzen-tarot-lexikon')
    // The articles keep "Herrscherin": their own slugs are never rewritten.
    const articles = new Set(['die-herrscherin-tarot-liebe', 'ass-der-muenzen-tarot-liebe'])
    expect(matchLegacySlug('de', 'die-herrscherin-tarot-lexikon', articles)).toBeNull()
    expect(matchLegacySlug('de', 'ass-der-pentakel-tarot-liebe', articles)).toBe('ass-der-muenzen-tarot-liebe')
  })

  it('refuses unknown, ambiguous or too short slugs', () => {
    expect(matchLegacySlug('de', 'nope-xyz', de, LEX)).toBeNull()
    expect(matchLegacySlug('tr', 'a', tr, LEX)).toBeNull()
    expect(matchLegacySlug('fr', 'sept-de-c', fr, LEX)).toBeNull()
    const twins = new Set(['abcd-tarot-lexikon', 'abce-tarot-lexikon'])
    expect(matchLegacySlug('en', 'abcf', twins, LEX)).toBeNull()
  })

  it('never maps a slug onto itself', () => {
    expect(matchLegacySlug('es', 'tres-de-bastos-tarot-lexikon', es, LEX)).toBeNull()
  })
})
