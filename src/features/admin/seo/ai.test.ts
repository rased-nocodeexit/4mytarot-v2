import { describe, expect, it } from 'vitest'
import {
  buildArticlePrompt,
  buildModulesPrompt,
  parseArticleResponse,
  parseModulesResponse,
  toCombinations,
} from './article-ai'
import { AiParseError, buildLexiconPrompt, parseLexiconResponse } from './lexicon-ai'

const words = (n: number) => Array.from({ length: n }, (_, i) => `wort${i}`).join(' ')

describe('lexicon generator', () => {
  it('builds the v1 prompt with the language lock', () => {
    const { system, user } = buildLexiconPrompt('The Fool', 'en')
    expect(system).toContain('Write in English.')
    expect(system).toContain('OUTPUT LANGUAGE: English')
    expect(system).toContain('Kernbedeutung')
    expect(user).toContain('"The Fool"')
    expect(user).toContain('"typical_questions"')
  })

  it('parses fenced JSON and wraps a single question', () => {
    const raw =
      '```json\n{"core_meaning":"Kern","reflection_meaning":"Reflexion","typical_questions":"Frage?","delimitation":"Nicht","meta_description":"Meta","keywords":["a"," b "]}\n```'
    expect(parseLexiconResponse(raw)).toEqual({
      coreMeaning: 'Kern',
      reflectionMeaning: 'Reflexion',
      typicalQuestions: ['Frage?'],
      delimitation: 'Nicht',
      metaDescription: 'Meta',
      keywords: ['a', 'b'],
    })
  })

  it('rejects missing fields and invalid JSON', () => {
    expect(() => parseLexiconResponse('{"core_meaning":"x"}')).toThrow(AiParseError)
    expect(() => parseLexiconResponse('not json')).toThrow(/parse/)
    expect(() => parseLexiconResponse('')).toThrow(AiParseError)
  })

  it('clamps an over-long meta description', () => {
    const raw = JSON.stringify({
      core_meaning: 'a',
      reflection_meaning: 'b',
      typical_questions: ['q'],
      delimitation: 'd',
      meta_description: 'lang '.repeat(60),
    })
    expect(parseLexiconResponse(raw).metaDescription!.length).toBeLessThanOrEqual(170)
  })
})

describe('article generator', () => {
  const card = {
    name: 'Der Narr',
    keywords: ['Neuanfang', 'Freiheit'],
    meaning: 'Allgemein $& Bedeutung',
    meaningReversed: 'Umgekehrt',
    loveInterpretation: 'Liebe-Deutung',
  }

  it('fills the prompt template (context meaning, literal $ sequences)', () => {
    const { user, system } = buildArticlePrompt(card, 'love', 'de')
    expect(user).toContain('"Der Narr" im Kontext von Liebe')
    expect(user).toContain('Liebe-Interpretation: Liebe-Deutung')
    expect(user).toContain('Allgemein $& Bedeutung')
    expect(system).toContain('Pflichtabschnitte für Liebe')
    expect(system).toContain('auf Deutsch')
    // decision uses the general meaning; missing context meaning falls back to it too
    expect(buildArticlePrompt(card, 'career', 'en').user).toContain('Career interpretation: Allgemein $& Bedeutung')
  })

  it('parses a complete JSON answer', () => {
    const raw = JSON.stringify({
      title: 'Titel',
      metaDescription: 'Beschreibung',
      content: `# Titel\n\n${words(700)}`,
      keywords: ['k1'],
      reflectionQuestions: ['r1', 'r2', 'r3'],
      notMeanings: ['n1', 'n2', 'n3'],
      lifeSituations: ['l1'],
      cardCombinations: [{ cardId: 6, cardName: 'Die Liebenden', description: 'D' }, { cardId: 99, description: 'x' }],
    })
    const out = parseArticleResponse(raw, 'de', { title: 'Fallback', keywords: ['fb'] })
    expect(out.title).toBe('Titel')
    expect(out.metaDescription).toBe('Beschreibung')
    expect(out.keywords).toEqual(['k1'])
    expect(out.cardCombinations).toEqual([{ cardId: 6, cardName: 'Die Liebenden', description: 'D' }])
  })

  it('unpacks JSON nested in content and uses fallbacks', () => {
    const inner = JSON.stringify({ title: 'Innen', content: `## A\n\n${words(700)}` })
    const out = parseArticleResponse(JSON.stringify({ content: inner }), 'de', { title: 'Fallback', keywords: ['fb'] })
    expect(out.title).toBe('Innen')
    expect(out.keywords).toEqual(['fb'])
    expect(out.content.startsWith('## A')).toBe(true)
  })

  it('refuses cut-off and too short articles', () => {
    const cut = `{"title":"T","content":"## A ${words(800)}`
    expect(() => parseArticleResponse(cut, 'de', { title: 'F', keywords: [] })).toThrow(/complete article/)
    const short = JSON.stringify({ title: 'T', content: words(500) })
    expect(() => parseArticleResponse(short, 'de', { title: 'F', keywords: [] })).toThrow(/too short/)
    // Turkish needs only 450 words
    expect(parseArticleResponse(short, 'tr', { title: 'F', keywords: [] }).title).toBe('T')
  })
})

describe('SEO modules', () => {
  it('uses the long context label', () => {
    expect(buildModulesPrompt('Der Narr', 'love', 'de').user).toContain('im Kontext "Liebe & Beziehungen"')
    expect(buildModulesPrompt('Deli', 'decision', 'tr').system).toContain('Türkçe')
  })

  const valid = {
    reflection_questions: ['a', 'b', 'c'],
    not_meanings: ['x', 'y', 'z'],
    life_situations: ['1', '2', '3'],
    card_combinations: [
      { cardId: 0, cardName: 'A', description: 'd' },
      { cardId: 1, cardName: 'B', description: 'd' },
      { cardId: '2', cardName: 'C', description: 'd' },
    ],
  }

  it('parses JSON with commentary, fences, trailing commas and raw newlines', () => {
    const text = `Hier ist das JSON:\n\`\`\`json\n{"reflection_questions": ["a\nb", "c", "d",], "not_meanings": ["x","y","z"], "life_situations": ["1","2","3"], "card_combinations": [{"cardId":0,"cardName":"A","description":"d"},{"cardId":1,"cardName":"B","description":"d"},{"cardId":2,"cardName":"C","description":"d"}]}\n\`\`\``
    const out = parseModulesResponse(text)
    expect(out.reflectionQuestions[0]).toBe('a\nb')
    expect(out.cardCombinations).toHaveLength(3)
  })

  it('applies the v1 validation', () => {
    expect(parseModulesResponse(JSON.stringify(valid)).cardCombinations[2].cardId).toBe(2)
    expect(() => parseModulesResponse(JSON.stringify({ ...valid, not_meanings: ['x', 'y'] }))).toThrow(/not_meanings/)
    expect(() => parseModulesResponse(JSON.stringify({ ...valid, reflection_questions: ['a'] }))).toThrow(/reflection/)
    expect(() => parseModulesResponse(JSON.stringify({ ...valid, card_combinations: [] }))).toThrow(/card_combinations/)
    expect(() => parseModulesResponse('{"reflection_questions": [')).toThrow(AiParseError)
  })

  it('toCombinations normalises ids and drops invalid entries', () => {
    expect(toCombinations([{ card_id: '5', card_name: 'X', description: ' d ' }, { cardId: 5 }, null, 'x'])).toEqual([
      { cardId: 5, cardName: 'X', description: 'd' },
    ])
  })
})
