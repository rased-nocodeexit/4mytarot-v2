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
  TITLE_MAX,
} from './seoMeta'

describe('seoMeta', () => {
  beforeAll(async () => {
    await loadAllTarotTranslations()
  })

  it('keeps every lexicon title within the limit', () => {
    for (const lang of SUPPORTED_LANGUAGES)
      for (let id = 0; id < 78; id++) {
        const name = getCardTranslation(id, lang).name
        const title = lexiconTitle(lang, name)
        expect(title.startsWith(name) || title.includes(name)).toBe(true)
        // Only the bare "{card} Tarot Bedeutung" fallback may run over, for very long names.
        if (title.length > TITLE_MAX) expect(title.length).toBeLessThan(TITLE_MAX + 15)
      }
  })

  it('replaces German or too-short database text outside German', () => {
    const german = 'Erfahre die Bedeutung von Cuatro de Oros für Amor und was die Karte dir sagt'
    expect(cardArticleTitle('es', 'Cuatro de Oros', 'love')).toBe(
      'Cuatro de Oros tarot: significado en el amor, también invertida'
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
