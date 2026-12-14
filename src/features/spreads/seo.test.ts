import { afterEach, describe, expect, it } from 'vitest'
import { SPREADS_COPY } from './copy'
import { spreadPageMetadata } from './seo'

describe('spread page metadata', () => {
  // Every spread is live in all six languages; the draft cases mark the Turkish horseshoe page here.
  const horseshoeTr = SPREADS_COPY.tr.spreads.horseshoe
  afterEach(() => {
    delete horseshoeTr.draft
  })

  it('marks a draft page noindex, follow without hreflang', () => {
    horseshoeTr.draft = true
    const meta = spreadPageMetadata('tr', 'horseshoe', 'At Nalı Açılımı | 4mytarot')
    expect(meta.robots).toEqual({ index: false, follow: true })
    expect(meta.alternates?.languages).toBeUndefined()
    expect(String(meta.alternates?.canonical)).toMatch(/\/tr\/.+\/at-nali-acilimi\/$/)
  })

  it('links only the live languages of a spread with hreflang', () => {
    horseshoeTr.draft = true
    const meta = spreadPageMetadata('de', 'horseshoe', 'Hufeisen-Legung | 4mytarot')
    expect(meta.robots).toMatchObject({ index: true, follow: true })
    expect(Object.keys(meta.alternates?.languages ?? {}).sort()).toEqual(['de', 'en', 'es', 'fr', 'it', 'x-default'])
  })

  it('keeps all six languages for a spread that is live everywhere, the new spreads included', () => {
    expect(Object.keys(spreadPageMetadata('fr', 'celticCross', 'Croix celtique | 4mytarot').alternates?.languages ?? {})).toHaveLength(7)
    const meta = spreadPageMetadata('it', 'horseshoe', 'Stesa a ferro di cavallo tarocchi: 7 carte | 4mytarot')
    expect(meta.robots).toMatchObject({ index: true, follow: true })
    expect(Object.keys(meta.alternates?.languages ?? {}).sort()).toEqual(['de', 'en', 'es', 'fr', 'it', 'tr', 'x-default'])
  })
})
