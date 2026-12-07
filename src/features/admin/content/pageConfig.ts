/**
 * CMS page sections of the v1 AdminPages (PAGE_CONFIGS, verbatim) plus the pure helpers
 * that turn `pageContents` documents into editor state and back. No server-only imports:
 * unit-tested in pageConfig.test.ts.
 */
import { LOCALES, type Locale } from '@/routes/locales'

export type SectionType = 'text' | 'richtext' | 'image'

export interface PageSection {
  key: string
  /** v1 translation key, or null for sections that exist in the data but not in v1's config. */
  labelKey: string | null
  type: SectionType
}

export interface PageConfig {
  key: string
  labelKey: string
  descriptionKey: string
  sections: PageSection[]
}

export const PAGE_CONFIGS: PageConfig[] = [
  {
    key: 'home',
    labelKey: 'admin.pages.pageHome',
    descriptionKey: 'admin.pages.pageHomeDescription',
    sections: [
      { key: 'hero_title', labelKey: 'admin.pages.sectionHeroTitle', type: 'text' },
      { key: 'hero_subtitle', labelKey: 'admin.pages.sectionHeroSubtitle', type: 'text' },
      { key: 'hero_image', labelKey: 'admin.pages.sectionHeroImage', type: 'image' },
      { key: 'cta_title', labelKey: 'admin.pages.sectionCtaTitle', type: 'text' },
      { key: 'cta_subtitle', labelKey: 'admin.pages.sectionCtaSubtitle', type: 'text' },
    ],
  },
  {
    key: 'prices',
    labelKey: 'admin.pages.pagePrices',
    descriptionKey: 'admin.pages.pagePricesDescription',
    sections: [
      { key: 'title', labelKey: 'admin.pages.sectionPageTitle', type: 'text' },
      { key: 'subtitle', labelKey: 'admin.pages.sectionSubtitle', type: 'text' },
      { key: 'faq_intro', labelKey: 'admin.pages.sectionFaqIntro', type: 'text' },
    ],
  },
  {
    key: 'about',
    labelKey: 'admin.pages.pageAbout',
    descriptionKey: 'admin.pages.pageAboutDescription',
    sections: [
      { key: 'title', labelKey: 'admin.pages.sectionPageTitle', type: 'text' },
      { key: 'content', labelKey: 'admin.pages.sectionContent', type: 'richtext' },
    ],
  },
  {
    key: 'contact',
    labelKey: 'admin.pages.pageContact',
    descriptionKey: 'admin.pages.pageContactDescription',
    sections: [
      { key: 'title', labelKey: 'admin.pages.sectionPageTitle', type: 'text' },
      { key: 'subtitle', labelKey: 'admin.pages.sectionSubtitle', type: 'text' },
      { key: 'notice', labelKey: 'admin.pages.sectionNotice', type: 'text' },
    ],
  },
  {
    key: 'imprint',
    labelKey: 'admin.pages.pageImprint',
    descriptionKey: 'admin.pages.pageImprintDescription',
    sections: [{ key: 'content', labelKey: 'admin.pages.sectionContent', type: 'richtext' }],
  },
  {
    key: 'privacy',
    labelKey: 'admin.pages.pagePrivacy',
    descriptionKey: 'admin.pages.pagePrivacyDescription',
    sections: [{ key: 'content', labelKey: 'admin.pages.sectionContent', type: 'richtext' }],
  },
  {
    key: 'terms',
    labelKey: 'admin.pages.pageTerms',
    descriptionKey: 'admin.pages.pageTermsDescription',
    sections: [{ key: 'content', labelKey: 'admin.pages.sectionContent', type: 'richtext' }],
  },
  {
    key: 'disclaimer',
    labelKey: 'admin.pages.pageDisclaimer',
    descriptionKey: 'admin.pages.pageDisclaimerDescription',
    sections: [{ key: 'content', labelKey: 'admin.pages.sectionContent', type: 'richtext' }],
  },
]

export const PAGE_KEYS = PAGE_CONFIGS.map((p) => p.key)

/** One stored section as the editor receives it. */
export interface PageContentRow {
  id: string
  pageKey: string
  sectionKey: string
  lang: Locale
  contentType: string
  content: string | null
  imageUrl: string | null
  updatedAt: string | null
}

/** pageKey → sectionKey → lang → value (image sections hold the URL). */
export type ContentData = Record<string, Record<string, Partial<Record<Locale, string>>>>

const asType = (t: string): SectionType => (t === 'richtext' || t === 'image' ? t : 'text')

/**
 * The sections the editor shows for a page: v1's config first, then sections that only
 * exist in the data (seeded keys such as home/hero_highlight, home/hero_cta), so every
 * stored text stays editable.
 */
export function sectionsFor(pageKey: string, rows: PageContentRow[]): PageSection[] {
  const config = PAGE_CONFIGS.find((p) => p.key === pageKey)
  const sections = [...(config?.sections ?? [])]
  const known = new Set(sections.map((s) => s.key))
  const extra = new Map<string, SectionType>()
  for (const row of rows) {
    if (row.pageKey !== pageKey || known.has(row.sectionKey) || extra.has(row.sectionKey)) continue
    extra.set(row.sectionKey, asType(row.contentType))
  }
  for (const [key, type] of [...extra].sort(([a], [b]) => a.localeCompare(b))) sections.push({ key, labelKey: null, type })
  return sections
}

/** v1 "organize" step: image sections show image_url, the others content. */
export function organizeContents(rows: PageContentRow[]): ContentData {
  const out: ContentData = {}
  for (const row of rows) {
    const page = (out[row.pageKey] ??= {})
    const section = (page[row.sectionKey] ??= {})
    section[row.lang] = row.contentType === 'image' ? row.imageUrl || '' : row.content || ''
  }
  return out
}

export interface PageContentEntry {
  sectionKey: string
  lang: Locale
  value: string
}

/**
 * What a save sends: like v1, empty values are skipped (never cleared); unlike v1 only
 * values that differ from the stored ones are sent, so untouched sections keep their
 * honest updatedAt and get no empty revision.
 */
export function changedEntries(pageKey: string, sections: PageSection[], current: ContentData, initial: ContentData): PageContentEntry[] {
  const out: PageContentEntry[] = []
  for (const section of sections) {
    for (const lang of LOCALES) {
      const value = current[pageKey]?.[section.key]?.[lang] ?? ''
      if (!value) continue
      if (value === (initial[pageKey]?.[section.key]?.[lang] ?? '')) continue
      out.push({ sectionKey: section.key, lang, value })
    }
  }
  return out
}

/** Image section values: http(s) URLs or site-relative paths (/api/files/…, /images/…). */
export function isAllowedImageUrl(value: string): boolean {
  if (value.startsWith('/') && !value.startsWith('//')) return !/[\s<>"']/.test(value)
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}
