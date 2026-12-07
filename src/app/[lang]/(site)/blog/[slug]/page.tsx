/**
 * Blog post: /de/blog/<slug>/. One slug for all translations; hreflang lists the languages
 * the post is written in. The text is admin-authored TipTap HTML, sanitised on the server
 * (allowlist, the editor's h1 becomes h2 so the page keeps one h1).
 */
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { clampText } from '@core/utils/seoMeta'
import { BLOG_COPY, readingMinutes } from '@/features/blog/copy'
import { sanitizeCmsHtml } from '@/features/legal/sanitize'
import { isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { getBlogPost, listBlogPosts, type BlogPostView } from '@/server/content'
import { JsonLd, ORG_ID } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { absoluteUrl } from '@/seo/site'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { withHeadingIds } from '@/features/tarot-content/headings'
import { ARTICLE_PROSE, CtaSpread, LEAD_PROSE, ReadingLayout } from '@/features/tarot-content/ui'
import { getTranslator } from '@/i18n/server'
import { cn } from '@/ui/cn'
import { CtaPanel, PageHeader, PageSection } from '@/ui/page'
import { ButtonLink, Container, Prose } from '@/ui/primitives'
import { PostCard } from '../post-ui'

type Props = PageProps<'/[lang]/blog/[slug]'>

/** Never routed (not a valid slug): keeps the build happy while a language has no posts yet. */
const PLACEHOLDER = '_'

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const posts = isLocale(params.lang) ? await listBlogPosts(params.lang) : []
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }]
}

async function resolveParams(props: Props): Promise<{ locale: Locale; post: BlogPostView }> {
  const { lang, slug } = await props.params
  if (!isLocale(lang)) notFound()
  const post = await getBlogPost(lang, slug)
  if (!post) notFound()
  return { locale: lang, post }
}

const description = (post: BlogPostView) =>
  clampText(
    post.metaDescription ||
      post.excerpt ||
      post.content
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
  )

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, post } = await resolveParams(props)
  return pageMetadata({
    locale,
    route: { key: 'blogPost', slug: post.slug },
    title: post.metaTitle || `${post.title} | 4mytarot.com`,
    description: description(post),
    indexable: post.indexable,
    slugsByLocale: Object.fromEntries(post.locales.map((l) => [l, post.slug])),
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    ...(post.featuredImageUrl ? { image: { url: absoluteUrl(post.featuredImageUrl), width: 1200, height: 630, alt: post.title } } : {}),
  })
}

export default async function BlogPostPage(props: Props) {
  const { locale, post } = await resolveParams(props)
  const c = BLOG_COPY[locale]
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'blogPost', slug: post.slug })
  const blogUrl = href(locale, { key: 'blog' })
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' })
  const html = sanitizeCmsHtml(post.content)
  const minutes = readingMinutes(post.content, post.readTimeMinutes)
  const updated = post.updatedAt.getTime() - post.publishedAt.getTime() > 24 * 3600 * 1000
  const [all, { t }] = await Promise.all([listBlogPosts(locale), getTranslator(locale)])
  const more = all.filter((p) => p.slug !== post.slug).slice(0, 3)

  // Section ids for the table of contents (only an id is added to each h2).
  const body = withHeadingIds(html, 'section')

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: c.nav, href: blogUrl },
            { name: post.title, href: url },
          ]}
        />

        <article>
          <PageHeader
            eyebrow={post.category ?? c.nav}
            title={post.title}
            intro={post.excerpt ? <p>{post.excerpt}</p> : undefined}
            meta={
              <>
                <span>
                  {c.publishedOn} <time dateTime={post.publishedAt.toISOString()}>{date.format(post.publishedAt)}</time>
                </span>
                {updated ? (
                  <span>
                    {c.updatedOn} <time dateTime={post.updatedAt.toISOString()}>{date.format(post.updatedAt)}</time>
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4 text-accent" aria-hidden />
                  {c.minutes(minutes)}
                </span>
              </>
            }
          />

          {post.featuredImageUrl ? (
            <div className="relative mb-12 aspect-[16/9] overflow-hidden rounded-3xl bg-surface-sunken shadow-[var(--shadow-float)] ring-1 ring-line sm:mb-16">
              <Image src={post.featuredImageUrl} alt={post.title} fill unoptimized preload sizes="(min-width: 1152px) 1088px, 100vw" className="object-cover" />
            </div>
          ) : null}

          <ReadingLayout toc={body.headings} label={t('dashboard.overview')}>
            <Prose html={body.html} className={cn(ARTICLE_PROSE, LEAD_PROSE, '[&_img]:my-8 [&_img]:rounded-2xl [&_img]:ring-1 [&_img]:ring-line')} />

            <p className="mt-14 border-t border-line pt-6">
              <Link
                href={blogUrl}
                className="inline-flex min-h-11 items-center gap-2 rounded-full pr-4 text-sm font-semibold text-ink-muted no-underline transition hover:text-accent"
              >
                <ArrowLeft className="size-4" aria-hidden />
                {c.backToBlog}
              </Link>
            </p>
          </ReadingLayout>
        </article>

        {more.length ? (
          <PageSection id="more-articles" title={c.moreArticles}>
            <ul className={cn('grid gap-4 sm:grid-cols-2', more.length >= 3 && 'lg:grid-cols-3')}>
              {more.map((p, i) => (
                <li key={p.id}>
                  <PostCard
                    href={href(locale, { key: 'blogPost', slug: p.slug })}
                    title={p.title}
                    titleAs="p"
                    image={p.featuredImageUrl}
                    seed={i}
                    meta={
                      <time dateTime={p.publishedAt.toISOString()} className="text-sm font-medium text-ink-muted">
                        {date.format(p.publishedAt)}
                      </time>
                    }
                  />
                </li>
              ))}
            </ul>
          </PageSection>
        ) : null}

        <CtaPanel
          title={c.ctaTitle}
          titleAs="p"
          text={c.ctaText}
          action={
            <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
              {c.ctaButton}
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
          }
          aside={<CtaSpread ids={[18, 10, 19]} />}
        />
      </Container>

      <JsonLd
        data={{
          '@type': 'BlogPosting',
          '@id': `${absoluteUrl(url)}#article`,
          mainEntityOfPage: absoluteUrl(url),
          headline: post.title.slice(0, 110),
          description: description(post),
          inLanguage: locale,
          image: absoluteUrl(post.featuredImageUrl || '/og/default.jpg'),
          datePublished: post.publishedAt.toISOString(),
          dateModified: post.updatedAt.toISOString(),
          wordCount: html
            .replace(/<[^>]+>/g, ' ')
            .split(/\s+/)
            .filter(Boolean).length,
          ...(post.category ? { articleSection: post.category } : {}),
          isPartOf: {
            '@type': 'Blog',
            '@id': `${absoluteUrl(blogUrl)}#blog`,
            name: c.title,
            url: absoluteUrl(blogUrl),
          },
          author: { '@id': ORG_ID },
          publisher: { '@id': ORG_ID },
        }}
      />
    </div>
  )
}
