/**
 * Saved readings (v1 MeineLegungenPage): every saved reading with its cards; "Details"
 * expands the card interpretations (one open at a time, content stays in the DOM);
 * delete with confirmation; hint when the subscription has ended. Card texts are
 * resolved on the server, so the browser never loads the translation tables.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { BookOpen, ChevronRight, Crown, Eye, MessageCircleQuestion, Moon, RotateCcw, Sparkles } from 'lucide-react'
import { getDb } from '@/db/client'
import type { SavedReading } from '@/db/schemas/readings'
import { loadCards } from '@/features/cards/server'
import { ReadingNote } from '@/features/journal/ReadingNote.client'
import { DeleteReadingButton } from '@/features/member/DeleteReadingButton.client'
import { ReadingsFilter } from '@/features/member/ReadingsFilter.client'
import { readingDto } from '@/features/member/readings'
import { pickVariant } from '@/features/member/variant'
import { AppPageHeader, EmptyState, formatDateTime, Notice, SkeletonBlock, StatusPill } from '@/features/member/ui'
import { positionLabelKey } from '@/features/reading/logic'
import { getTranslator } from '@/i18n/server'
import { isLocale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { requireUserPage } from '@/server/auth/guards'
import { getEntitlements } from '@/server/entitlements'
import { privateMetadata } from '@/seo/metadata'
import { cn } from '@/ui/cn'
import { ButtonLink } from '@/ui/primitives'
import { connection } from 'next/server'
import { TarotCardImage } from '@/ui/TarotCardImage'

type Props = PageProps<'/[lang]/my-readings'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params
  if (!isLocale(lang)) return {}
  const { t } = await getTranslator(lang)
  return {
    ...privateMetadata(t('myReadings.title')),
    description: t('myReadings.subtitle'),
  }
}

export default async function MyReadingsPage(props: Props) {
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const { t } = await getTranslator(lang)
  return (
    <Suspense
      fallback={
        <div>
          {/* v1 showed "Loading readings…" while the list loads. */}
          <p role="status" className="sr-only">
            {t('myReadings.loading')}
          </p>
          <div aria-hidden className="grid gap-6 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <SkeletonBlock key={i} className="h-96 rounded-3xl" />
            ))}
          </div>
        </div>
      }
    >
      <MyReadings {...props} />
    </Suspense>
  )
}

