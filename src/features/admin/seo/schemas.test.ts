import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { articleSaveSchema, lexiconSaveSchema } from './schemas'

const id = 'a'.repeat(24)
const lexicon = {
  id,
  cardName: ' Der Narr ',
  slug: 'der-narr-tarot-lexikon',
  coreMeaning: 'Kern',
  reflectionMeaning: 'Reflexion',
  delimitation: 'Abgrenzung',
  typicalQuestions: ['Frage?', ' ', ''],
  keywords: ['a'],
  metaDescription: '  ',
}

const errorsOf = (schema: z.ZodType, value: unknown) => {
  const r = schema.safeParse(value)
  return r.success ? {} : z.flattenError(r.error).fieldErrors
}

describe('lexiconSaveSchema', () => {
  it('trims, drops empty list items and maps an empty meta to null', () => {
    const out = lexiconSaveSchema.parse(lexicon)
    expect(out.cardName).toBe('Der Narr')
    expect(out.typicalQuestions).toEqual(['Frage?'])
    expect(out.metaDescription).toBeNull()
  })
  it('reports slug and meta errors as codes', () => {
    expect(errorsOf(lexiconSaveSchema, { ...lexicon, slug: 'Der Narr' })).toEqual({ slug: ['slug_invalid'] })
    expect(errorsOf(lexiconSaveSchema, { ...lexicon, metaDescription: 'x'.repeat(171) })).toEqual({ metaDescription: ['meta_too_long'] })
    expect(errorsOf(lexiconSaveSchema, { ...lexicon, coreMeaning: ' ' })).toEqual({ coreMeaning: ['required'] })
  })
})

describe('articleSaveSchema', () => {
  const article = {
    id,
    cardName: 'Der Narr',
    slug: 'der-narr-tarot-liebe',
    title: 'Titel',
    content: '## Text',
    keywords: [],
    metaDescription: 'Meta',
    lifeSituations: ['a'],
    notMeanings: [],
    reflectionQuestions: [],
    cardCombinations: [{ cardId: 6, cardName: 'Die Liebenden', description: 'D', extra: 1 }],
  }
  it('keeps extra keys of card combinations', () => {
    expect(articleSaveSchema.parse(article).cardCombinations[0]).toEqual({ cardId: 6, cardName: 'Die Liebenden', description: 'D', extra: 1 })
  })
  it('rejects invalid card ids', () => {
    expect(articleSaveSchema.safeParse({ ...article, cardCombinations: [{ cardId: 78, cardName: '', description: 'd' }] }).success).toBe(false)
  })
})
