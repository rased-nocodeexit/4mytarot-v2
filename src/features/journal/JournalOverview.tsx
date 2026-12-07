import 'server-only'
/**
 * Reading-journal row of the dashboard overview: the daily-card streak and the monthly
 * mirror (free: this month's top card and suit; premium: everything, see getMirror).
 */
import { ChevronRight, Flame } from 'lucide-react'
import Link from 'next/link'
import type { ObjectId } from 'mongodb'
import { MemberPanel, PanelTitle } from '@/features/member/ui'
import type { Locale } from '@/routes/locales'
import { href } from '@/routes/registry'
import { getEntitlements } from '@/server/entitlements'
import { JOURNAL_COPY } from './copy'
import { MonthlyMirror } from './MonthlyMirror.client'
import { getMirror, getStreak } from './server'

export async function JournalOverview({ locale, userId }: { locale: Locale; userId: ObjectId }) {
  const c = JOURNAL_COPY[locale].streak
  const [streak, { premium }] = await Promise.all([getStreak(userId), getEntitlements(userId)])
  const mirror = await getMirror(userId, locale, { premium })
  const message = streak.drawnToday ? c.drawnToday : streak.current > 0 ? c.drawToday : c.start

  return (
    <div className="grid grid-cols-1 items-start gap-4 sm:gap-5 xl:grid-cols-3">
      <MemberPanel tone="ember" labelledBy="journal-streak-title" className="flex flex-col">
        <PanelTitle id="journal-streak-title" icon={Flame} tone="ember" className="mb-5">
          {c.title}
        </PanelTitle>
        <dl className="grid grid-cols-2 gap-2 sm:gap-3">
          {[
            [c.current, streak.current],
            [c.best, streak.best],
          ].map(([label, value]) => (
            <div key={String(label)} className="flex flex-col-reverse justify-end gap-1.5 rounded-2xl bg-surface-sunken px-2 py-4 text-center ring-1 ring-line">
              <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
              <dd className="font-serif text-2xl leading-none tabular-nums text-ink sm:text-3xl">{c.days(Number(value))}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">{message}</p>
        <Link
          href={href(locale, { key: 'dailyCard' })}
          className="group mt-2 inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-bold text-accent no-underline"
        >
          {c.cta}
          <ChevronRight className="size-4 transition group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
        </Link>
      </MemberPanel>
      <div className="xl:col-span-2">
        <MonthlyMirror locale={locale} initial={mirror} pricesHref={href(locale, { key: 'prices' })} />
      </div>
    </div>
  )
}
