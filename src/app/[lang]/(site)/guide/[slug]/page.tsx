/**
 * Guide article (v1 RatgeberArtikel): /de/ratgeber/was-ist-tarot/. Title, excerpt and
 * category are translation keys on the guide record; the full text is the long-form file
 * content/guides/<lang>/<slug>.md (title tag + body), else the record's content keys.
 * Guide slugs are German in every language, so hreflang uses the same slug everywhere.
 */
import type { Metadata } from 'next'
import Link from 'next/link'
import { cacheLife, cacheTag } from 'next/cache'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Calendar, Clock } from 'lucide-react'
import { CARD_LINK_LABELS } from '@core/utils/cardLinks'
import { escapeHtml } from '@core/utils/markdownHtml'
import { clampText, guideTitle } from '@core/utils/seoMeta'
import { extractFaq } from '@/features/tarot-content/data'
import { faqDetails, withHeadingIds } from '@/features/tarot-content/headings'
import { RelatedContent } from '@/features/tarot-content/RelatedContent'
import { ARTICLE_PROSE, CtaSpread, LEAD_PROSE, ReadingLayout } from '@/features/tarot-content/ui'
import { cn } from '@/ui/cn'
import { getTranslator } from '@/i18n/server'
import { LOCALES, isLocale, type Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { TAGS, getGuide, listGuides } from '@/server/content'
import { readLongform } from '@/server/markdown'
import { JsonLd, article, faqPage } from '@/seo/jsonld'
import { pageMetadata } from '@/seo/metadata'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { CardFan, CtaPanel, PageHeader } from '@/ui/page'
import { ButtonLink, Container, Prose, buttonClass } from '@/ui/primitives'

type Props = PageProps<'/[lang]/guide/[slug]'>

export async function generateStaticParams() {
  const guides = await listGuides()
  return guides.map((g) => ({ slug: g.slug }))
}

/** The guide record, its long-form text and the FAQ shown in that text. */
async function load(locale: Locale, slug: string) {
  'use cache'
  cacheLife('days')
  cacheTag(TAGS.guides)
  const guide = await getGuide(slug)
  if (!guide) return null
  const longform = await readLongform('guides', locale, slug)
  return { guide, longform, faq: longform ? extractFaq(longform.markdown, locale) : [] }
}

async function resolveParams(props: Props) {
  const { lang, slug } = await props.params
  if (!isLocale(lang)) notFound()
  return { locale: lang, slug }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, slug } = await resolveParams(props)
  const data = await load(locale, slug)
  if (!data) return {}
  const { t } = await getTranslator(locale)
  const { guide, longform } = data
  return pageMetadata({
    locale,
    route: { key: 'guideArticle', slug },
    title: longform?.meta.title || guideTitle(locale, t(guide.titleKey)),
    description: clampText(longform?.meta.metaDescription || t(guide.excerptKey)),
    indexable: guide.indexable,
    slugsByLocale: Object.fromEntries(LOCALES.map((l) => [l, slug])),
    type: 'article',
    publishedTime: guide.createdAt,
    modifiedTime: guide.updatedAt,
    image: { url: '/og/ratgeber.jpg', width: 1200, height: 630, alt: t(guide.titleKey) },
  })
}

