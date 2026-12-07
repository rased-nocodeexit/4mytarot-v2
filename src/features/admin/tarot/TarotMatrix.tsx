'use client'

import { AlertCircle, CheckCircle2, Filter, Grid3X3, List, SearchX, XCircle } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Segmented } from '../ui/controls'
import { StatGrid, TABLE } from '../ui/recipes'
import { Badge, EmptyState, Panel, PanelHeader, PageHeader } from '../ui/server'
import { TONE_DOT } from '../ui/tones'
import {
  INTERPRETATION_FIELDS,
  LANGUAGES,
  LANGUAGE_FLAGS,
  SUITS,
  averagePercentage,
  filterMatrix,
  matrixOverall,
  statusOf,
  type CompletenessStatus,
  type MatrixCard,
  type MatrixFilter,
  type Suit,
} from './coverage'
import { debugHref } from './paths'
import { ProgressBar, STATUS_TEXT, STATUS_TONE, cellToneClass } from './ui'

const FIELD_KEYS: Record<(typeof INTERPRETATION_FIELDS)[number], string> = {
  upright: 'admin.tarotDebug.fieldUpright',
  reversed: 'admin.tarotDebug.fieldReversed',
  advice: 'admin.tarotDebug.fieldAdvice',
  loveContext: 'admin.tarotDebug.fieldLove',
  careerContext: 'admin.tarotDebug.fieldCareer',
  spiritualContext: 'admin.tarotDebug.fieldSpiritual',
}

function StatusIcon({ percentage }: { percentage: number }) {
  const status = statusOf(percentage)
  const Icon = status === 'complete' ? CheckCircle2 : status === 'partial' ? AlertCircle : XCircle
  return <Icon className={cn('size-4', STATUS_TEXT[status])} aria-hidden />
}

