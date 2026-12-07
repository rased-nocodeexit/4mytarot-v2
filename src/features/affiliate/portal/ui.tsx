/**
 * Server-rendered building blocks of the partner portal (v1 PartnerLayout title block,
 * PartnerGate, StatCard, EmptyState, tables) in the Lumen product language, built on the
 * shared atoms of the logged-in area (src/features/member/ui.tsx).
 */
import { AlertTriangle, Clock, Ticket, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { AppPageHeader, EmptyState as LumenEmptyState, IconTile, Notice, StatCard as LumenStatCard, TONE_GLOW, type Tone } from '@/features/member/ui'
import type { Translator } from '@/i18n/server'
import { cn } from '@/ui/cn'
import type { GateReason } from './format'

export function PortalHeader({ title, description, actions, icon }: { title: string; description?: string; actions?: ReactNode; icon?: LucideIcon }) {
  return <AppPageHeader className="mb-6 sm:mb-8" icon={icon} title={title} subtitle={description} actions={actions} />
}

export function Panel({
  className,
  children,
  title,
  description,
  icon: Icon,
  action,
  tone = 'accent',
}: {
  className?: string
  children: ReactNode
  title?: string
  description?: string
  icon?: LucideIcon
  action?: ReactNode
  tone?: Tone
}) {
  return (
    <section
      className={cn('relative isolate overflow-hidden rounded-3xl bg-surface-raised p-5 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7', className)}
    >
      {title && Icon ? (
        <div aria-hidden className={cn('pointer-events-none absolute -right-16 -top-20 -z-10 size-56 rounded-full blur-3xl', TONE_GLOW[tone])} />
      ) : null}
      {title ? (
        <header className="mb-6 flex flex-wrap items-start gap-4">
          {Icon ? (
            <IconTile tone={tone}>
              <Icon />
            </IconTile>
          ) : null}
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="text-xl text-ink sm:text-2xl">{title}</h2>
            {description ? <p className="mt-1 text-sm leading-relaxed text-ink-muted">{description}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  )
}

export function StatCard({ title, value, icon, hint, tone = 'accent' }: { title: string; value: string; icon: LucideIcon; hint?: string; tone?: Tone }) {
  return <LumenStatCard title={title} value={value} icon={icon} hint={hint} tone={tone} />
}

export function EmptyState({ icon, title, description }: { icon: LucideIcon; title: string; description?: string }) {
  return <LumenEmptyState icon={icon} title={title} description={description} />
}

export function Pill({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1', className)}>
      {children}
    </span>
  )
}

const GATE: Record<GateReason, { icon: LucideIcon; title: string; body: string }> = {
  pending: {
    icon: Clock,
    title: 'partner.gate.pendingTitle',
    body: 'partner.gate.pendingBody',
  },
  rejected: {
    icon: AlertTriangle,
    title: 'partner.gate.rejectedTitle',
    body: 'partner.gate.rejectedBody',
  },
  noCode: {
    icon: Ticket,
    title: 'partner.gate.noCodeTitle',
    body: 'partner.gate.noCodeBody',
  },
}

/** Full-width notice in place of a page's content (v1 PartnerGate). */
export function PartnerGate({ reason, t }: { reason: GateReason; t: Translator['t'] }) {
  const g = GATE[reason]
  return (
    <div className="rounded-3xl bg-surface-raised p-3 shadow-[var(--shadow-card)] ring-1 ring-line">
      <LumenEmptyState icon={g.icon} title={t(g.title)} description={t(g.body)} />
    </div>
  )
}

/** A paused partner keeps reading what is already booked (v1 PartnerPausedBanner). */
export function PausedBanner({ status, t }: { status: string | undefined; t: Translator['t'] }) {
  if (status !== 'paused') return null
  return (
    <Notice status="warning" role="status" className="mb-6">
      <p className="font-bold text-ink">{t('partner.gate.pausedTitle')}</p>
      <p className="text-ink-muted">{t('partner.gate.pausedBody')}</p>
    </Notice>
  )
}

/** Lumen table (recipe "Table"): horizontally scrollable, sunken header row, caption for screen readers. */
export function DataTable({ caption, head, children }: { caption: string; head: { label: string; align?: 'right' }[]; children: ReactNode }) {
  return (
    <div className="relative overflow-x-auto rounded-3xl bg-surface-raised ring-1 ring-line">
      <table className="w-full min-w-[36rem] border-separate border-spacing-0 text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th
                key={h.label}
                scope="col"
                className={cn(
                  'whitespace-nowrap bg-surface-sunken px-3 py-3.5 text-xs font-bold uppercase tracking-wider text-ink-muted first:pl-5 last:pr-5',
                  h.align === 'right' ? 'text-right' : 'text-left',
                )}
              >
                {h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-ink [&_td]:border-t [&_td]:border-line [&_td]:px-3 [&_td]:py-3.5 [&_td:first-child]:pl-5 [&_td:last-child]:pr-5 [&_tr]:transition [&_tr:hover]:bg-surface-sunken/60">
          {children}
        </tbody>
      </table>
    </div>
  )
}
