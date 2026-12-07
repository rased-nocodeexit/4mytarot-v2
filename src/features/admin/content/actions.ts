'use server'

import { ObjectId } from 'mongodb'
import { z } from 'zod'
import type { BlogPost } from '@/db/schemas/content'
import { sanitizeCmsHtml } from '@/features/legal/sanitize'
import { LOCALES } from '@/routes/locales'
import { revalidateContent } from '@/server/revalidate'
import { deleteFile } from '@/server/storage'
import { AdminError, adminAction, zObjectId } from '../server/action'
import { snapshotBeforeSave, tagsForDoc } from '../server/revisions'
import { SLUG_PATTERN, mergeTranslations, normalizeSlug } from './blogLogic'
import { PAGE_KEYS, isAllowedImageUrl, sectionsFor, type SectionType } from './pageConfig'
import { contentCollections, loadMedia } from './server'

const Lang = z.enum(LOCALES)

// ---- Pages (v1 useUpsertPageContent) -------------------------------------------

export const savePageContents = adminAction(
  'pageContents.save',
  z.object({
    pageKey: z.enum(PAGE_KEYS as [string, ...string[]]),
    entries: z
      .array(
        z.object({
          sectionKey: z.string().regex(/^[a-z0-9_]{1,60}$/),
          lang: Lang,
          value: z.string().min(1).max(200_000),
        }),
      )
      .max(200),
  }),
  async ({ pageKey, entries }, ctx) => {
    const { pageContents } = await contentCollections()
    const stored = await pageContents.find({ pageKey }).toArray()
    const sections = sectionsFor(
      pageKey,
      stored.map((d) => ({ ...d, id: '', updatedAt: null })),
    )
    const typeOf = new Map<string, SectionType>(sections.map((s) => [s.key, s.type]))
    const now = new Date()
    const tags = new Set<string>()
    let written = 0

    for (const entry of entries) {
      const type = typeOf.get(entry.sectionKey)
      if (!type) throw new AdminError('invalid_input', { [entry.sectionKey]: ['unknown_section'] })
      let content: string | null = null
      let imageUrl: string | null = null
      if (type === 'image') {
        imageUrl = entry.value.trim()
        if (!isAllowedImageUrl(imageUrl)) throw new AdminError('invalid_input', { [entry.sectionKey]: ['invalid_url'] })
      } else if (type === 'richtext') {
        content = sanitizeCmsHtml(entry.value)
      } else {
        content = entry.value.trim().slice(0, 5000)
      }
      if (!(content ?? imageUrl)) continue

      const existing = stored.find((d) => d.sectionKey === entry.sectionKey && d.lang === entry.lang)
      if (existing) {
        if (existing.content === content && existing.imageUrl === imageUrl && existing.isPublished) continue
        const previous = await snapshotBeforeSave('pageContent', existing._id, ctx)
        await pageContents.updateOne(
          { _id: existing._id },
          { $set: { contentType: type, content, imageUrl, isPublished: true, updatedBy: ctx.user._id, updatedAt: now } },
        )
        for (const tag of tagsForDoc('pageContent', previous, { pageKey })) tags.add(tag)
      } else {
        await pageContents.insertOne({
          _id: new ObjectId(),
          pageKey,
          sectionKey: entry.sectionKey,
          lang: entry.lang,
          contentType: type,
          content,
          imageUrl,
          metadata: {},
          isPublished: true,
          updatedBy: ctx.user._id,
          createdAt: now,
          updatedAt: now,
        })
        for (const tag of tagsForDoc('pageContent', { pageKey })) tags.add(tag)
      }
      written++
    }

    ctx.audit(`page:${pageKey}`, { entries: entries.map((e) => `${e.sectionKey}:${e.lang}`), written })
    if (tags.size) revalidateContent(...tags)
    return { written }
  },
)

// ---- Blog (v1 useBlogArticles mutations) ---------------------------------------

const blogCol = async () => (await contentCollections()).blogPosts

