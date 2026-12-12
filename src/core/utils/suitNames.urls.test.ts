/**
 * The suit-name change (es "Varas" → "Bastos", fr "Pentacles" → "Deniers") is text only: no URL
 * may move. These tests pin the URLs that could in principle follow the card names, and check that
 * the repo's own es/fr texts no longer use the old names.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { tarotES } from '@core/data/tarotTranslations/es'
import { frTarotTranslations } from '@core/data/tarotTranslations/fr'
import { articleSlug } from '@/features/admin/seo/slug'
import { enumerateStaticRoutes, href } from '@/routes/registry'
import { normalizeSuitNames } from './suitNames'

const WANDS = Array.from({ length: 14 }, (_, i) => 22 + i)
const PENTACLES = Array.from({ length: 14 }, (_, i) => 64 + i)

/** The live love-article slugs (MongoDB cardArticles, 2026-12-13), in card order. */
const ES_LOVE_SLUGS = ['as', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'sota', 'caballero', 'reina', 'rey'].map((r) => `${r}-de-varas-tarot-amor`)
const FR_LOVE_SLUGS = ['as', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'page', 'cavalier', 'reine', 'roi'].map((r) => `${r}-de-pentacles-tarot-amour`)

describe('suit names: URLs stay where they are', () => {
  it('the cards are called Bastos (es) and Deniers (fr)', () => {
    for (const id of WANDS) expect(tarotES[id].name).toMatch(/ de Bastos$/)
    for (const id of PENTACLES) expect(frTarotTranslations[id].name).toMatch(/ de Deniers$/)
  })

  it('a new article of a renamed card gets the slug spelling of the live ones', () => {
    expect(WANDS.map((id) => articleSlug(tarotES[id].name, 'love', 'es'))).toEqual(ES_LOVE_SLUGS)
    expect(PENTACLES.map((id) => articleSlug(frTarotTranslations[id].name, 'love', 'fr'))).toEqual(FR_LOVE_SLUGS)
    expect(articleSlug('Diez de Bastos', 'career', 'es')).toBe('diez-de-varas-tarot-carrera')
    expect(articleSlug('Neuf de Deniers', 'career', 'fr')).toBe('neuf-de-pentacles-tarot-carriere')
    // Other languages and suits are untouched.
    expect(articleSlug('Nueve de Oros', 'love', 'es')).toBe('nueve-de-oros-tarot-amor')
    expect(articleSlug('Ten of Pentacles', 'love', 'en')).toBe('ten-of-pentacles-tarot-love')
  })

  it('the static es/fr URLs do not depend on card names', () => {
    const paths = (locale: 'es' | 'fr') => enumerateStaticRoutes(locale).map((r) => href(locale, r))
    const es = paths('es')
    const fr = paths('fr')
    // Same set as before the rename: suit hubs and combination pages keep their slugs.
    expect(es).toEqual(expect.arrayContaining(['/es/cartas-tarot/bastos/', '/es/cartas-tarot/oros/', '/es/guia/combinaciones/bastos/']))
    expect(fr).toEqual(expect.arrayContaining(['/fr/cartes-tarot/deniers/', '/fr/cartes-tarot/batons/', '/fr/guide/combinaisons/deniers/']))
    // Nothing in the static routes is built from a card name.
    expect(es.filter((p) => /varas/.test(p))).toEqual([])
    expect(fr.filter((p) => /pentacles/.test(p))).toEqual([])
    expect(new Set(es).size).toBe(es.length)
    expect(new Set(fr).size).toBe(fr.length)
  })

  it('links inside article text keep their old slugs', () => {
    const md = 'Ver [el Diez de Varas en el amor](/es/guia/cartas/diez-de-varas-tarot-amor/) y el [As de Varas](/es/lexico/as-de-bastos-tarot-lexikon/).'
    expect(normalizeSuitNames('es', md)).toBe('Ver [el Diez de Bastos en el amor](/es/guia/cartas/diez-de-varas-tarot-amor/) y el [As de Bastos](/es/lexico/as-de-bastos-tarot-lexikon/).')
  })
})

describe('suit names: repo texts', () => {
  const ROOT = process.cwd()
  const files = (lang: 'es' | 'fr') =>
    ['cards', 'guides', 'pages', 'article-fixes'].flatMap((dir) => {
      const d = join(ROOT, 'content', dir, lang)
      return readdirSync(d).filter((f) => f.endsWith('.md')).map((f) => join(d, f))
    })

  it.each(['es', 'fr'] as const)('content/*/%s is already normalised at the source', (lang) => {
    const unnormalised = files(lang).filter((f) => {
      const text = readFileSync(f, 'utf8')
      return normalizeSuitNames(lang, text) !== text
    })
    expect(unnormalised).toEqual([])
  })

  it('the es/fr card tables use the new names', () => {
    for (const id of Object.keys(tarotES)) expect(normalizeSuitNames('es', JSON.stringify(tarotES[Number(id)]))).toBe(JSON.stringify(tarotES[Number(id)]))
    for (const id of Object.keys(frTarotTranslations)) expect(normalizeSuitNames('fr', JSON.stringify(frTarotTranslations[Number(id)]))).toBe(JSON.stringify(frTarotTranslations[Number(id)]))
  })
})