async function MyReadings(props: Props) {
  // Request-time only (session + DB reads); also keeps the driver's clock reads out of prerendering.
  await connection()
  const { lang } = await props.params
  if (!isLocale(lang)) notFound()
  const locale = lang
  const user = await requireUserPage(locale, href(locale, { key: 'myReadings' }))
  const [{ t, has }, cards, entitlements, rows] = await Promise.all([
    getTranslator(locale),
    loadCards(locale),
    getEntitlements(user._id),
    (await getDb()).collection<SavedReading>('savedReadings').find({ userId: user._id }).sort({ createdAt: -1 }).limit(1000).toArray(),
  ])
  const readings = rows.map(readingDto)
  // Reading journal: the private note and reflection of each reading (owner's rows only).
  const notes = new Map(
    rows.map((r) => [
      r._id.toHexString(),
      { note: r.note ?? null, reflection: r.reflection ?? null, noteUpdatedAt: r.noteUpdatedAt ? r.noteUpdatedAt.toISOString() : null },
    ]),
  )
  const readingHref = href(locale, { key: 'reading' })
  const topicCounts = new Map<string, number>()
  for (const r of readings) topicCounts.set(r.topic, (topicCounts.get(r.topic) ?? 0) + 1)
  const topics = [...topicCounts].map(([topic, count]) => ({ topic, count }))
  // Position names of every layout (scoped per spread for the newer ones); an unknown key (v1 rows) shows as saved.
  const positionName = (position: string, layout: string) => {
    const key = positionLabelKey(position, layout)
    return has(key) ? t(key) : position
  }
  const deleteLabels = {
    title: t('myReadings.deleteTitle'),
    confirm: t('myReadings.deleteConfirm'),
    cancel: t('myReadings.cancel'),
    delete: t('myReadings.delete'),
    deleted: `${t('myReadings.deleted')} – ${t('myReadings.deletedDesc')}`,
    error: t('myReadings.error'),
  }

  return (
    <div className="space-y-6">
      <AppPageHeader
        icon={BookOpen}
        title={t('myReadings.title')}
        subtitle={t('myReadings.subtitle')}
        actions={
          readings.length > 0 ? (
            <>
              <StatusPill status="info" className="h-11 gap-2 px-4 text-sm tabular-nums">
                <BookOpen className="size-4" aria-hidden />
                {readings.length}
              </StatusPill>
              <ButtonLink href={readingHref} variant="ink">
                <Sparkles className="size-4" aria-hidden />
                {t('myReadings.newReading')}
              </ButtonLink>
            </>
          ) : null
        }
      />

      {!entitlements.premium && readings.length > 0 ? (
        <Notice status="warning" role="note" className="p-5">
          <p className="font-serif text-lg text-ink">{t('myReadings.expiredTitle')}</p>
          <p className="mb-4 mt-1.5 text-ink-muted">{t('myReadings.expiredDesc')}</p>
          <ButtonLink href={href(locale, { key: 'prices' })} size="sm" variant="ink" className="h-11">
            <Crown className="size-4" aria-hidden />
            {t('myReadings.expiredCta')}
          </ButtonLink>
        </Notice>
      ) : null}

      {readings.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title={t('myReadings.empty')}
          description={t('myReadings.emptyDesc')}
          action={<ButtonLink href={readingHref}>{t('myReadings.startReading')}</ButtonLink>}
          className="bg-surface-raised"
        />
      ) : (
        <ReadingsFilter label={t('myReadings.title')} allLabel={t('gallery.all')} total={readings.length} topics={topics}>
          <ul className="grid items-start gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {readings.map((reading) => (
              <li
                key={reading.id}
                data-topic={reading.topic}
                className="group overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] hover:ring-accent/30 motion-reduce:hover:translate-y-0 has-[details[open]]:ring-accent/30"
              >
                <div
                  className={cn(
                    'relative isolate flex items-end justify-center gap-2.5 overflow-hidden bg-surface-sunken px-5 pb-5 pt-14',
                    reading.cards.length > 3 && 'gap-1.5 px-4',
                  )}
                >
                  <div aria-hidden className="lumen-aurora pointer-events-none absolute inset-0 -z-10 opacity-60 blur-xl" />
                  <div aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-40" />
                  <div className="absolute right-2.5 top-2.5 z-10 rounded-full bg-surface-raised/85 shadow-[var(--shadow-card)] ring-1 ring-line backdrop-blur">
                    <DeleteReadingButton id={reading.id} labels={deleteLabels} />
                  </div>
                  {reading.cards.map((card, i) => {
                    const name = cards.name(card.cardId)
                    return (
                      <div
                        key={i}
                        className="relative min-w-0 max-w-[7.5rem] flex-1 basis-0 transition duration-300 group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                        title={name}
                      >
                        <TarotCardImage
                          cardId={card.cardId}
                          alt={name}
                          reversed={card.reversed}
                          sizes="(min-width: 768px) 120px, 25vw"
                          className="rounded-xl shadow-[var(--shadow-float)] ring-1 ring-ink/10"
                        />
                        {card.reversed ? (
                          <span
                            className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-surface-raised/90 text-ink shadow-[var(--shadow-card)]"
                            aria-hidden
                          >
                            <RotateCcw className="size-3" />
                          </span>
                        ) : null}
                      </div>
                    )
                  })}
                </div>

                <div className="space-y-3 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status="info">{reading.topic}</StatusPill>
                    {reading.subtopic ? <StatusPill status="neutral">{reading.subtopic}</StatusPill> : null}
                  </div>
                  <h2 className="line-clamp-2 text-xl leading-snug text-ink sm:text-[1.4rem]">
                    &ldquo;{reading.question || t('myReadings.noQuestion')}&rdquo;
                  </h2>
                  <p className="text-xs font-semibold tabular-nums text-ink-muted">
                    <time dateTime={reading.createdAt}>{formatDateTime(locale, reading.createdAt)}</time>
                  </p>
                </div>

                <details name="saved-reading" className="group/d border-t border-line">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3 py-1.5 [&::-webkit-details-marker]:hidden">
                    <span className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-accent transition hover:bg-accent-soft">
                      <Eye className="size-4" aria-hidden />
                      {t('myReadings.details')}
                      <ChevronRight className="size-4 transition-transform group-open/d:rotate-90 motion-reduce:transition-none" aria-hidden />
                    </span>
                  </summary>
                  <div className="space-y-3 border-t border-line bg-surface-sunken/70 p-4 sm:p-5">
                    {reading.cards.map((card, i) => {
                      const tr = cards.card(card.cardId)
                      const text = pickVariant(card.reversed ? tr.reversed : tr.upright, `${reading.id}-${card.cardId}-${card.position}-${card.reversed}`)
                      // Personal interpretation saved with the reading (absent on older readings).
                      const own = reading.interpretation?.cards.find((c) => c.position === card.position) ?? null
                      return (
                        <div key={i} className="flex items-start gap-4 rounded-2xl bg-surface-raised p-3 ring-1 ring-line">
                          <div className="w-14 shrink-0">
                            <TarotCardImage cardId={card.cardId} alt={tr.name} reversed={card.reversed} sizes="64px" className="rounded-lg" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <span className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent">
                                {positionName(card.position, reading.layout)}
                              </span>
                              {card.reversed ? <StatusPill status="neutral">{t('legung.result.reversed')}</StatusPill> : null}
                            </div>
                            <p className="font-serif text-lg text-ink">{tr.name}</p>
                            {own ? (
                              <>
                                <p className="mt-1 text-sm leading-relaxed text-ink">{own.text}</p>
                                <p className="mt-2.5 flex gap-2 border-l-2 border-accent pl-3 font-serif text-[0.95rem] italic leading-snug text-ink">
                                  <MessageCircleQuestion className="mt-1 size-3.5 shrink-0 text-accent" aria-hidden />
                                  <span>
                                    <span className="sr-only">{t('legung.result.personal.reflection')}: </span>
                                    {own.reflection}
                                  </span>
                                </p>
                                <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                                  <span className="font-semibold">{t('legung.result.personal.generalMeaning')}:</span> {text}
                                </p>
                              </>
                            ) : (
                              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{text}</p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                    {reading.interpretation ? (
                      <div className="rounded-2xl bg-surface-raised p-4 ring-1 ring-line">
                        <p className="flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent">
                          <Sparkles className="size-3.5" aria-hidden />
                          {t('legung.result.personal.synthesisTitle')}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink">{reading.interpretation.synthesis}</p>
                        <p className="mt-3 border-l-2 border-accent pl-3 font-serif text-[0.95rem] italic leading-snug text-ink">
                          <span className="sr-only">{t('legung.result.personal.closingTitle')}: </span>
                          {reading.interpretation.closing}
                        </p>
                        {reading.interpretation.notice ? (
                          <p className="mt-3 text-xs leading-relaxed text-ink-muted">{t(`legung.result.personal.notice.${reading.interpretation.notice}`)}</p>
                        ) : null}
                      </div>
                    ) : null}
                    {reading.sunSign ? (
                      <p className="flex items-center gap-2 text-sm text-ink-muted">
                        <Sparkles className="size-4 text-accent" aria-hidden />
                        {t('legung.result.personalizedFor')} {t(`zodiac.${reading.sunSign}`)}
                      </p>
                    ) : null}
                    {reading.moonSign ? (
                      <div className="text-sm text-ink-muted">
                        <p className="flex items-center gap-2">
                          <Moon className="size-4 text-accent" aria-hidden />
                          {t('legung.result.moonSign')}: {t(`zodiac.${reading.moonSign}`)}
                        </p>
                        <p className="mt-1 pl-6 text-xs">{t('legung.result.moonSignTooltip')}</p>
                      </div>
                    ) : null}
                  </div>
                </details>
                <ReadingNote id={reading.id} locale={locale} initial={notes.get(reading.id) ?? { note: null, reflection: null, noteUpdatedAt: null }} />
              </li>
            ))}
          </ul>
        </ReadingsFilter>
      )}
    </div>
  )
}