/** Port of v1 AdminTarotMatrix: variant completeness of every card in every language. */
export function TarotMatrix({ cards }: { cards: MatrixCard[] }) {
  const { t } = useI18n()
  const [filter, setFilter] = useState<MatrixFilter>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [suit, setSuit] = useState<Suit | 'all'>('all')

  const overall = useMemo(() => matrixOverall(cards), [cards])
  const filtered = useMemo(() => filterMatrix(cards, suit, filter), [cards, suit, filter])

  const suitLabels: Record<Suit | 'all', string> = {
    all: t('admin.common.all'),
    major: t('admin.tarotMatrix.suitMajor'),
    wands: t('admin.tarotMatrix.suitWands'),
    cups: t('admin.tarotMatrix.suitCups'),
    swords: t('admin.tarotMatrix.suitSwords'),
    pentacles: t('admin.tarotMatrix.suitPentacles'),
  }
  const statusLabels: Record<CompletenessStatus, string> = {
    complete: t('admin.tarotMatrix.filterComplete'),
    partial: t('admin.tarotMatrix.filterPartial'),
    incomplete: t('admin.tarotMatrix.filterIncomplete'),
  }
  const count = `${filtered.length} / ${cards.length} ${t('admin.tarotMatrix.cards')}`

  const cellTitle = (card: MatrixCard, lang: (typeof LANGUAGES)[number]) => {
    const s = card.languages[lang]
    const fields = INTERPRETATION_FIELDS.map((f) => `${t(FIELD_KEYS[f])}: ${s.fieldCounts[f]}`).join(' · ')
    return `${lang.toUpperCase()} ${s.percentage}% (${s.total}/${s.max}) — ${fields}`
  }

  const legend = (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-ink-muted">
      {(
        [
          [100, t('adminv2.tarot.matrix.legendComplete')],
          [50, t('admin.tarotMatrix.legendPartial')],
          [1, t('admin.tarotMatrix.legendIncomplete')],
          [0, t('admin.tarotMatrix.legendNone')],
        ] as const
      ).map(([p, label]) => (
        <li key={p} className="flex items-center gap-1.5">
          <span className={cn('size-3.5 rounded-lg ring-1 ring-inset', cellToneClass(p))} aria-hidden />
          {label}
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <PageHeader
        title={t('admin.tarotMatrix.title')}
        description={t('admin.tarotMatrix.description')}
        actions={
          <Segmented
            label={t('adminv2.tarot.matrix.view')}
            value={viewMode}
            onChange={setViewMode}
            options={[
              {
                value: 'grid',
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <Grid3X3 className="size-4" aria-hidden /> {t('adminv2.tarot.matrix.viewGrid')}
                  </span>
                ),
              },
              {
                value: 'table',
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <List className="size-4" aria-hidden /> {t('adminv2.tarot.matrix.viewTable')}
                  </span>
                ),
              },
            ]}
          />
        }
      />

      <div className="flex flex-col gap-6">
        <StatGrid className="grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {LANGUAGES.map((lang) => {
            const o = overall[lang]
            return (
              <div key={lang} className="flex flex-col gap-3 bg-surface-raised p-4 sm:p-5">
                <p className="flex items-center gap-2 text-[0.8125rem] font-bold text-ink-muted">
                  <span aria-hidden className="text-base leading-none">
                    {LANGUAGE_FLAGS[lang]}
                  </span>
                  <span className="tracking-[0.08em]">{lang.toUpperCase()}</span>
                </p>
                <p className="font-serif text-[2rem] leading-none font-[450] tracking-[-0.02em] text-ink tabular-nums">
                  {o.avgPercentage}
                  <span className="ml-0.5 text-lg text-ink-muted">%</span>
                </p>
                <ProgressBar
                  value={o.avgPercentage}
                  label={`${lang.toUpperCase()} ${t('admin.tarotDebug.completeness')}`}
                  tone={statusOf(o.avgPercentage)}
                  className="h-1.5"
                />
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-ink-muted tabular-nums">
                  {(['complete', 'partial', 'incomplete'] as const).map((st) => (
                    <span key={st} className="inline-flex items-center gap-1.5" title={statusLabels[st]}>
                      <span aria-hidden className={cn('size-1.5 rounded-full', TONE_DOT[STATUS_TONE[st]])} />
                      <span className="sr-only">{statusLabels[st]}: </span>
                      <span className={STATUS_TEXT[st]}>{o[st]}</span>
                    </span>
                  ))}
                </p>
              </div>
            )
          })}
        </StatGrid>

        <Panel>
          <div className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
            <Segmented
              label={t('adminv2.tarot.matrix.suitFilter')}
              className="rounded-2xl sm:rounded-md"
              value={suit}
              onChange={setSuit}
              options={(['all', ...SUITS] as const).map((s) => ({ value: s, label: suitLabels[s] }))}
            />
            <Segmented
              label={t('admin.common.status')}
              className="rounded-2xl sm:rounded-md"
              value={filter}
              onChange={setFilter}
              options={[
                {
                  value: 'all',
                  label: (
                    <span className="inline-flex items-center gap-1">
                      <Filter className="size-4" aria-hidden /> {t('admin.common.all')}
                    </span>
                  ),
                },
                ...(['complete', 'partial', 'incomplete'] as const).map((s) => ({
                  value: s,
                  label: (
                    <span className="inline-flex items-center gap-1">
                      <StatusIcon percentage={s === 'complete' ? 100 : s === 'partial' ? 50 : 0} /> {statusLabels[s]}
                    </span>
                  ),
                })),
              ]}
            />
            <span
              className="ml-auto inline-flex h-8 items-center rounded-md bg-surface-sunken px-3 text-[0.8125rem] font-semibold text-ink-muted tabular-nums ring-1 ring-line"
              aria-live="polite"
            >
              {count}
            </span>
          </div>
        </Panel>

        {filtered.length === 0 ? (
          <Panel>
            <EmptyState icon={<SearchX />} title={t('admin.tarotMatrix.emptyTitle')} description={t('admin.tarotMatrix.emptyDescription')} />
          </Panel>
        ) : viewMode === 'grid' ? (
          <Panel aria-labelledby="matrix-grid">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
              <div className="min-w-0">
                <h2 id="matrix-grid" className="font-sans text-[0.95rem] leading-6 font-bold tracking-[-0.01em] text-ink">
                  {t('admin.tarotMatrix.gridTitle')}
                </h2>
                <p className="mt-0.5 text-[0.8125rem] text-ink-muted">{t('admin.tarotMatrix.gridDescription')}</p>
              </div>
              {legend}
            </div>
            <ul className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {filtered.map((card) => (
                <li key={card.cardId}>
                  <Link
                    href={debugHref(card.cardId)}
                    className="group flex h-full flex-col gap-3 rounded-2xl bg-surface-raised p-3.5 no-underline ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] hover:ring-accent/40 focus-visible:outline-2"
                  >
                    <span className="flex items-start gap-2.5">
                      <span
                        aria-hidden
                        className="grid h-7 min-w-7 shrink-0 place-items-center rounded-lg bg-surface-sunken px-1.5 font-mono text-[0.7rem] font-bold text-ink-muted ring-1 ring-line tabular-nums"
                      >
                        {card.cardId}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-ink group-hover:text-accent" title={card.cardName}>
                          <span className="sr-only">{card.cardId}. </span>
                          {card.cardName}
                        </span>
                        <span className="block text-xs text-ink-muted">{suitLabels[card.suit]}</span>
                      </span>
                    </span>
                    <span className="grid grid-cols-6 gap-1">
                      {LANGUAGES.map((lang) => {
                        const p = card.languages[lang].percentage
                        return (
                          <span key={lang} className="flex flex-col items-center gap-1">
                            <span className="text-[0.62rem] font-bold tracking-wider text-ink-muted uppercase" aria-hidden>
                              {lang}
                            </span>
                            <span
                              className={cn(
                                'flex h-7 w-full items-center justify-center rounded-lg text-[0.68rem] font-bold tabular-nums ring-1 ring-inset',
                                cellToneClass(p),
                              )}
                              title={cellTitle(card, lang)}
                            >
                              <span className="sr-only">{lang.toUpperCase()}: </span>
                              {p >= 100 ? '✓' : p > 0 ? p : '–'}
                              <span className="sr-only">{p >= 100 ? ' 100%' : p > 0 ? '%' : ' 0%'}</span>
                            </span>
                          </span>
                        )
                      })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        ) : (
          <Panel>
            <PanelHeader title={t('admin.tarotMatrix.tableTitle')} description={count} actions={legend} />
            <div className={TABLE.wrap}>
              <table className={TABLE.table}>
                <caption className="sr-only">{t('admin.tarotMatrix.tableTitle')}</caption>
                <thead>
                  <tr className={TABLE.headRow}>
                    <th scope="col" className={cn(TABLE.th, 'sticky left-0 z-20 w-16 bg-surface-sunken')}>
                      {t('admin.tarotMatrix.columnId')}
                    </th>
                    <th scope="col" className={TABLE.th}>
                      {t('admin.tarotMatrix.columnCard')}
                    </th>
                    <th scope="col" className={TABLE.th}>
                      {t('admin.common.type')}
                    </th>
                    {LANGUAGES.map((lang) => (
                      <th key={lang} scope="col" className={cn(TABLE.th, 'text-center')}>
                        <span aria-hidden>{LANGUAGE_FLAGS[lang]}</span> {lang.toUpperCase()}
                      </th>
                    ))}
                    <th scope="col" className={cn(TABLE.th, 'text-center')}>
                      <abbr title={t('adminv2.tarot.matrix.average')} className="no-underline">
                        Ø
                      </abbr>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((card) => {
                    const avg = Math.round(averagePercentage(card))
                    return (
                      <tr key={card.cardId} className={TABLE.row}>
                        <td className="sticky left-0 z-10 bg-surface-raised px-4 py-2.5 font-mono text-xs text-ink-muted tabular-nums">{card.cardId}</td>
                        <th scope="row" className="px-4 py-2.5 text-left font-semibold whitespace-nowrap">
                          <Link href={debugHref(card.cardId)} className="text-ink no-underline hover:text-accent focus-visible:outline-2">
                            {card.cardName}
                          </Link>
                        </th>
                        <td className="px-4 py-2.5 whitespace-nowrap text-ink-muted">{suitLabels[card.suit]}</td>
                        {LANGUAGES.map((lang) => (
                          <td key={lang} className="px-2 py-2 text-center" title={cellTitle(card, lang)}>
                            <span
                              className={cn(
                                'inline-flex h-7 min-w-14 items-center justify-center rounded-lg px-2 text-xs font-bold tabular-nums ring-1 ring-inset',
                                cellToneClass(card.languages[lang].percentage),
                              )}
                            >
                              {card.languages[lang].percentage}%
                            </span>
                          </td>
                        ))}
                        <td className="px-4 py-2 text-center">
                          <Badge dot tone={STATUS_TONE[statusOf(avg)]} className="tabular-nums">
                            {avg}%
                          </Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
      </div>
    </>
  )
}
