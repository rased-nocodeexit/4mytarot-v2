import { describe, expect, it } from 'vitest'
import { normalizeSuitNames, normalizeSuitNamesDeep } from './suitNames'

const es = (s: string) => normalizeSuitNames('es', s)
const fr = (s: string) => normalizeSuitNames('fr', s)

describe('normalizeSuitNames (es: Varas → Bastos)', () => {
  it('renames the card names', () => {
    expect(es('As de Varas: significado en el amor')).toBe('As de Bastos: significado en el amor')
    expect(es('El **Diez de Varas** invertido')).toBe('El **Diez de Bastos** invertido')
    expect(es('Arcanos Menores Varas')).toBe('Arcanos Menores Bastos')
    expect(es('SIETE DE VARAS')).toBe('SIETE DE BASTOS')
  })

  it('makes the determiner masculine', () => {
    expect(es('las Varas representan la acción')).toBe('los Bastos representan la acción')
    expect(es('Las Varas hablan de pasión')).toBe('Los Bastos hablan de pasión')
    expect(es('El fuego de las Varas necesita oxígeno')).toBe('El fuego de los Bastos necesita oxígeno')
    expect(es('frente a las Varas')).toBe('frente a los Bastos')
    expect(es('estas Varas y esas Varas')).toBe('estos Bastos y esos Bastos')
    expect(es('Todas las Varas, otras Varas, algunas Varas')).toBe('Todos los Bastos, otros Bastos, algunos Bastos')
    expect(es('El fuego de las **Varas**')).toBe('El fuego de los **Bastos**')
    expect(es('palo de Varas')).toBe('palo de Bastos')
  })

  it('renames unambiguous lowercase suit phrases only', () => {
    expect(es('el palo de varas (fuego)')).toBe('el palo de bastos (fuego)')
    expect(es('otras cartas de varas')).toBe('otras cartas de bastos')
    expect(es('significado cinco de varas')).toBe('significado cinco de bastos')
    expect(es('la velocidad del 8 de varas')).toBe('la velocidad del 8 de bastos')
    // The rods in the image keep their everyday name.
    expect(es('Las varas caen al suelo y diez varas pesan')).toBe('Las varas caen al suelo y diez varas pesan')
    expect(es('luchan con varas de madera')).toBe('luchan con varas de madera')
  })

  it('drops the old name given as an alternative', () => {
    expect(es('El As de Bastos (o Varas) es una carta dinámica')).toBe('El As de Bastos es una carta dinámica')
    expect(es('el As de Varas (también llamado As de Bastos)')).toBe('el As de Bastos')
    expect(es('el Dos de Varas (también conocido como Dos de Bastos)')).toBe('el Dos de Bastos')
    expect(es('el palo de varas (o bastos) está asociado')).toBe('el palo de bastos está asociado')
    expect(es('**Bastos** (también llamados varas): fuego')).toBe('**Bastos**: fuego')
    expect(es('Bastos o Varas (fuego)')).toBe('Bastos (fuego)')
    expect(es('la **Reina de Varas** (o Bastos) emerge')).toBe('la **Reina de Bastos** emerge')
    // Another name of the rank is real information: kept.
    expect(es('la **Sota de Varas** (también conocida como Paje de Bastos)')).toBe('la **Sota de Bastos** (también conocida como Paje de Bastos)')
  })

  it('never touches URLs or slugs', () => {
    expect(es('[Diez de Varas](/es/guia/cartas/diez-de-varas-tarot-amor/)')).toBe('[Diez de Bastos](/es/guia/cartas/diez-de-varas-tarot-amor/)')
    expect(es('ver /es/guia/cartas/as-de-varas-tarot-amor/ y https://4mytarot.com/es/guia/cartas/Varas')).toBe(
      'ver /es/guia/cartas/as-de-varas-tarot-amor/ y https://4mytarot.com/es/guia/cartas/Varas',
    )
    expect(es('<a href="/es/x/Varas">Varas</a>')).toBe('<a href="/es/x/Varas">Bastos</a>')
    expect(es('as-de-varas-tarot-amor')).toBe('as-de-varas-tarot-amor')
  })

  it('leaves other languages alone', () => {
    expect(normalizeSuitNames('en', 'Ten of Pentacles, Varas')).toBe('Ten of Pentacles, Varas')
    expect(normalizeSuitNames('fr', 'As de Varas')).toBe('As de Varas')
    expect(normalizeSuitNames('es', 'Diez de Pentacles')).toBe('Diez de Pentacles')
  })
})

