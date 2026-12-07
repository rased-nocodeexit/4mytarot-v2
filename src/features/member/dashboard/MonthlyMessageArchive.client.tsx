'use client'

/** v1 components/dashboard/MonthlyMessageArchive: earlier monthly messages (premium). */
import { useId, useState } from 'react'
import { CalendarDays, ChevronDown, Loader2 } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { Button } from '@/ui/primitives'
import { TarotCardImage } from '@/ui/TarotCardImage'
import { useArchive, useCardNames } from './data.client'
import { useGate } from './gate'
import { monthDisplay } from './logic'
import type { MonthlyMessageData } from './rows'
import { EmptyBlock, AccentRule, CollapsibleList, LockedTeaser, Panel, PanelHeader, PremiumBadge, Skeleton } from './ui.client'

export function MonthlyMessageArchive({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  const { items, isLoading, hasMore, loadMore } = useArchive<MonthlyMessageData>('monthly-message', locale, gate.premium)
  const cardName = useCardNames(locale)
  const [expanded, setExpanded] = useState<string | null>(null)
  const headingId = useId()

  if (!gate.premium) {
    if (gate.loading) return null
    return (
      <Panel tone="ember" labelledBy={headingId}>
        <PanelHeader
          id={headingId}
          tone="ember"
          icon={<CalendarDays />}
          title={t('monthlyMessage.archiveTitle')}
          badges={<PremiumBadge label="Premium" />}
          subtitle={t('monthlyMessage.archiveDescription')}
        />
        <LockedTeaser
          prompt={t('monthlyMessage.archiveLockedPrompt')}
          cta={t('monthlyMessage.unlockNow')}
          href={gate.pricesHref}
          preview={
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3 rounded-2xl bg-surface-raised p-3 ring-1 ring-line">
                  <div className="h-12 w-8 rounded-md bg-[linear-gradient(160deg,var(--color-uv-400),var(--color-uv-700))]" />
                  <div className="h-12 w-8 rounded-md bg-[linear-gradient(160deg,var(--color-ember-300),var(--color-uv-600))]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-2.5 w-1/3 rounded-full bg-ink/15" />
                    <div className="h-2.5 w-2/3 rounded-full bg-ink/10" />
                  </div>
                </div>
              ))}
            </div>
          }
        />
      </Panel>
    )
  }

  // v1: the first entry is the current month, already shown by MonthlyMessageCard.
  const archive = items.slice(1)
  if (archive.length === 0 && !isLoading) return null

  return (
    <Panel tone="ember" glow={false} labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        tone="ember"
        icon={<CalendarDays />}
        title={t('monthlyMessage.archiveTitle')}
        subtitle={t('monthlyMessage.archiveDescription')}
      />
      {isLoading && archive.length === 0 ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[4.5rem] w-full rounded-2xl" />
          ))}
        </div>
      ) : archive.length === 0 ? (
        <EmptyBlock tone="ember" icon={<CalendarDays />} title={t('monthlyMessage.noArchive')} />
      ) : (
        <div>
          <CollapsibleList
            items={archive}
            render={(msg) => {
              const focus = cardName(msg.focus_card_id)
              const challenge = cardName(msg.challenge_card_id)
              const open = expanded === msg.id
              const panelId = `${headingId}-${msg.id}`
              return (
                <li key={msg.id}>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setExpanded(open ? null : msg.id)}
                    className="group flex w-full items-start justify-between gap-3 rounded-2xl bg-surface-raised p-3 text-left ring-1 ring-line transition hover:-translate-y-px hover:shadow-[var(--shadow-card)] hover:ring-accent/30 aria-expanded:ring-accent/30 sm:p-4"
                  >
                    <span className="flex min-w-0 items-start gap-3">
                      <span className="flex -space-x-2">
                        <span className="w-8">
                          <TarotCardImage
                            cardId={msg.focus_card_id}
                            reversed={msg.focus_card_reversed}
                            alt={focus}
                            sizes="32px"
                            className="rounded-md shadow-[var(--shadow-card)]"
                          />
                        </span>
                        <span className="w-8">
                          <TarotCardImage
                            cardId={msg.challenge_card_id}
                            reversed={msg.challenge_card_reversed}
                            alt={challenge}
                            sizes="32px"
                            className="rounded-md shadow-[var(--shadow-card)]"
                          />
                        </span>
                      </span>
                      <span className="min-w-0 space-y-1">
                        <span className="inline-flex rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold capitalize tabular-nums text-accent">
                          {monthDisplay(msg.month_start, locale)}
                        </span>
                        <span className="block truncate font-serif text-lg text-ink">
                          {focus} & {challenge}
                        </span>
                        {!open ? <span className="line-clamp-2 text-xs leading-relaxed text-ink-muted">{msg.message}</span> : null}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        'mt-1 size-4 shrink-0 text-ink-muted transition-transform group-hover:text-accent motion-reduce:transition-none',
                        open && 'rotate-180',
                      )}
                      aria-hidden
                    />
                  </button>
                  <div id={panelId} hidden={!open} className="mt-2 space-y-4 rounded-2xl bg-surface-sunken p-4 ring-1 ring-line sm:p-5">
                    <div className="space-y-2">
                      <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[hsl(11_75%_38%)] dark:text-ember-300">
                        {t('monthlyMessage.yourMessage')}
                      </p>
                      <AccentRule />
                      <p className="max-w-prose text-sm leading-relaxed text-ink">{msg.message}</p>
                    </div>
                    {msg.focus_advice ? (
                      <div className="rounded-xl bg-surface-raised p-3 ring-1 ring-line">
                        <p className="mb-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent">{t('monthlyMessage.focusAdvice')}</p>
                        <p className="text-xs leading-relaxed text-ink-muted">{msg.focus_advice}</p>
                      </div>
                    ) : null}
                    {msg.challenge_advice ? (
                      <div className="rounded-xl bg-surface-raised p-3 ring-1 ring-line">
                        <p className="mb-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[hsl(11_75%_38%)] dark:text-ember-300">
                          {t('monthlyMessage.challengeAdvice')}
                        </p>
                        <p className="text-xs leading-relaxed text-ink-muted">{msg.challenge_advice}</p>
                      </div>
                    ) : null}
                  </div>
                </li>
              )
            }}
            more={
              hasMore ? (
                <Button variant="ghost" size="sm" onClick={loadMore} disabled={isLoading} className="h-11 w-full text-accent hover:bg-accent-soft">
                  {isLoading ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : null}
                  {t('common.loadMore')}
                </Button>
              ) : null
            }
          />
        </div>
      )}
    </Panel>
  )
}
