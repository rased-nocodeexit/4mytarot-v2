/**
 * Blog index: /de/blog/. Exists only in languages with at least one published post (the
 * proxy answers 404 elsewhere, so there is never an empty, thin listing page). Posts come
 * from the admin blog editor (blogPosts collection), newest first.
 */
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { BLOG_COPY, readingMinutes } from '@/features/blog/copy'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { blogLocales, listBlogPosts } from '@/server/content'
import { JsonLd, itemList } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { absoluteUrl } from '@/seo/site'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CtaSpread } from '@/features/tarot-content/ui'
import { cn } from '@/ui/cn'
import { CardFan, CtaPanel, PageHeader, h2Class } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'
import { CoverArt, PostCard, PostMeta } from './post-ui'

type Props = PageProps<'/[lang]/blog'>

async function resolveLocale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await resolveLocale(props)
  const [posts, locales] = await Promise.all([listBlogPosts(locale), blogLocales()])
  if (!posts.length) return {}
  const c = BLOG_COPY[locale]
  const cover = posts.find((p) => p.featuredImageUrl)?.featuredImageUrl
  return pageMetadata({
    locale,
    route: { key: 'blog' },
    title: c.seoTitle,
    description: c.seoDescription,
    indexableLocales: locales,
    ...(cover ? { image: { url: absoluteUrl(cover), width: 1200, height: 630, alt: c.title } } : {}),
  })
}

export default async function BlogIndexPage(props: Props) {
  const locale = await resolveLocale(props)
  const posts = await listBlogPosts(locale)
  if (!posts.length) notFound()
  const c = BLOG_COPY[locale]
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'blog' })
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' })
  const [lead, ...rest] = posts

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: c.nav, href: url },
          ]}
        />
        <PageHeader eyebrow={c.nav} title={c.title} intro={<p>{c.intro}</p>} art={<CardFan ids={[18, 10, 19]} />} artOnMobile={false} />

        {/* The newest post as the lead: cover left, text right. */}
        <article className="group relative grid overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line transition duration-300 focus-within:ring-accent/40 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/40 motion-reduce:hover:translate-y-0 md:grid-cols-[1.15fr_1fr]">
          <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[26rem]">
            {lead.featuredImageUrl ? (
              <Image
                src={lead.featuredImageUrl}
                alt=""
                fill
                unoptimized
                sizes="(min-width: 768px) 55vw, 100vw"
                className="object-cover transition duration-700 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                preload
              />
            ) : (
              <CoverArt className="absolute inset-0" />
            )}
          </div>
          <div className="flex flex-col justify-center gap-5 p-6 sm:p-10 lg:p-12">
            <PostMeta
              category={lead.category}
              published={date.format(lead.publishedAt)}
              iso={lead.publishedAt}
              minutes={c.minutes(readingMinutes(lead.content, lead.readTimeMinutes))}
            />
            <h2 className={h2Class}>
              <Link
                href={href(locale, { key: 'blogPost', slug: lead.slug })}
                className="text-ink no-underline after:absolute after:inset-0 after:rounded-3xl group-hover:text-accent"
              >
                {lead.title}
              </Link>
            </h2>
            {lead.excerpt ? <p className="text-lg leading-relaxed text-ink-muted">{lead.excerpt}</p> : null}
            <span className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-accent-soft px-5 text-[0.95rem] font-semibold text-accent ring-1 ring-accent/15 transition group-hover:gap-3">
              {c.readMore}
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </div>
        </article>

        {rest.length ? (
          <ul className={cn('mt-4 grid gap-4 sm:grid-cols-2', rest.length >= 3 && 'lg:grid-cols-3')}>
            {rest.map((post, i) => (
              <li key={post.id}>
                <PostCard
                  href={href(locale, { key: 'blogPost', slug: post.slug })}
                  title={post.title}
                  image={post.featuredImageUrl}
                  seed={i + 1}
                  excerpt={post.excerpt}
                  meta={
                    <PostMeta
                      category={post.category}
                      published={date.format(post.publishedAt)}
                      iso={post.publishedAt}
                      minutes={c.minutes(readingMinutes(post.content, post.readTimeMinutes))}
                    />
                  }
                />
              </li>
            ))}
          </ul>
        ) : null}

        <CtaPanel
          className="mt-16 sm:mt-20"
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

        <JsonLd
          data={itemList({
            url,
            name: c.title,
            items: posts.map((p) => ({
              name: p.title,
              href: href(locale, { key: 'blogPost', slug: p.slug }),
              ...(p.featuredImageUrl ? { image: p.featuredImageUrl } : {}),
            })),
          })}
        />
      </Container>
    </div>
  )
}
