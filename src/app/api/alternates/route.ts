import { NextResponse, type NextRequest } from 'next/server'
import { getDb } from '@/db/client'
import { LOCALES, type Locale } from '@/routes/locales'
import { alternates, resolvePath, type Route } from '@/routes/registry'

/**
 * For the language switcher: the URL of the current page in every language that has it.
 * DB pages (lexicon, card articles) have a different slug per language, looked up by
 * card id; static pages map through the registry. Missing languages are left out.
 */
export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get('path') ?? '/'
  const res = resolvePath(path.endsWith('/') ? path : `${path}/`)
  if (res.kind !== 'route') return NextResponse.json({})

  const route: Route = res.route
  let slugs: Partial<Record<Locale, string>> | undefined

  if (route.key === 'lexiconEntry' || route.key === 'cardArticle') {
    const db = await getDb()
    const name = route.key === 'lexiconEntry' ? 'lexiconEntries' : 'cardArticles'
    const doc = await db.collection(name).findOne({ lang: res.locale, slug: route.slug }, { projection: { cardId: 1, context: 1 } })
    if (doc) {
      const filter = route.key === 'lexiconEntry' ? { cardId: doc.cardId } : { cardId: doc.cardId, context: doc.context }
      const rows = await db.collection(name).find({ ...filter, isPublished: true }, { projection: { lang: 1, slug: 1 } }).toArray()
      slugs = Object.fromEntries(rows.map((r) => [r.lang as Locale, r.slug as string]))
    }
  } else if (route.key === 'blogPost' || route.key === 'blog') {
    // A post keeps its slug in every language; only translated languages have the page.
    const db = await getDb()
    const posts = await db
      .collection<{ slug: string; translations: { lang: Locale; title: string; content: string | null }[] }>('blogPosts')
      .find(route.key === 'blogPost' ? { slug: route.slug, isPublished: true } : { isPublished: true }, { projection: { slug: 1, translations: 1 } })
      .toArray()
    const langs = new Set(posts.flatMap((p) => p.translations.filter((t) => t.title?.trim() && t.content?.trim()).map((t) => t.lang)))
    if (route.key === 'blogPost') slugs = Object.fromEntries([...langs].map((l) => [l, route.slug]))
    else {
      const out = Object.fromEntries(alternates(route).filter((a) => langs.has(a.locale)).map((a) => [a.locale, a.href]))
      return NextResponse.json(out, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } })
    }
  } else if (route.key === 'guideArticle') {
    // Guide slugs are the same in every language.
    slugs = Object.fromEntries(LOCALES.map((l) => [l, route.slug]))
  }

  const out = Object.fromEntries(alternates(route, slugs).map((a) => [a.locale, a.href]))
  return NextResponse.json(out, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } })
}
