import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { SUPPORTED_LANGUAGES } from '@core/i18n/types'
import { cardFileKey } from '@core/data/tarotCardKeys'
import { getCardTranslation, loadAllTarotTranslations } from '@core/data/tarotTranslations'
import { cardNumber, cardNumeral, cardOtherNames, otherNamesLine } from './cardNumerals'
import { parseFrontMatter } from './frontMatter'
import { lexiconTitleFor, MEANING_WORD, TITLE_MAX } from './seoMeta'

const IDS = Array.from({ length: 78 }, (_, id) => id)
const writtenTitle = (lang: string, id: number) => {
  const file = path.join(process.cwd(), 'content/cards', lang, `${cardFileKey(id)}.md`)
  return fs.existsSync(file) ? parseFrontMatter(fs.readFileSync(file, 'utf8')).meta.title : undefined
}

describe('digit forms of the card names', () => {
  beforeAll(async () => {
    await loadAllTarotTranslations()
  })

  it('writes the cards the way people type them in each language', () => {
    const four = { de: '4 Kelche', en: '4 of Cups', es: '4 de Copas', it: '4 di Coppe', fr: '4 de Coupes', tr: "Kupa 4'lüsü" }
    const eight = { de: '8 Schwerter', en: '8 of Swords', es: '8 de Espadas', it: '8 di Spade', fr: "8 d'Épées", tr: "Kılıç 8'lisi" }
    const two = { de: '2 Stäbe', en: '2 of Wands', es: '2 de Bastos', it: '2 di Bastoni', fr: '2 de Bâtons', tr: "Asa 2'lisi" }
    const ten = { de: '10 Münzen', en: '10 of Pentacles', es: '10 de Oros', it: '10 di Denari', fr: '10 de Deniers', tr: "Tılsım 10'lusu" }
    for (const l of SUPPORTED_LANGUAGES) {
      expect(cardNumeral(l, 39)).toBe(four[l])
      expect(cardNumeral(l, 57)).toBe(eight[l])
      expect(cardNumeral(l, 23)).toBe(two[l])
      expect(cardNumeral(l, 73)).toBe(ten[l])
    }
  })

  it('has exactly 36 digit forms per language, all different, with the suit of the card name', () => {
    for (const l of SUPPORTED_LANGUAGES) {
      const forms = IDS.map((id) => [id, cardNumeral(l, id)] as const).filter((x): x is readonly [number, string] => x[1] !== null)
      expect(forms).toHaveLength(36)
      expect(new Set(forms.map((f) => f[1])).size).toBe(36)
      for (const [id, form] of forms) {
        const name = getCardTranslation(id, l).name
        expect(form, name).toContain(String(cardNumber(id)))
        // "Vier der Kelche" / "4 Kelche", "Huit d'Épées" / "8 d'Épées"; Turkish: "Kupaların …" / "Kupa …".
        if (l === 'tr') expect(name.startsWith(form.split(' ')[0]), name).toBe(true)
        else expect(name.endsWith(form.replace(/^\d+ /, '')), `${name} / ${form}`).toBe(true)
      }
    }
  })

  it('numbers the major arcana and the pip cards, not the court cards', () => {
    expect([0, 21, 22, 31].map(cardNumber)).toEqual([0, 21, 1, 10])
    expect([32, 33, 34, 35, 77].map(cardNumber)).toEqual([null, null, null, null, null])
  })

  it('names the other spellings in one line, and nothing where there is none', () => {
    expect(otherNamesLine('de', 39, 'Four of Cups')).toBe('Auch 4 der Kelche oder 4 Kelche geschrieben, auf Englisch Four of Cups.')
    expect(otherNamesLine('de', 77, 'King of Pentacles')).toBe('Auf Englisch: King of Pentacles.')
    expect(otherNamesLine('it', 29, 'Eight of Wands')).toBe('Si scrive anche 8 di Bastoni o 8 Bastoni.')
    expect(otherNamesLine('tr', 39)).toBe("Kupa Dörtlüsü ya da Kupa 4'lüsü olarak da bilinir.")
    expect(cardOtherNames('tr', 25)).toEqual(['Asa Dörtlüsü', 'Değnek Dörtlüsü', "Asa 4'lüsü"])
    expect(cardOtherNames('tr', 77)).toEqual(['Tılsım Kralı'])
    expect(otherNamesLine('en', 77, 'King of Pentacles')).toBeNull()
    expect(otherNamesLine('fr', 0, 'The Fool')).toBeNull()
  })

  it('gives every lexicon page a unique title of at most 60 characters with name, digit form and meaning word', () => {
    for (const l of SUPPORTED_LANGUAGES) {
      const titles = IDS.map((id) => {
        const { name } = getCardTranslation(id, l)
        const title = lexiconTitleFor(l, name, id, writtenTitle(l, id))
        expect(title.length, title).toBeLessThanOrEqual(TITLE_MAX)
        // The written German titles use ß ("Die Mäßigkeit"), the card table ss.
        expect(title.replace(/ß/g, 'ss'), title).toContain(name)
        expect(title.toLowerCase(), title).toContain(MEANING_WORD[l].toLowerCase())
        const numeral = cardNumeral(l, id)
        if (numeral) expect(title, title).toContain(numeral)
        return title
      })
      expect(new Set(titles).size).toBe(78)
    }
  })
})
