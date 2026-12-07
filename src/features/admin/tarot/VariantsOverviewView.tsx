import 'server-only'
import { Crown, Droplets, FileText, Heart, Moon, Sparkles, Star, Target, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { getAdminI18n } from '../server/i18n'
import { StatGrid, TABLE } from '../ui/recipes'
import { Badge, Panel, PanelHeader, PageHeader } from '../ui/server'
import {
  LANGUAGE_FLAGS,
  LANGUAGE_NAMES,
  OVERVIEW_LANGUAGES,
  categoryText,
  computeVariantOverview,
  statusOf,
  type CompletenessStatus,
  type OverviewCategoryId,
} from './coverage'
import { deckCards, loadAllCardTables, loadAllI18nTables } from './server'
import { ProgressBar, STATUS_TEXT, STATUS_TONE, cellToneClass } from './ui'
import { VariantReportButton } from './VariantReportButton'

const ICONS: Record<OverviewCategoryId, ReactNode> = {
  cards: <FileText />,
  summaries: <Sparkles />,
  thematic: <Heart />,
  zodiac: <Star />,
  suits: <Droplets />,
  moon: <Moon />,
  energy: <Zap />,
  premium: <Crown />,
}

/**
 * Port of v1 AdminVariantsOverview. v1 loaded all twelve translation tables into the browser;
 * here every number is computed on the server and only the rendered matrix is sent.
 * Layout: a language KPI strip, then one category × language heatmap (single ultraviolet
 * ramp; every cell prints its percentage, counts and status, so colour is never the only cue).
 */
export async function VariantsOverviewView({ locale }: { locale: Locale }) {
  const { t } = await getAdminI18n(locale)
  const [cardTables, i18nTables] = await Promise.all([loadAllCardTables(), loadAllI18nTables()])
  const deck = deckCards()
  const overview = computeVariantOverview(
    (lang) => deck.map((c) => cardTables[lang](c.id)),
    (lang) => i18nTables[lang],
  )

  const statusLabel: Record<CompletenessStatus, string> = {
    complete: t('admin.variants.statusComplete'),
    partial: t('admin.variants.statusPartial'),
    incomplete: t('admin.variants.statusIncomplete'),
  }
  const statusBadge = (percentage: number) => {
    const s = statusOf(percentage)
    return (
      <Badge dot tone={STATUS_TONE[s]}>
        {statusLabel[s]}
      </Badge>
    )
  }

  return (
    <>
      <PageHeader title={t('admin.variants.title')} description={t('admin.variants.description')} actions={<VariantReportButton />} />

      <div className="flex flex-col gap-6">
        <StatGrid className="grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {OVERVIEW_LANGUAGES.map((lang) => {
            const s = overview.overall[lang]
            const status = statusOf(s.percentage)
            return (
              <div key={lang} className="flex flex-col gap-3 bg-surface-raised p-4 sm:p-5">
                <p className="flex items-center gap-2 text-[0.8125rem] font-semibold text-ink-muted">
                  <span aria-hidden className="text-base leading-none">
                    {LANGUAGE_FLAGS[lang]}
                  </span>
                  {LANGUAGE_NAMES[lang]}
                </p>
                <p className="font-serif text-[2rem] leading-none font-[450] tracking-[-0.02em] text-ink tabular-nums">
                  {s.percentage.toFixed(0)}
                  <span className="ml-0.5 text-lg text-ink-muted">%</span>
                </p>
                <ProgressBar value={s.percentage} label={LANGUAGE_NAMES[lang]} tone={status} className="h-1.5" />
                <p className="text-xs text-ink-muted tabular-nums">
                  <span className={cn('font-semibold', STATUS_TEXT[status])}>{s.withVariants}</span> / {s.total} {t('admin.variants.fields')}
                </p>
              </div>
            )
          })}
        </StatGrid>

        <Panel aria-labelledby="variants-categories">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
            <div className="min-w-0">
              <h2 id="variants-categories" className="font-sans text-[0.95rem] leading-6 font-bold tracking-[-0.01em] text-ink">
                {t('admin.variants.categoriesTitle')}
              </h2>
              <p className="mt-0.5 text-[0.8125rem] text-ink-muted">{t('admin.variants.categoriesDescription')}</p>
            </div>
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-ink-muted">
              {(
                [
                  [100, 'complete'],
                  [60, 'partial'],
                  [10, 'incomplete'],
                ] as const
              ).map(([p, s]) => (
                <li key={s} className="flex items-center gap-1.5">
                  <span className={cn('size-3.5 rounded-lg ring-1 ring-inset', cellToneClass(p))} aria-hidden />
                  {statusLabel[s]}
                </li>
              ))}
            </ul>
          </div>
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, 'min-w-[860px]')}>
              <caption className="sr-only">{t('admin.variants.categoriesTitle')}</caption>
              <thead>
                <tr className={TABLE.headRow}>
                  <th scope="col" className={cn(TABLE.th, 'sticky left-0 z-10 w-[17rem] bg-surface-sunken')}>
                    {t('admin.common.type')}
                  </th>
                  {OVERVIEW_LANGUAGES.map((lang) => (
                    <th key={lang} scope="col" className={cn(TABLE.th, 'text-center')}>
                      <span aria-hidden>{LANGUAGE_FLAGS[lang]}</span> {lang.toUpperCase()}
                      <span className="sr-only"> – {LANGUAGE_NAMES[lang]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {overview.categories.map((category) => {
                  const { name, details } = categoryText(category.id, overview.deckSize, t)
                  return (
                    <tr key={category.id} className={TABLE.row}>
                      <th scope="row" className="sticky left-0 z-10 bg-surface-raised px-4 py-3 text-left align-middle font-normal">
                        <span className="flex items-start gap-3">
                          <span
                            className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent [&_svg]:size-4"
                            aria-hidden
                          >
                            {ICONS[category.id]}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[0.84rem] font-bold text-ink">{name}</span>
                            <span className="mt-0.5 block text-xs leading-snug text-ink-muted">{details}</span>
                          </span>
                        </span>
                      </th>
                      {OVERVIEW_LANGUAGES.map((lang) => {
                        const s = category.stats[lang]
                        const status = statusOf(s.percentage)
                        return (
                          <td
                            key={lang}
                            className="px-2 py-3 text-center align-middle"
                            title={`${name} – ${LANGUAGE_NAMES[lang]}: ${s.percentage.toFixed(0)}% · ${s.withVariants}/${s.total} · Ø ${s.avgVariants.toFixed(1)} ${t('admin.variants.variants')}`}
                          >
                            <span className="flex flex-col items-center gap-1">
                              <span
                                className={cn(
                                  'inline-flex h-8 min-w-16 items-center justify-center rounded-xl px-2.5 text-[0.8125rem] font-bold tabular-nums ring-1 ring-inset',
                                  cellToneClass(s.percentage),
                                )}
                              >
                                {s.percentage.toFixed(0)}%
                                <span className="sr-only"> – {statusLabel[status]}</span>
                              </span>
                              <span className="text-[0.68rem] font-medium text-ink-muted tabular-nums">
                                {s.withVariants}/{s.total}
                                <span className="mx-1 opacity-50">·</span>Ø {s.avgVariants.toFixed(1)}
                              </span>
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Panel>
            <PanelHeader title={t('admin.variants.legend')} />
            <ul className="flex flex-col divide-y divide-line">
              {(
                [
                  [100, 'admin.variants.legendComplete'],
                  [50, 'admin.variants.legendPartial'],
                  [0, 'admin.variants.legendIncomplete'],
                ] as const
              ).map(([p, key]) => (
                <li key={key} className="flex flex-wrap items-center gap-3 px-4 py-3 text-[0.8125rem] sm:px-5">
                  {statusBadge(p)}
                  <span className="text-ink-muted">{t(key)}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <div className="relative isolate overflow-hidden rounded-3xl bg-ink-950 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,hsl(42_80%_61%/0.5),transparent)] blur-2xl"
            />
            <span className="grid size-10 place-items-center rounded-2xl bg-white/10 text-uv-200 ring-1 ring-white/15" aria-hidden>
              <Target className="size-5" />
            </span>
            <h3 className="mt-4 text-2xl text-white">{t('admin.variants.goalTitle')}</h3>
            <p className="mt-2 max-w-prose text-[0.875rem] leading-relaxed text-white/75">{t('admin.variants.goalDescription')}</p>
          </div>
        </div>
      </div>
    </>
  )
}
