/**
 * Input validation of the lexicon / card-article editors (pure, unit-tested). Error
 * messages are codes, translated on the client as adminv2.seo.fieldError.<code>.
 */
import { z } from 'zod'
import { LOCALES } from '@/routes/locales'
import { SLUG_MAX, SLUG_RE } from './slug'
import { META_MAX } from './text'

const zId = z.string().regex(/^[a-f0-9]{24}$/, 'invalid_id')
export const zLocale = z.enum(LOCALES)
export const zContext = z.enum(['love', 'career', 'spirituality', 'decision'])
export const zCardId = z.number().int().min(0).max(77)

const text = (max: number, required = true) => {
  const base = z.string().trim().max(max, 'too_long')
  return required ? base.min(1, 'required') : base
}
const list = (maxItems: number, maxLen: number) =>
  z
    .array(z.string().trim().max(maxLen, 'too_long'))
    .max(maxItems, 'too_many')
    .transform((items) => items.filter(Boolean))

export const zSlug = z.string().trim().min(1, 'slug_required').max(SLUG_MAX, 'slug_too_long').regex(SLUG_RE, 'slug_invalid')

/** '' → null; otherwise at most META_MAX characters. */
export const zMeta = z
  .string()
  .trim()
  .max(META_MAX, 'meta_too_long')
  .nullable()
  .transform((v) => (v ? v.replace(/\s+/g, ' ') : null))

export const lexiconSaveSchema = z.object({
  id: zId,
  cardName: text(120),
  slug: zSlug,
  coreMeaning: text(5000),
  reflectionMeaning: text(10000),
  delimitation: text(5000),
  typicalQuestions: list(20, 500),
  keywords: list(30, 120),
  metaDescription: zMeta,
})
export type LexiconSaveInput = z.input<typeof lexiconSaveSchema>

export const zCombination = z
  .object({
    cardId: zCardId,
    cardName: z.string().trim().max(120, 'too_long'),
    description: z.string().trim().min(1, 'required').max(2000, 'too_long'),
  })
  .catchall(z.unknown())

export const articleSaveSchema = z.object({
  id: zId,
  cardName: text(120),
  slug: zSlug,
  title: text(200),
  content: text(100_000),
  keywords: list(30, 120),
  metaDescription: zMeta,
  lifeSituations: list(20, 1000),
  notMeanings: list(20, 1000),
  reflectionQuestions: list(20, 1000),
  cardCombinations: z.array(zCombination).max(20, 'too_many'),
})
export type ArticleSaveInput = z.input<typeof articleSaveSchema>
