import { describe, expect, it } from 'vitest'
import { getCardTranslation, loadTarotTranslations } from '@core/data/tarotTranslations'
import { buildAppLexicon } from './lexicon'

describe('app lexicon entry', () => {
  it('builds the sections, layers and deep dive as plain text', async () => {
    await Promise.all([loadTarotTranslations('de'), loadTarotTranslations('en')])
    const entry = buildAppLexicon({
      lang: 'de',
      cardId: 16,
      card: getCardTranslation(16, 'de'),
      englishName: getCardTranslation(16, 'en').name,
      row: { slug: 'der-turm', coreMeaning: 'Kern', reflectionMeaning: '', typicalQuestions: ['Was bricht weg?', ' '], delimitation: 'Nicht X', updatedAt: '2026-12-01T00:00:00.000Z' },
      path: '/de/tarot-lexikon/der-turm/',
      longform: { meta: {}, markdown: '## Symbole\n\nText mit **fett** und [Link](/de/x/).\n\n- a\n- b' },
    })
    expect(entry.name).not.toBe('')
    expect(entry.arcana).toBe('major')
    expect(entry.suit).toBeNull()
    expect(entry.yesNo.answer).toBe('no')
    expect(entry.sections.map((s) => s.id)).toContain('upright')
    expect(entry.layers).toEqual({
      core: { title: expect.any(String), text: 'Kern' },
      questions: { title: expect.any(String), items: ['Was bricht weg?'] },
      delimitation: { title: expect.any(String), text: 'Nicht X' },
    })
    expect(entry.deepDive?.blocks).toEqual([
      { type: 'heading', level: 2, text: 'Symbole' },
      { type: 'paragraph', text: 'Text mit fett und Link.' },
      { type: 'list', ordered: false, items: ['a', 'b'] },
    ])
    expect(JSON.stringify(entry)).not.toMatch(/<[a-z]/)
  })

  it('works without a lexicon row and long-form text', async () => {
    await loadTarotTranslations('tr')
    const entry = buildAppLexicon({ lang: 'tr', cardId: 70, card: getCardTranslation(70, 'tr'), englishName: 'Seven of Pentacles', row: null, path: null, longform: null })
    expect(entry.layers).toBeNull()
    expect(entry.deepDive).toBeNull()
    expect(entry.suit).toBe('pentacles')
    expect(entry.sections.length).toBeGreaterThan(3)
  })
})
