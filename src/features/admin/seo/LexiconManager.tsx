'use client'

import { CheckCircle, Clock, Eye, EyeOff, Layers, Pencil, ShieldAlert, Sparkles, Wand2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useMemo, useState, useTransition } from 'react'
import { useI18n } from '@/i18n/client'
import { LOCALES, type Locale } from '@/routes/locales'
import { setPublished } from '../actions/content-policy'
import { PolicyBadges } from '../ui/PolicyControls'
import { Button, SearchInput, Select, Spinner } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { useConfirm } from '../ui/dialog'
import { StatGrid } from '../ui/recipes'
import { Badge, EmptyState, PageHeader, Panel, PanelBody, PanelHeader, StatCard, formatDate } from '../ui/server'
import { toast } from '../ui/toast'
import { useAdminAction, useErrorMessage } from '../ui/useAdminAction'
import { IssueBadges, ProgressBar, PublicLink } from './fields'
import { BulkRunCard } from './lumen'
import { generateLexiconEntry, publishAllLexicon } from './lexicon-actions'
import { LexiconEditor } from './LexiconEditor'
import { CARD_GROUPS, type CardGroup } from './text'
import type { LexiconPageData, LexiconRow } from './types'
import { BULK_STOP_ERRORS, useBulkRun } from './useBulkRun'

const GROUP_KEYS: Record<CardGroup, string> = {
  major: 'admin.lexikon.groupMajor',
  wands: 'admin.lexikon.groupWands',
  cups: 'admin.lexikon.groupCups',
  swords: 'admin.lexikon.groupSwords',
  pentacles: 'admin.lexikon.groupPentacles',
}

type Filter = 'all' | 'published' | 'draft' | 'missing' | 'notReviewed' | 'noindex' | 'issues'

function matches(row: LexiconRow, filter: Filter): boolean {
  const e = row.entry
  switch (filter) {
    case 'published':
      return Boolean(e?.isPublished)
    case 'draft':
      return Boolean(e && !e.isPublished)
    case 'missing':
      return !e
    case 'notReviewed':
      return Boolean(e && !e.reviewedAt)
    case 'noindex':
      return Boolean(e && !e.indexable)
    case 'issues':
      return Boolean(e && e.issues.length > 0)
    default:
      return true
  }
}

