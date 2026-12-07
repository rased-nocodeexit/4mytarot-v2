/**
 * Slugs of lexicon entries and card articles (pure, unit-tested).
 *
 * lexiconSlug  = v1 supabase/functions/common/slug.ts (single source of truth since the
 *                Turkish/İ fix; generate-lexicon-entry and update-lexicon-slugs both used it).
 * articleSlug  = v1 generate-seo-article createSlug + generateSlug ("<card>-tarot-<context>").
 *
 * Existing slugs are never regenerated: they are live URLs (some Turkish ones still carry
 * the old mangled form). These functions only name NEW documents.
 */
import type { Locale } from '@/routes/locales'

export type ArticleContext = 'love' | 'career' | 'spirituality' | 'decision'

/** Same rule as the `slug` field of the content schemas. */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const SLUG_MAX = 150

export function lexiconSlug(cardName: string): string {
  const base = cardName
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/é|è|ê|ë/g, 'e')
    .replace(/à|â/g, 'a')
    .replace(/ù|û/g, 'u')
    .replace(/ô/g, 'o')
    .replace(/î|ï/g, 'i')
    .replace(/ñ/g, 'n')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['‘’ʼ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${base}-tarot-lexikon`
}

/** v1 generate-seo-article contextLabels (slug part of new articles). */
export const ARTICLE_CONTEXT_LABELS: Record<ArticleContext, Record<Locale, string>> = {
  love: { de: 'Liebe', en: 'Love', es: 'Amor', it: 'Amore', fr: 'Amour', tr: 'Aşk' },
  career: { de: 'Beruf', en: 'Career', es: 'Carrera', it: 'Carriera', fr: 'Carrière', tr: 'Kariyer' },
  spirituality: { de: 'Spiritualität', en: 'Spirituality', es: 'Espiritualidad', it: 'Spiritualità', fr: 'Spiritualité', tr: 'Maneviyat' },
  decision: { de: 'Entscheidung', en: 'Decision', es: 'Decisión', it: 'Decisione', fr: 'Décision', tr: 'Karar' },
}

function articleSlugPart(name: string): string {
  return name
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[éèêë]/g, 'e')
    .replace(/[àâá]/g, 'a')
    .replace(/[ôòó]/g, 'o')
    .replace(/[ùûú]/g, 'u')
    .replace(/[îï]/g, 'i')
    .replace(/ç/g, 'c')
    .replace(/ñ/g, 'n')
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/̇/g, '')
    .replace(/['‘’ʼ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function articleSlug(cardName: string, context: ArticleContext, lang: Locale): string {
  const label = ARTICLE_CONTEXT_LABELS[context]?.[lang] ?? context
  return `${articleSlugPart(cardName)}-tarot-${articleSlugPart(label)}`
}

/** Error code for an invalid slug (translated as adminv2.seo.fieldError.<code>), or null. */
export function slugError(slug: string): 'slug_required' | 'slug_invalid' | 'slug_too_long' | null {
  if (!slug) return 'slug_required'
  if (slug.length > SLUG_MAX) return 'slug_too_long'
  if (!SLUG_RE.test(slug)) return 'slug_invalid'
  return null
}
