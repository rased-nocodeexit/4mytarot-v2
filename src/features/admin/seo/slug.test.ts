import { describe, expect, it } from 'vitest'
import { articleSlug, lexiconSlug, slugError } from './slug'

describe('lexiconSlug (v1 common/slug.ts)', () => {
  it('expands German umlauts', () => {
    expect(lexiconSlug('Der Narr')).toBe('der-narr-tarot-lexikon')
    expect(lexiconSlug('Königin der Münzen')).toBe('koenigin-der-muenzen-tarot-lexikon')
    expect(lexiconSlug('Die Mäßigkeit')).toBe('die-maessigkeit-tarot-lexikon')
  })
  it('folds Turkish letters incl. dotted capital İ', () => {
    expect(lexiconSlug('Yıldız')).toBe('yildiz-tarot-lexikon')
    expect(lexiconSlug('İmparatoriçe')).toBe('imparatorice-tarot-lexikon')
    expect(lexiconSlug('Değnekler Şövalyesi', 'tr')).toBe('degnekler-sovalyesi-tarot-lexikon')
    expect(articleSlug('Güç', 'love', 'tr')).toBe('guc-tarot-ask')
    expect(articleSlug('Ölüm', 'love', 'tr')).toBe('olum-tarot-ask')
  })
  it('drops elision apostrophes and accents', () => {
    expect(lexiconSlug("L'Impératrice")).toBe('limperatrice-tarot-lexikon')
    expect(lexiconSlug('As d’Épées')).toBe('as-depees-tarot-lexikon')
    expect(lexiconSlug('El Ermitaño')).toBe('el-ermitano-tarot-lexikon')
  })
})

describe('articleSlug (v1 generate-seo-article)', () => {
  it('builds <card>-tarot-<context label>', () => {
    expect(articleSlug('Der Narr', 'love', 'de')).toBe('der-narr-tarot-liebe')
    expect(articleSlug('Die Kraft', 'spirituality', 'de')).toBe('die-kraft-tarot-spiritualitaet')
    expect(articleSlug("L'Ermite", 'love', 'fr')).toBe('lermite-tarot-amour')
    expect(articleSlug('The Fool', 'decision', 'en')).toBe('the-fool-tarot-decision')
    expect(articleSlug('İmparatoriçe', 'love', 'tr')).toBe('imparatorice-tarot-ask')
    expect(articleSlug('El Loco', 'decision', 'es')).toBe('el-loco-tarot-decision')
  })
})

describe('slugError', () => {
  it('accepts lowercase kebab case', () => {
    expect(slugError('der-narr-tarot-lexikon')).toBeNull()
    expect(slugError('a1')).toBeNull()
  })
  it('rejects empty, invalid and too long slugs', () => {
    expect(slugError('')).toBe('slug_required')
    expect(slugError('Der-Narr')).toBe('slug_invalid')
    expect(slugError('der--narr')).toBe('slug_invalid')
    expect(slugError('-narr')).toBe('slug_invalid')
    expect(slugError('narr/x')).toBe('slug_invalid')
    expect(slugError('a'.repeat(151))).toBe('slug_too_long')
  })
})
