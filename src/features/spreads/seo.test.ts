import { describe, expect, it } from 'vitest'
import { spreadPageMetadata } from './seo'

describe('spread page metadata', () => {
  it('marks a draft page noindex, follow without hreflang', () => {
    const meta = spreadPageMetadata('es', 'horseshoe', 'Tirada de la Herradura | 4mytarot')
    expect(meta.robots).toEqual({ index: false, follow: true })
    expect(meta.alternates?.languages).toBeUndefined()
    expect(String(meta.alternates?.canonical)).toMatch(/\/es\/.+\/tirada-de-herradura\/$/)
  })

  it('links only the live languages of a new spread with hreflang', () => {
    const meta = spreadPageMetadata('de', 'horseshoe', 'Hufeisen-Legung | 4mytarot')
    expect(meta.robots).toMatchObject({ index: true, follow: true })
    expect(Object.keys(meta.alternates?.languages ?? {}).sort()).toEqual(['de', 'en', 'x-default'])
  })

  it('keeps all six languages for a spread that is live everywhere', () => {
    const meta = spreadPageMetadata('fr', 'celticCross', 'Croix celtique | 4mytarot')
    expect(Object.keys(meta.alternates?.languages ?? {})).toHaveLength(7)
  })
})
