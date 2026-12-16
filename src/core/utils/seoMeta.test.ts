import { beforeAll, describe, expect, it } from 'vitest'
import { SUPPORTED_LANGUAGES, type Language } from '@core/i18n/types'
import { getCardTranslation, loadAllTarotTranslations } from '@core/data/tarotTranslations'
import { CARD_CONTEXTS } from './cardLinks'
import {
  cardArticleDescription,
  cardArticleTeaser,
  cardArticleTitle,
  clampText,
  DESCRIPTION_MAX,
  guideTitle,
  lexiconDescription,
  lexiconTitle,
  lexiconTitleFor,
  MEANING_WORD,
  TITLE_MAX,
} from './seoMeta'

describe('seoMeta', () => {
  beforeAll(async () => {
    await loadAllTarotTranslations()
  })

  it('keeps every lexicon and card article title within 60 characters, with the meaning word', () => {
    expect(TITLE_MAX).toBe(60)
    for (const lang of SUPPORTED_LANGUAGES)
      for (let id = 0; id < 78; id++) {
        const name = getCardTranslation(id, lang).name
        const title = lexiconTitle(lang, name, id)
        expect(title.startsWith(name), title).toBe(true)
        expect(title.length, title).toBeLessThanOrEqual(TITLE_MAX)
        expect(title.toLowerCase(), title).toContain(MEANING_WORD[lang].toLowerCase())
        for (const c of CARD_CONTEXTS) expect(cardArticleTitle(lang, name, c).length, `${lang} ${name} ${c}`).toBeLessThanOrEqual(TITLE_MAX)
      }
  })

  it('names the card the way people search for it', () => {
    expect(lexiconTitle('tr', 'Deli', 0)).toBe('Deli (Joker) Tarot Kartı Anlamı: Ters, Aşk, Evet Hayır')
    expect(lexiconTitle('en', 'Three of Swords', 52)).toBe('Three of Swords (3 of Swords) Tarot Meaning: Reversed & Love')
    expect(lexiconTitle('en', 'King of Pentacles', 77)).toBe('King of Pentacles Tarot Meaning: Reversed, Love & Yes or No')
    expect(lexiconTitle('es', 'El Loco', 0)).toBe('El Loco tarot: significado, invertida, amor y sí o no')
  })

  it('keeps a written lexicon title only with the meaning word and within the limit', () => {
    expect(lexiconTitleFor('de', 'Der Narr', 0, 'Der Narr Tarot Bedeutung: umgekehrt, Liebe & Ja oder Nein')).toBe(
      'Der Narr Tarot Bedeutung: umgekehrt, Liebe & Ja oder Nein'
    )
    expect(lexiconTitleFor('en', 'The Fool', 0, 'The Fool Tarot: Reversed in Love, Feelings & Yes or No')).toBe(
      'The Fool Tarot Card Meaning: Reversed, Love & Yes or No'
    )
    expect(lexiconTitleFor('fr', 'Le Mat', 0, null)).toContain('signification')
    // Two to Ten: a written title without the digit form gives way to the template.
    expect(lexiconTitleFor('de', 'Vier der Kelche', 39, 'Vier der Kelche Tarot Bedeutung: umgekehrt & Liebe')).toBe('Vier der Kelche (4 Kelche) Tarot Bedeutung: umgekehrt, Liebe')
    expect(lexiconTitleFor('tr', 'Deli', 0, 'Deli Kartı: Ters Anlamı, Aşk, Duygular ve Evet/Hayır')).toBe('Deli (Joker) Tarot Kartı Anlamı: Ters, Aşk, Evet Hayır')
  })

  it('replaces German or too-short database text outside German', () => {
    const german = 'Erfahre die Bedeutung von Cuatro de Oros für Amor und was die Karte dir sagt'
    expect(cardArticleTitle('es', 'Cuatro de Oros', 'love')).toBe(
      'Cuatro de Oros tarot: significado en el amor e invertida'
    )
    const d = cardArticleDescription('es', 'Cuatro de Oros', 'love', german, '')
    expect(d).not.toContain('Erfahre')
    expect(d.length).toBeLessThanOrEqual(DESCRIPTION_MAX)
    expect(lexiconDescription('fr', 'Le Diable', 'Attachements, dépendances.', null)).toContain(
      'Le Diable au tarot'
    )
  })

  it('keeps good database text', () => {
    expect(cardArticleTitle('de', 'Der Turm', 'love')).toBe('Der Turm Tarot Liebe: Bedeutung aufrecht & umgekehrt')
    // Long names fall back to a shorter variant that fits.
    for (const lang of SUPPORTED_LANGUAGES)
      for (const c of CARD_CONTEXTS)
        expect(cardArticleTitle(lang, 'Die Hohepriesterin', c).length).toBeLessThanOrEqual(TITLE_MAX)
    for (const c of CARD_CONTEXTS)
      expect(cardArticleDescription('de', 'Der Turm', c, 'x'.repeat(120), '')).toBe('x'.repeat(120))
  })

  it('replaces the German placeholder teaser on hub pages outside German', () => {
    const placeholders: [Language, string, string][] = [
      ['fr', 'La Tempérance', 'Erfahre die Bedeutung von La Tempérance für Amour'],
      ['tr', 'Ermiş', 'Erfahre die Bedeutung von Ermiş für Aşk'],
      ['it', 'La Giustizia', 'Erfahre die Bedeutung von La Giustizia für Amore'],
      ['en', 'Ten of Wands', 'Erfahre die Bedeutung von Ten of Wands für Love'],
    ]
    for (const [lang, card, german] of placeholders) {
      const teaser = cardArticleTeaser(lang, card, 'love', german)
      expect(teaser).not.toContain('Erfahre')
      expect(teaser).toContain(card)
    }
    const french = "Découvre ce que La Tempérance révèle sur l'équilibre dans ton couple."
    expect(cardArticleTeaser('fr', 'La Tempérance', 'love', french)).toBe(french)
    expect(cardArticleTeaser('de', 'Der Turm', 'love', 'Erfahre die Bedeutung von Der Turm für Liebe')).toBe(
      'Erfahre die Bedeutung von Der Turm für Liebe'
    )
  })

  it('clamps at a sentence or word boundary', () => {
    const long = `${'Ein Satz mit Inhalt. '.repeat(12)}`
    const out = clampText(long)
    expect(out.length).toBeLessThanOrEqual(DESCRIPTION_MAX)
    expect(out.endsWith('.')).toBe(true)
    expect(clampText('kurz')).toBe('kurz')
  })

  it('lengthens short guide titles only', () => {
    expect(guideTitle('de', 'Was ist Tarot?')).toBe('Was ist Tarot? – Tarot-Ratgeber | 4mytarot')
    const long = 'Tarot als Entscheidungshilfe: Wie die Karten beim Abwägen helfen'
    expect(guideTitle('de', long)).toBe(long)
  })
})