/** Port of v1 AdminLexikon (+ editor, index policy and quality hints, new in v2). */
export function LexiconManager({ data }: { data: LexiconPageData }) {
  const { t } = useI18n()
  const router = useRouter()
  const confirm = useConfirm()
  const errorMessage = useErrorMessage()
  const [switching, startSwitch] = useTransition()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null)
  const [generating, setGenerating] = useState<Set<number>>(new Set())
  const bulk = useBulkRun()
  const { lang, rows } = data

  const publish = useAdminAction(setPublished, {
    success: (d) => (d.isPublished ? t('adminv2.seo.lexicon.toastPublished') : t('adminv2.seo.lexicon.toastUnpublished')),
  })
  const publishAll = useAdminAction(publishAllLexicon, { success: t('adminv2.seo.lexicon.toastAllPublished') })

  const stats = useMemo(() => {
    const entries = rows.flatMap((r) => (r.entry ? [r.entry] : []))
    return {
      total: rows.length,
      generated: entries.length,
      published: entries.filter((e) => e.isPublished).length,
      unpublished: entries.filter((e) => !e.isPublished).length,
      notReviewed: entries.filter((e) => !e.reviewedAt).length,
      noindex: entries.filter((e) => !e.indexable).length,
    }
  }, [rows])
  const progress = stats.total > 0 ? (stats.generated / stats.total) * 100 : 0
  const missing = rows.filter((r) => !r.entry)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter(
      (r) =>
        matches(r, filter) &&
        (!q || `${r.cardId} ${r.name} ${r.entry?.cardName ?? ''} ${r.entry?.slug ?? ''}`.toLowerCase().includes(q)),
    )
  }, [rows, query, filter])

  const switchLanguage = (next: Locale) => startSwitch(() => router.replace(`/admin/lexikon/?lang=${next}`, { scroll: false }))

  const generateOne = useCallback(
    async (row: LexiconRow): Promise<string | null> => {
      setGenerating((s) => new Set(s).add(row.cardId))
      let error: string | null = null
      try {
        const r = await generateLexiconEntry({ cardId: row.cardId, lang })
        if (r.ok) toast.success(t('adminv2.seo.lexicon.toastGenerated', { cardId: row.cardId }))
        else error = r.error
      } catch {
        error = 'network'
      }
      setGenerating((s) => {
        const next = new Set(s)
        next.delete(row.cardId)
        return next
      })
      if (error) toast.error(t('admin.common.error'), errorMessage(error))
      return error
    },
    [lang, t, errorMessage],
  )

  const handleGenerate = async (row: LexiconRow) => {
    if (row.entry && !(await confirm({ description: t('adminv2.seo.confirmRegenerate'), confirmLabel: t('admin.common.regenerate') }))) return
    const error = await generateOne(row)
    if (!error) router.refresh()
  }

  const handleBatchGenerate = async () => {
    const result = await bulk.run(
      'generate',
      missing,
      (r) => r.name,
      async (r) => {
        const error = await generateOne(r)
        return !error ? 'ok' : BULK_STOP_ERRORS.has(error) ? 'stop' : 'failed'
      },
      3000,
    )
    router.refresh()
    toast.info(
      t('admin.seoArticles.toastGenerationDoneTitle'),
      `${t('admin.seoArticles.summaryCreated')}: ${result.ok} · ${t('admin.common.error')}: ${result.failed}`,
    )
  }

  const handlePublishAll = async () => {
    if (!(await confirm({ description: t('adminv2.seo.confirmPublishAll', { count: stats.unpublished }), confirmLabel: t('admin.lexikon.publishAll') })))
      return
    await publishAll.run({ lang })
  }

  const busy = bulk.busy || generating.size > 0

  return (
    <>
      <PageHeader
        title={t('admin.lexikon.title')}
        description={t('admin.lexikon.description')}
        actions={
          <>
            <Select
              aria-label={t('admin.common.language')}
              className="w-24 rounded-md"
              value={lang}
              disabled={bulk.busy}
              onChange={(e) => switchLanguage(e.target.value as Locale)}
              options={LOCALES.map((l) => ({ value: l, label: l.toUpperCase() }))}
            />
            <Button variant="primary" onClick={handleBatchGenerate} loading={bulk.busy} disabled={missing.length === 0 || busy}>
              {bulk.busy ? null : <Wand2 aria-hidden />}
              {bulk.busy ? t('admin.common.generating') : `${t('admin.lexikon.generateAllMissing')} (${missing.length})`}
            </Button>
            <Button variant="outline" onClick={handlePublishAll} loading={publishAll.pending} disabled={stats.unpublished === 0 || bulk.busy}>
              {publishAll.pending ? null : <CheckCircle aria-hidden />}
              {t('admin.lexikon.publishAll')} ({stats.unpublished})
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-6" aria-busy={switching || undefined}>
        <StatGrid className="grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          <StatCard label={t('admin.common.total')} value={stats.total} icon={<Layers />} hint={`${t('admin.common.language')}: ${lang.toUpperCase()}`} />
          <StatCard
            label={t('admin.lexikon.generated')}
            value={stats.generated}
            icon={<Sparkles />}
            tone="info"
            visual={<ProgressBar value={progress} label={t('admin.lexikon.progress')} />}
            hint={`${Math.round(progress)}% ${t('admin.lexikon.ofAllCards')}`}
          />
          <StatCard
            label={t('admin.common.published')}
            value={stats.published}
            icon={<CheckCircle />}
            tone="success"
            hint={`${stats.unpublished} ${t('admin.lexikon.draftsOpen')}`}
          />
          <StatCard
            label={t('admin.lexikon.pending')}
            value={stats.total - stats.generated}
            icon={<Clock />}
            tone="warning"
            hint={t('admin.lexikon.notYetGenerated')}
          />
          <StatCard
            label={t('adminv2.policy.notReviewed')}
            value={stats.notReviewed}
            icon={<ShieldAlert />}
            tone="neutral"
            hint={t('adminv2.seo.statNotReviewedHint')}
          />
          <StatCard label={t('adminv2.policy.noindex')} value={stats.noindex} icon={<EyeOff />} tone="neutral" hint={t('adminv2.seo.statNoindexHint')} />
        </StatGrid>

        {bulk.state ? (
          <BulkRunCard
            label={`${t('admin.lexikon.generatingCard')}: ${bulk.state.label}`}
            done={bulk.state.done}
            total={bulk.state.total}
            current={`${t('admin.lexikon.progress')}: ${stats.generated} / ${stats.total}`}
            stopLabel={t('adminv2.seo.stop')}
            onStop={bulk.stop}
          />
        ) : null}

        <Panel>
          <PanelBody className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:py-3">
            <SearchInput
              className="w-full sm:w-80"
              value={query}
              onChange={setQuery}
              label={t('adminv2.seo.searchLexicon')}
              placeholder={t('adminv2.seo.searchLexicon')}
            />
            <Select
              aria-label={t('adminv2.seo.filterLabel')}
              className="sm:w-56"
              value={filter}
              onChange={(e) => setFilter(e.target.value as Filter)}
              options={[
                { value: 'all', label: t('admin.common.all') },
                { value: 'published', label: t('admin.common.published') },
                { value: 'draft', label: t('admin.common.draft') },
                { value: 'missing', label: t('admin.lexikon.missing') },
                { value: 'notReviewed', label: t('adminv2.policy.notReviewed') },
                { value: 'noindex', label: t('adminv2.policy.noindex') },
                { value: 'issues', label: t('adminv2.seo.filterIssues') },
              ]}
            />
            {switching ? <Spinner label={t('admin.common.loading')} /> : null}
            <span
              className="inline-flex h-8 w-fit items-center rounded-md bg-surface-sunken px-3 text-[0.8125rem] font-semibold text-ink-muted tabular-nums ring-1 ring-line sm:ml-auto"
              aria-live="polite"
            >
              {t('adminv2.seo.shownCount', { shown: visible.length, total: rows.length })}
            </span>
          </PanelBody>
        </Panel>

        {visible.length === 0 ? (
          <Panel>
            <EmptyState icon={<Layers />} title={t('adminv2.table.empty')} />
          </Panel>
        ) : (
          CARD_GROUPS.map((group) => {
            const all = rows.filter((r) => r.group === group)
            const groupRows = visible.filter((r) => r.group === group)
            if (groupRows.length === 0) return null
            return (
              <Panel key={group}>
                <PanelHeader
                  title={t(GROUP_KEYS[group])}
                  actions={
                    <span className="flex items-center gap-3">
                      <ProgressBar
                        value={all.length ? (all.filter((r) => r.entry).length / all.length) * 100 : 0}
                        label={t(GROUP_KEYS[group])}
                        className="hidden w-28 sm:block"
                      />
                      <Badge tone="accent" className="tabular-nums">
                        {all.filter((r) => r.entry).length} / {all.length}
                      </Badge>
                    </span>
                  }
                />
                <DataTable
                  caption={t(GROUP_KEYS[group])}
                  rows={groupRows}
                  rowKey={(r) => String(r.cardId)}
                  pageSize={25}
                  dense
                  columns={[
                    {
                      id: 'id',
                      header: t('admin.lexikon.id'),
                      sort: (r) => r.cardId,
                      className: 'w-14 font-mono tabular-nums text-ink-muted',
                      cell: (r) => r.cardId,
                    },
                    {
                      id: 'name',
                      header: t('admin.common.name'),
                      sort: (r) => r.name,
                      cell: (r) => (
                        <span className="flex min-w-0 flex-col">
                          <span className="font-semibold">{r.name}</span>
                          {r.entry ? <span className="truncate font-mono text-xs text-ink-muted">{r.entry.slug}</span> : null}
                        </span>
                      ),
                    },
                    {
                      id: 'status',
                      header: t('admin.common.status'),
                      sort: (r) => (r.entry ? (r.entry.isPublished ? 2 : 1) : 0),
                      cell: (r) =>
                        r.entry ? (
                          <PolicyBadges state={r.entry} />
                        ) : (
                          <Badge className="border border-dashed border-line bg-transparent ring-0">{t('admin.lexikon.missing')}</Badge>
                        ),
                    },
                    {
                      id: 'issues',
                      header: t('adminv2.seo.issues'),
                      sort: (r) => r.entry?.issues.length ?? 0,
                      cell: (r) => (r.entry ? <IssueBadges issues={r.entry.issues} /> : null),
                    },
                    {
                      id: 'updated',
                      header: t('admin.common.updatedAt'),
                      sort: (r) => r.entry?.updatedAt ?? '',
                      className: 'whitespace-nowrap text-ink-muted',
                      cell: (r) => (r.entry ? formatDate(r.entry.updatedAt) : '–'),
                    },
                    {
                      id: 'actions',
                      header: <span className="sr-only">{t('admin.common.actions')}</span>,
                      headerLabel: t('admin.common.actions'),
                      align: 'right',
                      cell: (r) => {
                        const isGenerating = generating.has(r.cardId)
                        if (!r.entry) {
                          return (
                            <Button size="sm" variant="outline" onClick={() => void handleGenerate(r)} loading={isGenerating} disabled={bulk.busy}>
                              {isGenerating ? null : <Sparkles aria-hidden />}
                              {t('admin.common.generate')}
                            </Button>
                          )
                        }
                        const e = r.entry
                        return (
                          <span className="inline-flex gap-0.5">
                            <PublicLink url={e.url} label={`${t('adminv2.seo.openPublic')}: ${r.name}`} />
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`${e.isPublished ? t('admin.common.unpublish') : t('admin.common.publish')}: ${r.name}`}
                              title={e.isPublished ? t('admin.common.unpublish') : t('admin.common.publish')}
                              disabled={publish.pending}
                              onClick={() => void publish.run({ kind: 'lexicon', id: e.id, isPublished: !e.isPublished })}
                            >
                              {e.isPublished ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`${t('admin.common.regenerate')}: ${r.name}`}
                              title={t('admin.common.regenerate')}
                              loading={isGenerating}
                              disabled={bulk.busy}
                              onClick={() => void handleGenerate(r)}
                            >
                              {isGenerating ? null : <Sparkles aria-hidden />}
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`${t('admin.common.edit')}: ${r.name}`}
                              title={t('admin.common.edit')}
                              onClick={() => setEditing({ id: e.id, title: `${r.name} · ${t('admin.common.edit')}` })}
                            >
                              <Pencil aria-hidden />
                            </Button>
                          </span>
                        )
                      },
                    },
                  ]}
                />
              </Panel>
            )
          })
        )}
      </div>

      {editing ? (
        <LexiconEditor
          key={editing.id}
          id={editing.id}
          title={editing.title}
          urlPattern={data.urlPattern}
          rowUpdatedAt={rows.find((r) => r.entry?.id === editing.id)?.entry?.updatedAt ?? ''}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  )
}
