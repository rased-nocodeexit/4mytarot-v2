import { describe, expect, it } from 'vitest'
import { matchLegacySlug, transliterate } from './legacySlug'

const LEX = '-tarot-lexikon'

describe('transliterate', () => {
  it('handles umlauts, Turkish letters, accents and encoded input', () => {
    expect(transliterate('de', 'k%C3%B6nig-der-st%C3%A4be')).toBe('koenig-der-staebe')
    expect(transliterate('tr', 'baş-rahibe')).toBe('bas-rahibe')
    expect(transliterate('fr', 'sept-de-bâtons')).toBe('sept-de-batons')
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
