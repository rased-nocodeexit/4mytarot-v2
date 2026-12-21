/**
 * Which database slugs exist, kept in memory for the proxy so unknown or legacy URLs get
 * a real 404 or 301 BEFORE rendering. (With partial prerendering the static shell is
 * already streaming with status 200 when a page could call notFound(), which would be a
 * soft 404.) Refreshed every 5 minutes in the background and on demand after edits.
 * No 'server-only' import: the proxy is not an RSC environment.
 */
import { getDb } from '@/db/connection'
import { LOCALES, type Locale } from '@/routes/locales'
import { matchLegacySlug, transliterate } from './legacySlug'

interface SlugIndex {
  lexicon: Map<string, Set<string>>
  /** Lexicon slug → card id, over every language (a slug of one language used under another). */
  lexiconCard: Map<string, number>
  /** "lang:cardId" → that language's lexicon slug. */
  lexiconSlugByCard: Map<string, string>
  cardArticles: Map<string, Set<string>>
  guides: Set<string>
  /** Published blog posts per language (a translation with a title and text counts). */
  blog: Map<string, Set<string>>
  redirects: Map<string, string>
  loadedAt: number
  /** Set by invalidateSlugIndex(): the next request waits for a fresh index. */
  invalidated?: boolean
}

const TTL_MS = 5 * 60 * 1000
const state = globalThis as unknown as { __slugIndex?: SlugIndex; __slugIndexLoading?: Promise<SlugIndex> }

async function load(): Promise<SlugIndex> {
  const db = await getDb()
  const group = async (name: string) => {
    const rows = await db.collection(name).find({ isPublished: true }, { projection: { lang: 1, slug: 1 } }).toArray()
    const map = new Map<string, Set<string>>()
    for (const r of rows) {
      const set = map.get(r.lang) ?? new Set<string>()
      set.add(r.slug)
      map.set(r.lang, set)
    }
    return map
  }
  const [lexicon, cardArticles, guides, redirects, posts, lexiconRows] = await Promise.all([
    group('lexiconEntries'),
    group('cardArticles'),
    db.collection('guides').find({ isPublished: true }, { projection: { slug: 1 } }).toArray(),
    db.collection<{ _id: string; to: string }>('redirects').find({}).toArray(),
    db
      .collection<{ slug: string; translations: { lang: string; title: string; content: string | null }[] }>('blogPosts')
      .find({ isPublished: true }, { projection: { slug: 1, 'translations.lang': 1, 'translations.title': 1, 'translations.content': 1 } })
      .toArray(),
    db.collection<{ lang: string; slug: string; cardId?: number }>('lexiconEntries').find({ isPublished: true }, { projection: { lang: 1, slug: 1, cardId: 1 } }).toArray(),
  ])
  const lexiconCard = new Map<string, number>()
  const lexiconSlugByCard = new Map<string, string>()
  for (const r of lexiconRows) {
    if (typeof r.cardId !== 'number') continue
    if (!lexiconCard.has(r.slug)) lexiconCard.set(r.slug, r.cardId)
    lexiconSlugByCard.set(`${r.lang}:${r.cardId}`, r.slug)
  }
  const blog = new Map<string, Set<string>>()
  for (const post of posts)
    for (const tr of post.translations ?? [])
      if (tr.title?.trim() && tr.content?.trim()) blog.set(tr.lang, (blog.get(tr.lang) ?? new Set<string>()).add(post.slug))
  return {
    lexicon,
    lexiconCard,
    lexiconSlugByCard,
    cardArticles,
    guides: new Set(guides.map((g) => g.slug as string)),
    blog,
    redirects: new Map(redirects.map((r) => [r._id, r.to])),
    loadedAt: Date.now(),
  }
}

