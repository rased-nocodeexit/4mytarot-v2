/**
 * Shared East-West compatibility analysis (public link, noindex):
 * /de/kompatibilitaet-analyse/<shareId>/. The owner creates the link from a saved analysis
 * (POST /api/share). Scores as gauge + meters, the stored dynamics texts, a call to action.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { ArrowRight, Moon, Sparkles, Sun } from 'lucide-react'
import { Meter, PairMedallions, ScoreGauge } from '@/features/astro/lumen'
import { scoreTone } from '@/features/astro/zodiac/tints'
import { findSharedCompatibility } from '@/features/share/server'
import { chineseVisual, ReadingText, ShareNotice, SignFact, westernVisual, ShareSkeleton } from '@/features/share/ui'
import { getTranslator } from '@/i18n/server'
import { CHINESE_SIGN_NAMES, WESTERN_SIGN_NAMES, type ChineseSign } from '@/routes/astro'
import { isLocale } from '@/routes/locales'
import { href, SHARE_ID_RE } from '@/routes/registry'
import { privateMetadata } from '@/seo/metadata'
import { cn } from '@/ui/cn'
import { CtaPanel, h3Class, overlineClass, PageHeader, panelClass } from '@/ui/page'
import { ButtonLink, Container } from '@/ui/primitives'

type Props = PageProps<'/[lang]/compatibility-analysis/[shareId]'>

/** Never a valid share id: shared analyses render on request only. */
export async function generateStaticParams() {
  return [{ shareId: '_' }]
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  const { t } = await getTranslator(lang)
  return { ...privateMetadata(t('eastWest.sharedTitle')), description: t('eastWest.sharedDescription') }
}

/** Request-time data (the share id is not known at build time), so it streams behind Suspense. */
export default function SharedCompatibilityPage(props: Props) {
  return (
    <Container>
      <Suspense fallback={<ShareSkeleton />}>
        <SharedCompatibilityView params={props.params} />
      </Suspense>
    </Container>
  )
}