describe('normalizeSuitNames (fr: Pentacles → Deniers)', () => {
  it('renames the suit in every form', () => {
    expect(fr('Neuf de Pentacles : signification')).toBe('Neuf de Deniers : signification')
    expect(fr('les Pentacles, des Pentacles, aux Pentacles')).toBe('les Deniers, des Deniers, aux Deniers')
    expect(fr('Le Pentacle demande de la patience')).toBe('Le Denier demande de la patience')
    expect(fr('il tient un pentacle doré ; les pentacles tombent')).toBe('il tient un denier doré ; les deniers tombent')
    expect(fr('ROI DE PENTACLES')).toBe('ROI DE DENIERS')
  })

  it('drops the old name given as an alternative', () => {
    expect(fr('les Pentacles (ou Deniers) traitent')).toBe('les Deniers traitent')
    expect(fr('le **Deux de Deniers** (ou Pentacles) est')).toBe('le **Deux de Deniers** est')
    expect(fr('l’As de Pentacles (ou As de Deniers) est')).toBe('l’As de Deniers est')
    expect(fr('les Deniers ou Pentacles, liés à la Terre')).toBe('les Deniers, liés à la Terre')
    expect(fr("Les Pentacles, que l'on appelle aussi Deniers, relèvent de la terre")).toBe('Les Deniers relèvent de la terre')
    expect(fr("la couleur des Pentacles, qu'on appelle aussi Deniers. La main")).toBe('la couleur des Deniers. La main')
    expect(fr('**Deniers** (aussi appelés Pentacles) : argent')).toBe('**Deniers** : argent')
    expect(fr('la suite des Deniers (ou Pentacles), qui traite')).toBe('la suite des Deniers, qui traite')
    expect(fr('le **Page de Pentacles** (ou Valet de Deniers) représente')).toBe('le **Page de Deniers** (ou Valet de Deniers) représente')
  })

  it('never touches URLs or slugs', () => {
    expect(fr('[Neuf de Pentacles](/fr/guide/cartes/neuf-de-pentacles-tarot-carriere/)')).toBe('[Neuf de Deniers](/fr/guide/cartes/neuf-de-pentacles-tarot-carriere/)')
    expect(fr('neuf-de-pentacles-tarot-carriere')).toBe('neuf-de-pentacles-tarot-carriere')
    expect(fr("'gallery.pentacles'")).toBe("'gallery.pentacles'")
  })
})

describe('normalizeSuitNamesDeep', () => {
  const row = {
    id: 'x',
    slug: 'diez-de-varas-tarot-amor',
    lang: 'es',
    cardName: 'Diez de Varas',
    title: 'Diez de Varas en el amor',
    keywords: ['diez de varas', 'tarot'],
    cardCombinations: [{ cardId: 23, cardName: 'Dos de Varas', description: 'Con las Varas…' }],
    updatedAt: new Date('2026-12-01T00:00:00Z'),
    count: 3,
  }

  it('normalises every display string but not ids, slugs or dates', () => {
    const out = normalizeSuitNamesDeep('es', row)
    expect(out).toEqual({
      ...row,
      cardName: 'Diez de Bastos',
      title: 'Diez de Bastos en el amor',
      keywords: ['diez de bastos', 'tarot'],
      cardCombinations: [{ cardId: 23, cardName: 'Dos de Bastos', description: 'Con los Bastos…' }],
    })
    expect(out.slug).toBe('diez-de-varas-tarot-amor')
    expect(out.updatedAt).toBe(row.updatedAt)
  })

  it('returns the same object when nothing changes', () => {
    const clean = { title: 'As de Copas', list: ['a'] }
    expect(normalizeSuitNamesDeep('es', clean)).toBe(clean)
    expect(normalizeSuitNamesDeep('de', row)).toBe(row)
  })
})

describe('Turkish texts', () => {
  it('calls the page of a suit "Prens", like the card headings', () => {
    expect(normalizeSuitNames('tr', 'Değnek Uşağı, yeni bir başlangıç.')).toBe('Asaların Prensi, yeni bir başlangıç.')
    expect(normalizeSuitNames('tr', 'Asaların Uşağı ve Kupa Uşağı')).toBe('Asaların Prensi ve Kupaların Prensi')
    expect(normalizeSuitNames('tr', 'Tılsım破uşağı, somut')).toBe('Tılsımların Prensi, somut')
  })
  it('leaves addresses and other words alone', () => {
    const text = '[kart](/tr/sozluk/kupalar-usag-tarot-lexikon/) sarayın uşağı'
    expect(normalizeSuitNames('tr', text)).toBe(text)
  })
})
