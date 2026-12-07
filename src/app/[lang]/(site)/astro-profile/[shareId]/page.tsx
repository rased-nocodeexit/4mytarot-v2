/**
 * Shared astro-chart analysis (public link, noindex): /de/astro-profil/<shareId>/. The owner
 * creates the link from the astro chart (POST /api/share). The analysis is shown in the
 * language it was written in; a link opened under another language prefix redirects there.
 */
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { ArrowRight, Briefcase, Heart, Lightbulb, Sparkles } from 'lucide-react'
import { Medallion } from '@/features/astro/lumen'
import { findSharedAstroChart } from '@/features/share/server'
import { ReadingText, ShareNotice, SignFact, westernVisual, ShareSkeleton } from '@/features/share/ui'
import { getTranslator } from '@/i18n/server'
import { WESTERN_SIGN_NAMES } from '@/routes/astro'
import { isLocale } from '@/routes/locales'
import { href, SHARE_ID_RE } from '@/routes/registry'
import { privateMetadata } from '@/seo/metadata'
import { cn } from '@/ui/cn'
import { CtaPanel, h3Class, PageHeader, PageSection, panelClass } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/astro-profile/[shareId]'>

/** Never a valid share id: shared analyses render on request only. */
export async function generateStaticParams() {
  return [{ shareId: '_' }]
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  const { t } = await getTranslator(lang)
  return { ...privateMetadata(t('astroChart.sharedTitle')), description: t('astroChart.sharedDescription') }
}

const GROUP_TONES = {
  strengths: 'bg-[hsl(152_60%_94%)] text-[hsl(152_60%_26%)] dark:bg-[hsl(152_60%_45%/0.15)] dark:text-[hsl(152_60%_72%)]',
  shadows: 'bg-ember-200/45 text-ember-600 dark:bg-ember-400/15 dark:text-ember-300',
} as const

/** Request-time data (the share id is not known at build time), so it streams behind Suspense. */
export default function SharedAstroChartPage(props: Props) {
  return (
    <Container>
      <Suspense fallback={<ShareSkeleton />}>
        <SharedAstroChart params={props.params} />
      </Suspense>
    </Container>
  )
}

async function SharedAstroChart({ params }: { params: Props['params'] }) {
  const { lang, shareId } = await params
  if (!isLocale(lang) || !SHARE_ID_RE.test(shareId)) notFound()
  await connection()
  const shared = await findSharedAstroChart(shareId)
  if (!shared) notFound()
  if (shared.lang !== lang) permanentRedirect(href(shared.lang, { key: 'sharedAstroChart', shareId }))

  const { t } = await getTranslator(lang)
  const { analysis } = shared
  const names = WESTERN_SIGN_NAMES[lang]
  const sun = westernVisual(shared.sunSign)
  const groups = [
    { key: 'strengths' as const, title: t('astroChart.strengths'), items: analysis.strengths.map((s) => ({ ...s, growth: '' })) },
    { key: 'shadows' as const, title: t('astroChart.shadows'), items: analysis.weaknesses },
  ].filter((g) => g.items.length)
  const texts = [
    { key: 'relationships', title: t('astroChart.relationships'), text: analysis.relationshipInsights, icon: Heart },
    { key: 'career', title: t('astroChart.career'), text: analysis.careerGuidance, icon: Briefcase },
  ].filter((x) => x.text)

  return (
    <>
      <PageHeader
        eyebrow={t('astroChart.sharedBadge')}
        title={t('astroChart.sharedTitle')}
        intro={t('astroChart.sharedDescription')}
        meta={
          <>
            <SignFact label={t('astroChart.sunSign')} name={names[shared.sunSign]} visual={sun} />
            <SignFact label={t('astroChart.moonSign')} name={names[shared.moonSign]} visual={westernVisual(shared.moonSign)} />
            {shared.risingSign ? (
              <SignFact label={t('astroChart.risingSign')} name={names[shared.risingSign]} visual={westernVisual(shared.risingSign)} />
            ) : null}
          </>
        }
        art={sun ? <Medallion tint={sun.tint} symbol={sun.symbol} className="mx-auto w-full max-w-[22rem]" /> : undefined}
        artOnMobile={false}
      />

      {analysis.personalityAnalysis ? (
        <PageSection id="personality" eyebrow={t('astroChart.tabInsights')} title={t('astroChart.personality')} tone="panel">
          <ReadingText>{analysis.personalityAnalysis}</ReadingText>
        </PageSection>
      ) : null}

      {groups.length ? (
        <div className="grid gap-4 py-4 lg:grid-cols-2">
          {groups.map((group) => (
            <section key={group.key} aria-labelledby={`${group.key}-title`} className={cn(panelClass, 'p-6 sm:p-8')}>
              <h2 id={`${group.key}-title`} className={h3Class}>
                {group.title}
              </h2>
              <ul className="mt-5 space-y-4">
                {group.items.map((item, i) => (
                  <li key={`${item.title}-${i}`} className="flex gap-4">
                    <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-xl font-serif text-sm', GROUP_TONES[group.key])}>
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{item.title}</p>
                      {item.description ? <p className="mt-1 text-[0.97rem] leading-relaxed text-ink-muted">{item.description}</p> : null}
                      {item.growth ? (
                        <p className="mt-2 flex gap-2 rounded-xl bg-accent-soft px-3 py-2 text-sm leading-relaxed text-ink">
                          <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                          <span>
                            <strong className="font-semibold">{t('astroChart.growthTip')}</strong> {item.growth}
                          </span>
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : null}

      {texts.length ? (
        <div className="grid gap-4 py-4 lg:grid-cols-2">
          {texts.map(({ key, title, text, icon: Icon }) => (
            <section key={key} aria-labelledby={`${key}-title`} className={cn(panelClass, 'p-6 sm:p-8')}>
              <h2 id={`${key}-title`} className={cn(h3Class, 'flex items-center gap-3')}>
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
                  <Icon className="size-5" />
                </span>
                {title}
              </h2>
              <ReadingText className="mt-5 text-[1rem]">{text}</ReadingText>
            </section>
          ))}
        </div>
      ) : null}

      <ShareNotice>{t('astroChart.shareDisclaimer')}</ShareNotice>

      <CtaPanel
        title={t('astroChart.tryYourOwn')}
        text={t('astroChart.subtitle')}
        cards={[10, 19, 18]}
        action={
          <ButtonLink href={href(lang, { key: 'astroProfile' })} size="lg" className="group">
            <Sparkles className="size-5" aria-hidden />
            {t('astroChart.startAnalysis')}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </ButtonLink>
        }
      />
    </>
  )
}
