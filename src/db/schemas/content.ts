/**
 * Public content. Every indexable document carries the index policy fields:
 * `indexable` (sitemap, robots meta and hreflang read only this) and `reviewedAt`
 * (set by a person in the admin). `updatedAt` is the honest lastmod/dateModified and
 * changes only when the text changes.
 */
import { z } from 'zod'
import { cardId, legacyId, locale, objectId, timestamps } from './common'

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

const indexPolicy = {
  isPublished: z.boolean(),
  indexable: z.boolean(),
  reviewedAt: z.date().nullable(),
  reviewedBy: objectId.nullable(),
}

export const lexiconEntrySchema = z.object({
  _id: objectId,
  legacyId,
  cardId,
  lang: locale,
  slug,
  cardName: z.string(),
  coreMeaning: z.string(),
  delimitation: z.string(),
  reflectionMeaning: z.string(),
  typicalQuestions: z.array(z.string()),
  keywords: z.array(z.string()),
  metaDescription: z.string().max(170).nullable(),
  ...indexPolicy,
  ...timestamps,
})

export const CARD_ARTICLE_CONTEXTS = ['love', 'career', 'spirituality', 'decision'] as const

export const cardArticleSchema = z.object({
  _id: objectId,
  legacyId,
  cardId,
  lang: locale,
  context: z.enum(CARD_ARTICLE_CONTEXTS),
  slug,
  cardName: z.string(),
  title: z.string(),
  content: z.string(),
  keywords: z.array(z.string()),
  metaDescription: z.string().max(170).nullable(),
  lifeSituations: z.array(z.string()),
  notMeanings: z.array(z.string()),
  reflectionQuestions: z.array(z.string()),
  cardCombinations: z.array(z.record(z.string(), z.unknown())),
  ...indexPolicy,
  ...timestamps,
})

export const guideSchema = z.object({
  _id: objectId,
  legacyId,
  /** Guide slugs are German in every language (v1 behaviour, kept for URL stability). */
  slug,
  categoryKey: z.string(),
  titleKey: z.string(),
  excerptKey: z.string(),
  contentKeys: z.array(z.string()),
  readTimeMinutes: z.number().int().positive(),
  relatedCardIds: z.array(cardId),
  relatedSlugs: z.array(z.string()),
  linkedTopics: z.array(z.string()),
  showMoonLink: z.boolean(),
  sortOrder: z.number().int(),
  ...indexPolicy,
  ...timestamps,
})

export const blogPostSchema = z.object({
  _id: objectId,
  legacyId,
  slug,
  category: z.string().nullable(),
  featuredImageUrl: z.string().nullable(),
  readTimeMinutes: z.number().int().positive().nullable(),
  publishedAt: z.date().nullable(),
  translations: z.array(
    z.object({
      lang: locale,
      title: z.string(),
      excerpt: z.string().nullable(),
      content: z.string().nullable(),
      metaTitle: z.string().nullable(),
      metaDescription: z.string().nullable(),
    }),
  ),
  createdBy: objectId.nullable(),
  updatedBy: objectId.nullable(),
  ...indexPolicy,
  ...timestamps,
})

export const pageContentSchema = z.object({
  _id: objectId,
  legacyId,
  pageKey: z.string(),
  sectionKey: z.string(),
  lang: locale,
  contentType: z.string(),
  content: z.string().nullable(),
  imageUrl: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  isPublished: z.boolean(),
  updatedBy: objectId.nullable(),
  ...timestamps,
})

export const mediaSchema = z.object({
  _id: objectId,
  legacyId,
  fileName: z.string(),
  /** Key in object storage (R2 / MinIO). */
  storageKey: z.string(),
  bucket: z.enum(['media', 'email-assets', 'commission-notes']),
  contentType: z.string(),
  sizeBytes: z.number().int().nonnegative().nullable(),
  altText: z.string().nullable(),
  uploadedBy: objectId.nullable(),
  createdAt: z.date(),
})

export const socialLinkSchema = z.object({
  _id: objectId,
  legacyId,
  platform: z.string(),
  url: z.url(),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  ...timestamps,
})

export const languageSettingSchema = z.object({
  _id: locale,
  isEnabled: z.boolean(),
  updatedBy: objectId.nullable(),
  updatedAt: z.date(),
})

export const adTagSchema = z.object({
  _id: objectId,
  legacyId,
  provider: z.string(),
  tagName: z.string(),
  /** Raw HTML injected into <head>/<body>: admin-only, consent-gated, covered by the CSP review. */
  tagContent: z.string(),
  placement: z.enum(['head', 'body_start', 'body_end']),
  sortOrder: z.number().int(),
  isActive: z.boolean(),
  ...timestamps,
})

/** Permanent redirects that cannot be computed by the route registry (e.g. repaired lexicon slugs). */
export const redirectSchema = z.object({
  _id: z.string().startsWith('/'),
  to: z.string().startsWith('/'),
  reason: z.string(),
  createdAt: z.date(),
})

export type LexiconEntry = z.infer<typeof lexiconEntrySchema>
export type CardArticle = z.infer<typeof cardArticleSchema>
export type Guide = z.infer<typeof guideSchema>
export type BlogPost = z.infer<typeof blogPostSchema>
export type PageContent = z.infer<typeof pageContentSchema>
export type Media = z.infer<typeof mediaSchema>
export type SocialLink = z.infer<typeof socialLinkSchema>
export type LanguageSetting = z.infer<typeof languageSettingSchema>
export type AdTag = z.infer<typeof adTagSchema>
export type Redirect = z.infer<typeof redirectSchema>