export default async function GuideArticlePage(props: Props) {
  const { locale, slug } = await resolveParams(props)
  const data = await load(locale, slug)
  if (!data) notFound()
  const { guide, longform, faq } = data
  const { t } = await getTranslator(locale)
  const L = CARD_LINK_LABELS[locale]
  const url = href(locale, { key: 'guideArticle', slug })
  const title = t(guide.titleKey)
  const excerpt = t(guide.excerptKey)

  // v1 gave the beginner guide five more questions (translation keys). They follow the
  // long-form FAQ, which is the last section of every language's text, in the same rows.
  const extraFaq = (EXTRA_FAQ[slug] ?? []).map((key) => ({ question: t(`${key}.q`), answer: t(`${key}.a`) }))
  const extraHtml = extraFaq.map((f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`).join('')

  // Section ids for the table of contents (only an id is added to each h2), FAQ rows as <details>.
  const body = longform ? withHeadingIds(faqDetails(longform.html + extraHtml), 'section') : null
  const faqItems = body ? [...faq, ...extraFaq] : faq
  const fan = guide.relatedCardIds.length >= 3 ? (guide.relatedCardIds.slice(0, 3) as [number, number, number]) : FALLBACK_FAN

  return (
    // overflow-x-clip: the header aurora bleeds past the viewport edge without causing sideways scroll.
    <div className="overflow-x-clip">
      <Container>
        <Breadcrumbs
          items={[
            { name: L.home, href: href(locale, { key: 'home' }) },
            { name: t('nav.guide'), href: href(locale, { key: 'guide' }) },
            { name: title, href: url },
          ]}
        />

        <article>
          <PageHeader
            eyebrow={t(guide.categoryKey)}
            title={title}
            intro={<p>{excerpt}</p>}
            meta={
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4 text-accent" aria-hidden />
                  {guide.readTimeMinutes} {t('guide.readTime')}
                </span>
                <span aria-hidden className="size-1 rounded-full bg-highlight" />
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-4 text-accent" aria-hidden />
                  {t('common.asOf')} <time dateTime={guide.updatedAt.toISOString()}>{guide.updatedAt.toLocaleDateString(locale)}</time>
                </span>
              </>
            }
            art={<CardFan ids={fan} />}
            artOnMobile={false}
          />

          <ReadingLayout toc={body?.headings ?? []} label={t('dashboard.overview')}>
            {body ? (
              <Prose html={body.html} className={DROP_CAP_PROSE} />
            ) : (
              <Prose className={DROP_CAP_PROSE}>
                {guide.contentKeys.map((key) => (
                  <p key={key}>{t(key)}</p>
                ))}
              </Prose>
            )}

            <p className="mt-12 border-t border-line pt-6">
              <Link href={href(locale, { key: 'guide' })} className={buttonClass('ghost', 'md', '-ml-3 text-ink-muted hover:text-ink')}>
                <ArrowLeft className="size-4" aria-hidden />
                {t('guide.backToGuide')}
              </Link>
            </p>
          </ReadingLayout>
        </article>

        <RelatedContent locale={locale} guide={guide} />

        <CtaPanel
          title={t('guide.cta.title')}
          titleAs="p"
          text={t('guide.cta.subtitle')}
          action={
            <ButtonLink href={href(locale, { key: 'reading' })} size="lg">
              {t('guide.cta.button')}
              <ArrowRight className="size-5" aria-hidden />
            </ButtonLink>
          }
          aside={<CtaSpread ids={[19, 21, 10]} />}
        />

        <JsonLd
          data={[
            article({
              url,
              headline: title,
              description: clampText(longform?.meta.metaDescription || excerpt),
              locale,
              image: '/og/ratgeber.jpg',
              datePublished: guide.createdAt,
              dateModified: guide.updatedAt,
              section: t('nav.guide'),
            }),
            ...(faqItems.length ? [faqPage(faqItems)] : []),
          ]}
        />
      </Container>
    </div>
  )
}

/** v1's extra FAQ per guide (ArticleFaqSchema beginnerArticleFaqs): key prefixes with .q / .a. */
const EXTRA_FAQ: Record<string, string[]> = {
  'tarot-fuer-anfaenger': ['interpret', 'deck', 'reversed', 'daily', 'online'].map((id) => `guide.article.beginners.faq.${id}`),
}

/** Header art when the guide has fewer than three related cards: the High Priestess, Hierophant and Hermit (knowledge). */
const FALLBACK_FAN: [number, number, number] = [2, 5, 9]

/** Article typography with a lead paragraph and a drop cap on its first letter. */
const DROP_CAP_PROSE = cn(
  ARTICLE_PROSE,
  LEAD_PROSE,
  '[&>p:first-of-type]:first-letter:float-left [&>p:first-of-type]:first-letter:mr-3 [&>p:first-of-type]:first-letter:mt-1.5 [&>p:first-of-type]:first-letter:font-serif [&>p:first-of-type]:first-letter:text-[4.6rem] [&>p:first-of-type]:first-letter:font-[450] [&>p:first-of-type]:first-letter:leading-[0.8] [&>p:first-of-type]:first-letter:text-accent',
)
