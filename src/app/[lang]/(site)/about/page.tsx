/**
 * About (v1 UeberUns): CMS text "about/content" when published, else the v1 sections
 * (platform profile, vision, offer, what we are not, philosophy, author), followed by
 * the long-form explainer content/pages/<lang>/ueber-uns.md (v1 PageExplainer).
 *
 * Page kit: PageHeader with a card fan → the CMS text as an editorial lead panel with
 * card art → the explainer as a reading panel with a sticky section list (lg+).
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Building2, Eye, Heart, Moon, Shield, Sparkles, Star, Sun, type LucideIcon } from 'lucide-react'
import { CmsPanel, LegalSection, readingProseClass } from '@/features/legal/LegalShell'
import { cmsHtml, metadataFromKeys } from '@/features/legal/server'
import { withToc } from '@/features/legal/toc'
import { IconTile, TONE_TEXT, type Tone } from '@/features/marketing/ui'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { JsonLd, webPage } from '@/seo/jsonld'
import { readLongform } from '@/server/markdown'
import { Breadcrumbs } from '@/ui/Breadcrumbs'
import { cn } from '@/ui/cn'
import { StarGlyph } from '@/ui/decor'
import { CardArt, CardFan, h2Class, overlineClass, PageHeader, panelClass, tintClass } from '@/ui/page'
import { Container, Prose } from '@/ui/primitives'

type Props = PageProps<'/[lang]/about'>

async function locale(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  return lang
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return metadataFromKeys(await locale(props), { key: 'about' }, 'about', { url: '/og/ueber-uns.jpg' })
}

export default async function AboutPage(props: Props) {
  const lang = await locale(props)
  const [{ t }, html, longform] = await Promise.all([getTranslator(lang), cmsHtml('about', lang), readLongform('pages', lang, 'ueber-uns')])
  const url = href(lang, { key: 'about' })
  const explainer = longform ? { title: longform.meta.title, ...withToc(longform.html, { prefix: 'about-' }) } : null

  return (
    <Container>
      <Breadcrumbs
        items={[
          { name: t('nav.home'), href: href(lang, { key: 'home' }) },
          { name: t('nav.about'), href: url },
        ]}
      />

      <PageHeader eyebrow={t('nav.about')} title={t('about.title')} intro={t('about.subtitle')} art={<CardFan ids={[2, 9, 3]} />} />

      {html ? (
        <section
          className={cn(
            tintClass,
            'relative isolate grid items-center gap-10 overflow-hidden p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14 lg:p-14',
          )}
        >
          <div aria-hidden className="lumen-aurora pointer-events-none absolute -right-40 -top-40 -z-10 size-[36rem] opacity-40 blur-3xl" />
          <CmsPanel
            html={html}
            className="max-w-[62ch] [&>h2:first-child]:mb-6 [&>h2:first-child]:text-[2rem] sm:[&>h2:first-child]:text-[2.6rem] [&>h2+p]:font-serif [&>h2+p]:text-[1.3rem] [&>h2+p]:leading-snug [&>h2+p]:text-ink sm:[&>h2+p]:text-[1.5rem]"
          />
          <div aria-hidden className="relative mx-auto hidden w-56 lg:block">
            <span className="absolute -left-6 top-8 w-[62%] -rotate-[9deg]">
              <CardArt cardId={10} sizes="140px" className="rounded-xl" />
            </span>
            <span className="relative ml-auto block w-[68%] rotate-[5deg]">
              <CardArt cardId={19} sizes="150px" className="rounded-xl shadow-[0_40px_70px_-30px_hsl(42_80%_30%/0.6),0_0_0_1px_hsl(42_90%_60%/0.35)]" />
            </span>
          </div>
        </section>
      ) : (
        <article className={cn(panelClass, 'px-5 py-8 sm:p-10 lg:px-14 lg:py-12')}>
          <Fallback t={t} />
        </article>
      )}

      {explainer ? (
        <section aria-labelledby="about-explainer" className={cn(panelClass, 'mb-16 mt-6 px-5 py-8 sm:mb-24 sm:mt-8 sm:p-10 lg:p-14')}>
          <div className="mb-10 flex items-start gap-4 border-b border-line pb-8 sm:mb-12 sm:pb-10">
            <StarGlyph className="mt-2 hidden size-7 shrink-0 text-accent sm:block" />
            <h2 id="about-explainer" className={cn(h2Class, 'max-w-3xl')}>
              {explainer.title}
            </h2>
          </div>
          <div className="grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14">
            {explainer.toc.length ? (
              <nav aria-label={explainer.title} className="hidden lg:block">
                <div className="sticky top-28">
                  <p className={cn(overlineClass, 'mb-3 text-ink-muted')}>{t('nav.about')}</p>
                  <ol className="space-y-0.5 border-l border-line">
                    {explainer.toc.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="-ml-px flex min-h-9 items-center border-l-2 border-transparent py-1.5 pl-4 text-[0.88rem] font-medium leading-snug text-ink-muted no-underline transition hover:border-accent hover:text-ink"
                        >
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>
            ) : null}
            <Prose html={explainer.html} className={cn(readingProseClass, 'lg:col-start-2 [&>h3:first-of-type]:mt-10')} />
          </div>
        </section>
      ) : (
        <div className="pb-16 sm:pb-24" />
      )}

      <JsonLd data={webPage({ url, name: t('about.title'), description: t('about.meta.description'), locale: lang, type: 'AboutPage' })} />
    </Container>
  )
}

function Offer({ icon, tone, title, text }: { icon: LucideIcon; tone: Tone; title: string; text: string }) {
  return (
    <div className="flex h-full flex-col rounded-3xl bg-surface-sunken p-5 ring-1 ring-line sm:p-6">
      <IconTile icon={icon} tone={tone} />
      <h3 className="mt-5 text-[1.3rem] font-[450] text-ink">{title}</h3>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-muted">{text}</p>
    </div>
  )
}

const AUTHOR_FACTS: { key: string; icon: LucideIcon; tone: Tone }[] = [
  { key: 'about.author.astroStudy', icon: Sun, tone: 'sun' },
  { key: 'about.author.moonStudy', icon: Moon, tone: 'accent' },
  { key: 'about.author.tarotExperience', icon: Sparkles, tone: 'ember' },
  { key: 'about.author.intuition', icon: Eye, tone: 'success' },
]

function Fallback({ t }: { t: (key: string) => string }) {
  return (
    <div className="space-y-10">
      <LegalSection icon={<Building2 />} title={t('about.platformProfile.title')}>
        <p className="font-serif text-[1.3rem] leading-snug text-ink sm:text-[1.5rem]">{t('about.platformProfile.p1')}</p>
        <p>{t('about.platformProfile.p2')}</p>
        <p>{t('about.platformProfile.p3')}</p>
        <p>{t('about.platformProfile.p4')}</p>
        <p className="border-l-2 border-highlight pl-4 font-medium italic text-ink">{t('about.platformProfile.p5')}</p>
      </LegalSection>

      <LegalSection title={t('about.vision.title')}>
        <p>{t('about.vision.p1')}</p>
        <p>{t('about.vision.p2')}</p>
      </LegalSection>

      <LegalSection title={t('about.offer.title')}>
        <div className="grid gap-3 md:grid-cols-3">
          <Offer icon={Eye} tone="accent" title={t('about.offer.tarot.title')} text={t('about.offer.tarot.description')} />
          <Offer icon={Sparkles} tone="ember" title={t('about.offer.astro.title')} text={t('about.offer.astro.description')} />
          <Offer icon={Shield} tone="success" title={t('about.offer.privacy.title')} text={t('about.offer.privacy.description')} />
        </div>
      </LegalSection>

      <LegalSection tone="warn" title={t('about.notTitle')}>
        <p>{t('about.notIntro')}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {['about.not.medical', 'about.not.legal', 'about.not.therapy', 'about.not.fortune'].map((key) => (
            <li key={key} className="flex min-h-12 items-center gap-3 rounded-2xl bg-surface-raised/70 px-4 py-2 font-medium text-ink ring-1 ring-line">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-highlight" />
              {t(key)}
            </li>
          ))}
        </ul>
        <p>{t('about.notConclusion')}</p>
      </LegalSection>

      <LegalSection icon={<Heart />} title={t('about.philosophy.title')}>
        <p>{t('about.philosophy.p1')}</p>
        <p>{t('about.philosophy.p2')}</p>
      </LegalSection>

      <LegalSection title={t('about.author.title')}>
        <div className="flex flex-col gap-6 md:flex-row md:gap-10">
          <span aria-hidden className="w-28 shrink-0 -rotate-3 sm:w-32">
            <CardArt cardId={2} sizes="128px" className="rounded-xl" />
          </span>
          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <h3 className="text-3xl font-[450] text-ink">AT</h3>
              <p className="mt-1 text-sm font-semibold text-accent">{t('about.author.role')}</p>
            </div>
            <p>{t('about.author.bio')}</p>
            <div className="rounded-3xl bg-surface-sunken p-5 ring-1 ring-line">
              <h4 className="flex items-center gap-2 text-sm font-bold text-ink">
                <Star className="size-4 text-accent" aria-hidden />
                {t('about.author.astroTitle')}
              </h4>
              <ul className="mt-4 grid gap-3 text-[0.95rem] sm:grid-cols-2">
                {AUTHOR_FACTS.map(({ key, icon: Icon, tone }) => (
                  <li key={key} className="flex items-center gap-3 text-ink">
                    <Icon className={cn('size-4 shrink-0', TONE_TEXT[tone])} aria-hidden />
                    {t(key)}
                  </li>
                ))}
              </ul>
            </div>
            <blockquote className="font-serif text-xl italic leading-snug text-ink">&ldquo;{t('about.author.quote')}&rdquo;</blockquote>
          </div>
        </div>
      </LegalSection>
    </div>
  )
}
