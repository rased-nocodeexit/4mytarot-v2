/**
 * Pure blog helpers (v1 AdminBlog / AdminBlogEditor / useBlogArticles), unit-tested in
 * blogLogic.test.ts.
 */
import { LOCALES, type Locale } from '@/routes/locales'

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * v1 create dialog: `toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')`.
 * v2 additionally folds umlauts/accents and collapses / trims hyphens so the result
 * always matches the blogPosts slug pattern.
 */
export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** v1 editor slug field while typing: lowercase, spaces → hyphens. */
export function slugWhileTyping(input: string): string {
  return input.toLowerCase().replace(/\s+/g, '-')
}

export interface BlogTranslation {
  lang: Locale
  title: string
  excerpt: string | null
  content: string | null
  metaTitle: string | null
  metaDescription: string | null
}

/** Editor form state per language (v1 TranslationData: empty strings instead of null). */
export interface TranslationForm {
  title: string
  excerpt: string
  content: string
  metaTitle: string
  metaDescription: string
}

export const EMPTY_TRANSLATION: TranslationForm = { title: '', excerpt: '', content: '', metaTitle: '', metaDescription: '' }

export function translationForms(translations: BlogTranslation[]): Record<Locale, TranslationForm> {
  const out = {} as Record<Locale, TranslationForm>
  for (const lang of LOCALES) {
    const t = translations.find((x) => x.lang === lang)
    out[lang] = {
      title: t?.title ?? '',
      excerpt: t?.excerpt ?? '',
      content: t?.content ?? '',
      metaTitle: t?.metaTitle ?? '',
      metaDescription: t?.metaDescription ?? '',
    }
  }
  return out
}

const orNull = (v: string) => (v.trim() ? v.trim() : null)

/**
 * v1 save: a language is upserted only when it has a title; languages without a title
 * keep whatever is stored (v1 never deleted translations). `sanitize` cleans the HTML.
 */
export function mergeTranslations(
  stored: BlogTranslation[],
  forms: Partial<Record<Locale, TranslationForm>>,
  sanitize: (html: string) => string,
): BlogTranslation[] {
  const byLang = new Map(stored.map((t) => [t.lang, t]))
  for (const lang of LOCALES) {
    const form = forms[lang]
    if (!form?.title.trim()) continue
    const content = sanitize(form.content)
    byLang.set(lang, {
      lang,
      title: form.title.trim(),
      excerpt: orNull(form.excerpt),
      content: content && content !== '<p></p>' ? content : null,
      metaTitle: orNull(form.metaTitle),
      metaDescription: orNull(form.metaDescription),
    })
  }
  return LOCALES.flatMap((lang) => (byLang.has(lang) ? [byLang.get(lang)!] : []))
}

/** The translation shown in the list: admin language, then German, then the first one. */
export function pickTranslation<T extends { lang: Locale }>(translations: T[], locale: Locale): T | undefined {
  return translations.find((t) => t.lang === locale) ?? translations.find((t) => t.lang === 'de') ?? translations[0]
}