async function SharedCompatibilityView({ params }: { params: Props['params'] }) {
  const { lang, shareId } = await params
  if (!isLocale(lang) || !SHARE_ID_RE.test(shareId)) notFound()
  await connection()
  const shared = await findSharedCompatibility(shareId)
  if (!shared) notFound()

  const { t, raw } = await getTranslator(lang)
  /**
   * The quiz stores each system's dynamics as a key (harmonious, transformative …), shown with
   * the same strings as its result view; anything else is older free text and shown as is.
   */
  const dynamicsText = (labelKey: string, detailKey: string | null, value: string | null) => {
    if (!value) return null
    const label = raw(`${labelKey}.${value}` as never)
    if (typeof label !== 'string') return { label: null, detail: value }
    const detail = detailKey ? raw(`${detailKey}.${value}` as never) : undefined
    return { label, detail: typeof detail === 'string' ? detail : null }
  }
  const west = WESTERN_SIGN_NAMES[lang]
  const east = CHINESE_SIGN_NAMES[lang]
  const { person1: p1, person2: p2, scores, dynamics } = shared
  const label = (p: typeof p1) => p.name || west[p.sunSign]
  const chineseName = (sign: string) => east[sign as ChineseSign] ?? sign
  const s1 = westernVisual(p1.sunSign)
  const s2 = westernVisual(p2.sunSign)
  const combined = scoreTone(scores.combined)

  const systems = [
    {
      key: 'western',
      icon: Sun,
      title: t('combinedCompatibility.westernSun'),
      score: scores.western,
      pair: `${west[p1.sunSign]} × ${west[p2.sunSign]}`,
      text: dynamicsText('zodiac.compatibility.dynamics', 'combinedCompatibility.strength', dynamics.western),
    },
    scores.moon !== null && p1.moonSign && p2.moonSign
      ? {
          key: 'moon',
          icon: Moon,
          title: t('combinedCompatibility.moonSigns'),
          score: scores.moon,
          pair: `${west[p1.moonSign]} × ${west[p2.moonSign]}`,
          text: dynamicsText('moonCompatibility.dynamics', null, dynamics.moon),
        }
      : null,
    {
      key: 'chinese',
      icon: Sparkles,
      title: t('combinedCompatibility.chineseZodiac'),
      score: scores.chinese,
      pair: `${chineseName(p1.chineseSign)} × ${chineseName(p2.chineseSign)}`,
      text: dynamicsText('chineseZodiac.compatibility.dynamics', 'combinedCompatibility.challenge', dynamics.chinese),
    },
  ].filter((s): s is NonNullable<typeof s> => s !== null)

  return (
    <>
      <PageHeader
        eyebrow={t('eastWest.sharedBadge')}
        title={t('eastWest.sharedTitle')}
        intro={t('eastWest.sharedDescription')}
        meta={
          <>
            <SignFact label={label(p1)} name={`${west[p1.sunSign]} · ${chineseName(p1.chineseSign)}`} visual={s1} />
            <SignFact label={label(p2)} name={`${west[p2.sunSign]} · ${chineseName(p2.chineseSign)}`} visual={s2} />
          </>
        }
        art={s1 && s2 ? <PairMedallions first={s1} second={s2} /> : undefined}
        artOnMobile={false}
      />

      {/* Scores at a glance */}
      <section
        aria-labelledby="scores-title"
        className={cn('relative isolate my-6 overflow-hidden rounded-3xl p-6 ring-1 ring-line sm:p-10', combined.soft)}
      >
        <div className="grid items-center gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14">
          <div className="flex flex-col items-center gap-4 text-center">
            <ScoreGauge score={scores.combined} stroke={combined.stroke} textTone={combined.text} />
            <h2 id="scores-title" className={cn(overlineClass, 'text-ink-muted')}>
              {t('combinedCompatibility.overallScore')}
            </h2>
          </div>
          <div className="space-y-5">
            {systems.map((s) => {
              const tone = scoreTone(s.score)
              const Icon = s.icon
              return (
                <div key={s.key}>
                  <Meter label={s.title} value={s.score} bar={tone.bar} valueTone={tone.text} icon={<Icon aria-hidden />} />
                  <p className="mt-1.5 text-sm text-ink-muted">{s.pair}</p>
                </div>
              )
            })}
          </div>
        </div>
        {/* The two people, side by side */}
        <div className="mt-8 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {[p1, p2].map((p, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <span className="mr-1 font-serif text-lg font-[450] text-ink">{label(p)}</span>
              <SignFact label={t('combinedCompatibility.sunSign')} name={west[p.sunSign]} visual={westernVisual(p.sunSign)} />
              {p.moonSign ? <SignFact label={t('combinedCompatibility.moonSign')} name={west[p.moonSign]} visual={westernVisual(p.moonSign)} /> : null}
              <SignFact label={t('combinedCompatibility.chineseSign')} name={chineseName(p.chineseSign)} visual={chineseVisual(p.chineseSign)} />
            </div>
          ))}
        </div>
      </section>

      {/* The stored dynamics, one panel per system */}
      <div className="grid gap-4 py-4 lg:grid-cols-2">
        {systems
          .filter((s) => s.text)
          .map((s, i, all) => {
            const Icon = s.icon
            return (
              <section
                key={s.key}
                aria-labelledby={`${s.key}-title`}
                className={cn(panelClass, 'p-6 sm:p-8', all.length % 2 === 1 && i === all.length - 1 && 'lg:col-span-2')}
              >
                <h2 id={`${s.key}-title`} className={cn(h3Class, 'flex items-center gap-3')}>
                  <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
                    <Icon className="size-5" />
                  </span>
                  {s.title}
                </h2>
                {s.text?.label ? <p className="mt-5 font-serif text-[1.45rem] font-[450] leading-snug tracking-[-0.01em] text-ink">{s.text.label}</p> : null}
                {s.text?.detail ? <ReadingText className="mt-3 text-[1rem] text-ink-muted">{s.text.detail}</ReadingText> : null}
              </section>
            )
          })}
      </div>

      <ShareNotice>{t('eastWest.shareDisclaimer')}</ShareNotice>

      <CtaPanel
        title={t('eastWest.tryYourOwn')}
        text={t('combinedCompatibility.subtitle')}
        cards={[19, 6, 18]}
        action={
          <ButtonLink href={href(lang, { key: 'combinedCompatibility' })} size="lg" className="group">
            {t('eastWest.startAnalysis')}
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </ButtonLink>
        }
      />
    </>
  )
}
