'use client'

/** v1 components/dashboard/WeeklyImpulseArchive: earlier weekly impulses (premium), expandable. */
import { useId, useState } from 'react'
import { Calendar, ChevronDown, Loader2, Moon, RotateCcw, Sparkles, Star, Sun } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import type { PersonalRow } from '../client'
import { errorText } from '../ui'
import { useArchive, useCardNames } from './data.client'
import { useGate } from './gate'
import { weekDisplay } from './logic'
import type { WeeklyImpulseData } from './rows'
import { EmptyBlock, AccentRule, CollapsibleList, LockedTeaser, Panel, PanelHeader, PremiumBadge, SignChips, Skeleton } from './ui.client'
import { IMPULSE_THEMES, themeOf } from './WeeklyImpulseCard.client'

function ImpulseItem({ impulse, name }: { impulse: PersonalRow<WeeklyImpulseData>; name: string }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const id = useId()
  const theme = themeOf(impulse.theme)
  const ThemeIcon = IMPULSE_THEMES[theme].icon
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="group flex w-full items-start justify-between gap-3 rounded-2xl bg-surface-raised p-3 text-left ring-1 ring-line transition hover:-translate-y-px hover:shadow-[var(--shadow-card)] hover:ring-accent/30 aria-expanded:ring-accent/30 sm:p-4"
      >
        <span className="flex min-w-0 items-start gap-4">
          <span className="w-12 shrink-0">
            <TarotCardImage
              cardId={impulse.card_id}
              reversed={impulse.card_reversed}
              alt={name}
              sizes="48px"
              className="rounded-lg shadow-[var(--shadow-card)]"
            />
          </span>
          <span className="flex min-w-0 flex-col gap-1.5">
            <span className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold tabular-nums text-accent">
                <Calendar className="size-3" aria-hidden />
                {weekDisplay(impulse.week_start)}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold',
                  IMPULSE_THEMES[theme].bg,
                  IMPULSE_THEMES[theme].cls,
                )}
              >
                <ThemeIcon className="size-2.5" aria-hidden />
                {t(`weeklyImpulse.theme.${theme}`)}
              </span>
            </span>
            <span className="truncate font-serif text-lg text-ink">
              {name}
              {impulse.card_reversed ? <span className="text-xs text-ink-muted">{` (${t('tarot.reversed')})`}</span> : null}
            </span>
            {!open ? <span className="line-clamp-2 text-xs leading-relaxed text-ink-muted">{impulse.message}</span> : null}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {impulse.sun_sign ? <Sun className="size-3.5 text-[hsl(30_80%_34%)] dark:text-sun-300" aria-hidden /> : null}
          {impulse.moon_sign ? <Moon className="size-3.5 text-accent" aria-hidden /> : null}
          <ChevronDown
            className={cn('mt-1 size-4 text-ink-muted transition-transform group-hover:text-accent motion-reduce:transition-none', open && 'rotate-180')}
            aria-hidden
          />
        </span>
      </button>
      <div id={id} hidden={!open} className="mt-2 space-y-4 rounded-2xl bg-surface-sunken p-4 ring-1 ring-line sm:ml-16 sm:p-5">
        {impulse.sun_sign || impulse.moon_sign ? (
          <div className="flex flex-wrap gap-2">
            <SignChips sun={impulse.sun_sign} moon={impulse.moon_sign} />
          </div>
        ) : null}
        <div className="space-y-2">
          <h4 className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent">{t('weeklyImpulse.yourMessage')}</h4>
          <AccentRule />
          <p className="max-w-prose text-sm leading-relaxed text-ink-muted">{impulse.message}</p>
        </div>
        {impulse.advice ? (
          <div className="rounded-xl bg-surface-raised p-3 ring-1 ring-line">
            <h4 className="mb-1 flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent">
              <Star className="size-3" aria-hidden />
              {t('weeklyImpulse.weeklyAdvice')}
            </h4>
            <p className="text-sm leading-relaxed text-ink-muted">{impulse.advice}</p>
          </div>
        ) : null}
      </div>
    </li>
  )
}

export function WeeklyImpulseArchive({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const { items, isLoading, error, hasMore, loadMore, refresh } = useArchive<WeeklyImpulseData>('weekly-impulse', locale, gate.premium)
  const cardName = useCardNames(locale)
  const headingId = useId()

  if (gate.loading) {
    return (
      <section className="rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7" aria-busy="true">
        <Skeleton className="mb-5 h-10 w-64" />
        <Skeleton className="mb-3 h-[6.5rem] w-full rounded-2xl" />
        <Skeleton className="h-[6.5rem] w-full rounded-2xl" />
      </section>
    )
  }
  if (!gate.premium) {
    return (
      <Panel labelledBy={headingId}>
        <PanelHeader
          id={headingId}
          icon={<Sparkles />}
          title={t('weeklyImpulse.archiveTitle')}
          badges={<PremiumBadge />}
          subtitle={t('weeklyImpulse.archiveDescription')}
        />
        <LockedTeaser
          prompt={t('weeklyImpulse.archiveLockedPrompt')}
          cta={t('weeklyImpulse.unlockNow')}
          href={gate.pricesHref}
          preview={
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4 rounded-2xl bg-surface-raised p-3 ring-1 ring-line">
                  <div className="h-[4.5rem] w-12 rounded-lg bg-[linear-gradient(160deg,var(--color-uv-400),var(--color-uv-700))]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-2.5 w-1/3 rounded-full bg-ink/15" />
                    <div className="h-2.5 w-2/3 rounded-full bg-ink/10" />
                    <div className="h-2.5 w-1/2 rounded-full bg-ink/10" />
                  </div>
                </div>
              ))}
            </div>
          }
        />
      </Panel>
    )
  }

  return (
    <Panel glow={false} labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        icon={<Sparkles />}
        title={t('weeklyImpulse.archiveTitle')}
        subtitle={t('weeklyImpulse.archiveDescription')}
        aside={
          <Button
            variant="ghost"
            size="sm"
            onClick={refresh}
            disabled={isLoading}
            aria-label={t('common.refresh')}
            className="size-11 px-0 text-ink-muted hover:text-accent"
          >
            <RotateCcw className={cn('size-4', isLoading && 'animate-spin motion-reduce:animate-none')} aria-hidden />
          </Button>
        }
      />
      {error ? (
        <p role="alert" className={cn('mb-4 text-sm font-medium', errorText)}>
          {error}
        </p>
      ) : null}
      {items.length === 0 && !isLoading ? (
        <EmptyBlock icon={<Sparkles />} title={t('weeklyImpulse.noArchive')} />
      ) : (
        <>
          <CollapsibleList
            items={items}
            render={(impulse) => <ImpulseItem key={impulse.id} impulse={impulse} name={cardName(impulse.card_id)} />}
            more={
              hasMore ? (
                <div className="text-center">
                  <Button variant="secondary" size="sm" className="h-11" onClick={loadMore} disabled={isLoading}>
                    {isLoading ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                    {t('common.loadMore')}
                  </Button>
                </div>
              ) : null
            }
          />
          {isLoading && items.length === 0 ? <Skeleton className="h-[6.5rem] w-full rounded-2xl" /> : null}
        </>
      )}
    </Panel>
  )
}