export const createBlogPost = adminAction(
  'blog.create',
  z.object({ slug: z.string().max(120) }),
  async ({ slug: raw }, ctx) => {
    const slug = normalizeSlug(raw)
    if (!slug) throw new AdminError('invalid_input', { slug: ['slug_required'] })
    const blogPosts = await blogCol()
    const now = new Date()
    const _id = new ObjectId()
    const doc: BlogPost = {
      _id,
      slug,
      category: null,
      featuredImageUrl: null,
      readTimeMinutes: 5,
      publishedAt: null,
      translations: [],
      createdBy: ctx.user._id,
      updatedBy: ctx.user._id,
      isPublished: false,
      indexable: true,
      reviewedAt: null,
      reviewedBy: null,
      createdAt: now,
      updatedAt: now,
    }
    await blogPosts.insertOne(doc)
    ctx.audit(`blog:${_id.toHexString()}`, { slug })
    revalidateContent(...tagsForDoc('blog', doc))
    return { id: _id.toHexString() }
  },
)

const TranslationInput = z.object({
  title: z.string().max(300),
  excerpt: z.string().max(2000),
  content: z.string().max(300_000),
  metaTitle: z.string().max(300),
  metaDescription: z.string().max(500),
})

export const saveBlogPost = adminAction(
  'blog.save',
  z.object({
    id: zObjectId,
    slug: z.string().max(120),
    category: z.string().max(80),
    readTimeMinutes: z.number().int().min(1).max(600),
    featuredImageUrl: z.string().max(2000).nullable(),
    translations: z.partialRecord(Lang, TranslationInput),
  }),
  async (input, ctx) => {
    const _id = new ObjectId(input.id)
    ctx.audit(`blog:${input.id}`, { slug: input.slug, langs: Object.keys(input.translations) })
    const slug = input.slug.trim()
    if (!SLUG_PATTERN.test(slug)) throw new AdminError('invalid_input', { slug: ['invalid_slug'] })
    const image = input.featuredImageUrl?.trim() || null
    if (image && !isAllowedImageUrl(image)) throw new AdminError('invalid_input', { featuredImageUrl: ['invalid_url'] })

    const blogPosts = await blogCol()
    const current = await blogPosts.findOne({ _id })
    if (!current) throw new AdminError('not_found')
    if (slug !== current.slug && (await blogPosts.countDocuments({ slug, _id: { $ne: _id } }, { limit: 1 }))) {
      throw new AdminError('duplicate', { slug: ['duplicate'] })
    }

    const translations = mergeTranslations(current.translations ?? [], input.translations, sanitizeCmsHtml)
    const previous = await snapshotBeforeSave('blog', _id, ctx)
    const next = {
      slug,
      category: input.category.trim() || null,
      readTimeMinutes: input.readTimeMinutes,
      featuredImageUrl: image,
      translations,
      updatedBy: ctx.user._id,
      updatedAt: new Date(),
    }
    await blogPosts.updateOne({ _id }, { $set: next })
    revalidateContent(...tagsForDoc('blog', previous, next))
    return { slug }
  },
)

export const deleteBlogPost = adminAction('blog.delete', z.object({ id: zObjectId }), async ({ id }, ctx) => {
  const _id = new ObjectId(id)
  ctx.audit(`blog:${id}`)
  const previous = await snapshotBeforeSave('blog', _id, ctx, 'delete')
  if (!previous) throw new AdminError('not_found')
  await (await blogCol()).deleteOne({ _id })
  revalidateContent(...tagsForDoc('blog', previous))
  return null
})

// ---- Media (v1 useMediaLibrary mutations; uploads: /api/admin/media) -----------

/** Library for the image picker (read-only). */
export const listMediaLibrary = adminAction('media.list', z.object({}), async () => loadMedia(), { audit: false })

export const updateMediaAlt = adminAction(
  'media.updateAlt',
  z.object({ id: zObjectId, altText: z.string().max(500) }),
  async ({ id, altText }, ctx) => {
    ctx.audit(`media:${id}`)
    const { media } = await contentCollections()
    const res = await media.updateOne({ _id: new ObjectId(id) }, { $set: { altText: altText.trim() || null } })
    if (res.matchedCount === 0) throw new AdminError('not_found')
    return null
  },
)

export const deleteMedia = adminAction('media.delete', z.object({ id: zObjectId }), async ({ id }, ctx) => {
  const { media } = await contentCollections()
  const doc = await media.findOne({ _id: new ObjectId(id) })
  if (!doc) throw new AdminError('not_found')
  ctx.audit(`media:${id}`, { fileName: doc.fileName, bucket: doc.bucket, storageKey: doc.storageKey })
  if (doc.bucket === 'commission-notes') throw new AdminError('forbidden')
  // v1 order: storage first, then the library row.
  await deleteFile(doc.bucket, doc.storageKey)
  await media.deleteOne({ _id: doc._id })
  return null
})
