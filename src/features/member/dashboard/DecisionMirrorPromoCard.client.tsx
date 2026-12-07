'use client'

/** v1 components/dashboard/DecisionMirrorPromoCard: subscription-only "Decision Mirror" layout. */
import { useId } from 'react'
import { ArrowRight, Eye, Lock, Scale, Sparkles, Zap } from 'lucide-react'
import { useI18n } from '@/i18n/client'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { ButtonLink } from '@/ui/primitives'
import { IconTile, StatusPill } from '../ui'
import { useGate } from './gate'
import { Panel, PanelHeader } from './ui.client'

export function DecisionMirrorPromoCard({ locale }: { locale: Locale }) {
  const { t } = useI18n()
  const gate = useGate(locale)
  // v1 canAccessSubscriptionOnlyLayout: active subscription (trial/monthly/yearly/manual grant), not single purchases.
  const isSubscriber = gate.subscriber
  const headingId = useId()
  const positions = [
    {
      icon: Sparkles,
      label: t('dashboard.decisionMirror.chance'),
      tone: 'success' as const,
    },
    {
      icon: Zap,
      label: t('dashboard.decisionMirror.risk'),
      tone: 'sun' as const,
    },
    {
      icon: Eye,
      label: t('dashboard.decisionMirror.blockade'),
      tone: 'accent' as const,
    },
  ]
  const examples = [t('dashboard.decisionMirror.example1'), t('dashboard.decisionMirror.example2'), t('dashboard.decisionMirror.example3')]

  return (
    <Panel tone="ember" labelledBy={headingId}>
      <PanelHeader
        id={headingId}
        tone="ember"
        icon={isSubscriber ? <Scale /> : <Lock />}
        title={t('dashboard.decisionMirror.title')}
        subtitle={t('dashboard.decisionMirror.subtitle')}
        aside={
          <StatusPill status={isSubscriber ? 'info' : 'neutral'}>
            {isSubscriber ? t('dashboard.decisionMirror.exclusive') : t('dashboard.decisionMirror.subscriptionOnly')}
          </StatusPill>
        }
      />
      <div className="space-y-6">
        <div className="relative">
          <ul className={cn('grid grid-cols-3 gap-2 sm:gap-3', !isSubscriber && 'opacity-60 blur-[2px]')} aria-hidden={!isSubscriber}>
            {positions.map(({ icon: Icon, label, tone }) => (
              <li key={label} className="flex flex-col items-center gap-2.5 rounded-2xl bg-surface-sunken px-2 py-4 text-center ring-1 ring-line">
                <IconTile tone={tone} size="sm">
                  <Icon />
                </IconTile>
                <span className="text-xs font-semibold text-ink">{label}</span>
              </li>
            ))}
          </ul>
          {!isSubscriber ? (
            <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-float)] ring-1 ring-line">
                <Lock className="size-5" />
              </span>
            </div>
          ) : null}
        </div>
        {isSubscriber ? (
          <div className="space-y-3">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted">{t('dashboard.decisionMirror.exampleQuestions')}</p>
            <ul className="max-w-prose space-y-2">
              {examples.map((ex) => (
                <li key={ex} className="flex items-start gap-3 rounded-2xl bg-surface-sunken px-4 py-3 ring-1 ring-line">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-highlight" />
                  <span className="font-serif text-base italic leading-relaxed text-ink">&ldquo;{ex}&rdquo;</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mx-auto max-w-prose text-center text-sm leading-relaxed text-ink-muted">{t('dashboard.decisionMirror.description')}</p>
        )}
        <div className="flex justify-center pt-1">
          {isSubscriber ? (
            <ButtonLink href={gate.readingHref}>
              {t('dashboard.decisionMirror.startNow')}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          ) : (
            <ButtonLink href={gate.pricesHref} variant="ink">
              {t('dashboard.decisionMirror.unlock')}
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          )}
        </div>
      </div>
    </Panel>
  )
}
