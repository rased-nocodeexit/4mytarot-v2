import 'server-only'
import { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { BlogPost, Media, PageContent } from '@/db/schemas/content'
import { PUBLIC_BUCKETS, publicFileUrl } from '@/server/storage'
import type { Locale } from '@/routes/locales'
import type { BlogTranslation } from './blogLogic'
import type { PageContentRow } from './pageConfig'

/**
 * Admin reads of the content area (request-time only: called after requireAdminPage()).
 * Returns plain props for the client components.
 */
export const contentCollections = async () => {
  const db = await getDb()
  return {
    db,
    pageContents: db.collection<PageContent>('pageContents'),
    blogPosts: db.collection<BlogPost>('blogPosts'),
    media: db.collection<Media>('media'),
    users: db.collection<{ _id: ObjectId; email: string }>('users'),
  }
}

const iso = (d: Date | null | undefined) => (d instanceof Date ? d.toISOString() : null)

export async function loadPageContents(): Promise<PageContentRow[]> {
  const { pageContents } = await contentCollections()
  const docs = await pageContents.find({}).sort({ pageKey: 1, sectionKey: 1 }).toArray()
  return docs.map((d) => ({
    id: d._id.toHexString(),
    pageKey: d.pageKey,
    sectionKey: d.sectionKey,
    lang: d.lang,
    contentType: d.contentType,
    content: d.content,
    imageUrl: d.imageUrl,
    updatedAt: iso(d.updatedAt),
  }))
}

export interface BlogListRow {
  id: string
  slug: string
  category: string | null
  featuredImageUrl: string | null
  readTimeMinutes: number | null
  isPublished: boolean
  indexable: boolean
  reviewedAt: string | null
  createdAt: string | null
  updatedAt: string | null
  publishedAt: string | null
  langs: Locale[]
  translations: { lang: Locale; title: string; excerpt: string | null }[]
}

export async function loadBlogList(): Promise<BlogListRow[]> {
  const { blogPosts } = await contentCollections()
  // v1 useBlogArticles({ publishedOnly: false }): all articles, newest first.
  const docs = await blogPosts
    .find({}, { projection: { 'translations.content': 0 } })
    .sort({ createdAt: -1 })
    .toArray()
  return docs.map((d) => ({
    id: d._id.toHexString(),
    slug: d.slug,
    category: d.category,
    featuredImageUrl: d.featuredImageUrl,
    readTimeMinutes: d.readTimeMinutes,
    isPublished: d.isPublished,
    indexable: d.indexable,
    reviewedAt: iso(d.reviewedAt),
    createdAt: iso(d.createdAt),
    updatedAt: iso(d.updatedAt),
    publishedAt: iso(d.publishedAt),
    langs: (d.translations ?? []).map((t) => t.lang),
    translations: (d.translations ?? []).map((t) => ({ lang: t.lang, title: t.title, excerpt: t.excerpt })),
  }))
}

export interface BlogEditorData {
  id: string
  slug: string
  category: string | null
  featuredImageUrl: string | null
  readTimeMinutes: number | null
  isPublished: boolean
  indexable: boolean
  reviewedAt: string | null
  reviewedByEmail: string | null
  publishedAt: string | null
  updatedAt: string | null
  translations: BlogTranslation[]
}

export async function loadBlogPost(id: string): Promise<BlogEditorData | null> {
  if (!ObjectId.isValid(id) || !/^[a-f0-9]{24}$/.test(id)) return null
  const { blogPosts, users } = await contentCollections()
  const doc = await blogPosts.findOne({ _id: new ObjectId(id) })
  if (!doc) return null
  const reviewer = doc.reviewedBy ? await users.findOne({ _id: doc.reviewedBy }, { projection: { email: 1 } }) : null
  return {
    id: doc._id.toHexString(),
    slug: doc.slug,
    category: doc.category,
    featuredImageUrl: doc.featuredImageUrl,
    readTimeMinutes: doc.readTimeMinutes,
    isPublished: doc.isPublished,
    indexable: doc.indexable,
    reviewedAt: iso(doc.reviewedAt),
    reviewedByEmail: reviewer?.email ?? null,
    publishedAt: iso(doc.publishedAt),
    updatedAt: iso(doc.updatedAt),
    translations: (doc.translations ?? []).map((t) => ({
      lang: t.lang,
      title: t.title,
      excerpt: t.excerpt,
      content: t.content,
      metaTitle: t.metaTitle,
      metaDescription: t.metaDescription,
    })),
  }
}

export interface MediaRow {
  id: string
  fileName: string
  url: string
  contentType: string
  sizeBytes: number | null
  altText: string | null
  bucket: Media['bucket']
  createdAt: string | null
}

export function toMediaRow(d: Media): MediaRow {
  return {
    id: d._id.toHexString(),
    fileName: d.fileName,
    url: publicFileUrl(d.bucket, d.storageKey),
    contentType: d.contentType,
    sizeBytes: d.sizeBytes,
    altText: d.altText,
    bucket: d.bucket,
    createdAt: iso(d.createdAt),
  }
}

/** v1 useMediaLibrary: every library entry (public buckets), newest first. */
export async function loadMedia(): Promise<MediaRow[]> {
  const { media } = await contentCollections()
  const docs = await media
    .find({ bucket: { $in: PUBLIC_BUCKETS } })
    .sort({ createdAt: -1 })
    .toArray()
  return docs.map(toMediaRow)
}