export async function getSlugIndex(): Promise<SlugIndex | null> {
  const current = state.__slugIndex
  const stale = !current || Date.now() - current.loadedAt > TTL_MS
  if (stale && !state.__slugIndexLoading) {
    const loading: Promise<SlugIndex> = load()
      .then((index) => (state.__slugIndex = index))
      .finally(() => {
        if (state.__slugIndexLoading === loading) state.__slugIndexLoading = undefined
      })
    state.__slugIndexLoading = loading
  }
  // A routine refresh serves the old index meanwhile; after an edit (invalidated) the
  // request waits, so a new or renamed slug answers 200/301 at once.
  if (current && !current.invalidated) return current
  try {
    return await state.__slugIndexLoading!
  } catch {
    return current ?? null
  }
}

/** Forget the index so the next request reloads it (call after content edits). */
export function invalidateSlugIndex() {
  if (state.__slugIndex) {
    state.__slugIndex.loadedAt = 0
    state.__slugIndex.invalidated = true
  }
  // A load that started before the edit may miss it: the next request starts a new one.
  state.__slugIndexLoading = undefined
}

/** The card a lexicon slug of any language stands for: as written, or transliterated by each language's rules, with or without the suffix. */
export function foreignLexiconCard(cards: ReadonlyMap<string, number>, slug: string): number | undefined {
  for (const candidate of new Set([slug, ...LOCALES.map((l) => transliterate(l, slug))])) {
    const cardId = cards.get(candidate) ?? cards.get(`${candidate}-tarot-lexikon`)
    if (cardId !== undefined) return cardId
  }
  return undefined
}

export type SlugCheck = { kind: 'ok' } | { kind: 'redirect'; location: string } | { kind: 'missing' }

/** Checks a DB-slug route. Fails open (ok) when the database cannot be reached. */
export async function checkSlug(
  key: 'lexiconEntry' | 'cardArticle' | 'guideArticle' | 'blogPost' | 'blog',
  locale: Locale,
  slug: string,
  /** URL of another slug of the same route (lexicon entry or card article). */
  hrefFor: (slug: string) => string,
): Promise<SlugCheck> {
  const index = await getSlugIndex()
  if (!index) return { kind: 'ok' }
  if (key === 'guideArticle') return index.guides.has(slug) ? { kind: 'ok' } : { kind: 'missing' }
  // The blog index exists only in languages that have posts (no empty, thin listing page).
  if (key === 'blog') return index.blog.get(locale)?.size ? { kind: 'ok' } : { kind: 'missing' }
  if (key === 'blogPost') return index.blog.get(locale)?.has(slug) ? { kind: 'ok' } : { kind: 'missing' }
  const set = (key === 'lexiconEntry' ? index.lexicon : index.cardArticles).get(locale)
  if (set?.has(slug)) return { kind: 'ok' }
  // v1 also answered lexicon slugs without the "-tarot-lexikon" suffix.
  if (key === 'lexiconEntry' && set?.has(`${slug}-tarot-lexikon`)) {
    return { kind: 'redirect', location: hrefFor(`${slug}-tarot-lexikon`) }
  }
  // A slug of another language under this one (Google found /it/lessico/der-magier/):
  // the same card's entry in this language.
  // Also in that language's old spelling ("/fr/lexique/der-gehängte": the German umlaut is
  // "ae" in the German slug, which French transliteration would turn into a plain "a").
  if (key === 'lexiconEntry') {
    const cardId = foreignLexiconCard(index.lexiconCard, slug)
    const own = cardId === undefined ? undefined : index.lexiconSlugByCard.get(`${locale}:${cardId}`)
    if (own && own !== slug) return { kind: 'redirect', location: hrefFor(own) }
  }
  // Early-v1 slugs (umlauts, renamed cards, dropped letters): the one current slug they mean.
  const legacy = set ? matchLegacySlug(locale, slug, set, key === 'lexiconEntry' ? '-tarot-lexikon' : '') : null
  if (legacy) return { kind: 'redirect', location: hrefFor(legacy) }
  return { kind: 'missing' }
}

/** Stored one-off redirects (repaired legacy slugs etc.), keyed by exact path. */
export async function storedRedirect(pathname: string): Promise<string | null> {
  const index = await getSlugIndex()
  return index?.redirects.get(pathname) ?? null
}
