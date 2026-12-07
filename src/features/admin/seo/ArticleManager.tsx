'use client'

import {
  Briefcase,
  CheckCircle,
  Clock,
  EyeOff,
  FileText,
  Filter as FilterIcon,
  Gauge,
  Heart,
  HelpCircle,
  Layers,
  Pencil,
  Play,
  Puzzle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useCallback, useMemo, useState, useTransition } from 'react'
import { useI18n } from '@/i18n/client'
import { LOCALES, type Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { setPublished } from '../actions/content-policy'
import type { ActionResult } from '../types'
import { PolicyBadges } from '../ui/PolicyControls'
import { Button, SearchInput, Select, Spinner } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { useConfirm } from '../ui/dialog'
import { StatGrid, TABLE } from '../ui/recipes'
import { Badge, EmptyState, PageHeader, Panel, PanelBody, PanelHeader, StatCard, formatDate } from '../ui/server'
import { TONE_RING, TONE_TEXT } from '../ui/tones'
import { toast } from '../ui/toast'
import { useAdminAction, useErrorMessage } from '../ui/useAdminAction'
import { generateCardArticle, publishAllArticles, updateArticleModules } from './article-actions'
import { ArticleEditor } from './ArticleEditor'
import { IssueBadges, ProgressBar, PublicLink } from './fields'
import { cellToneClass } from '../tarot/ui'
import { BulkRunCard } from './lumen'
import type { ArticleContext } from './slug'
import type { ArticlePageData, ArticleRow } from './types'
import { BULK_STOP_ERRORS, useBulkRun } from './useBulkRun'

const CONTEXTS: ArticleContext[] = ['love', 'career', 'spirituality', 'decision']
const CONTEXT_KEYS: Record<ArticleContext, string> = {
  love: 'admin.seoArticles.contextLove',
  career: 'admin.seoArticles.contextCareer',
  spirituality: 'admin.seoArticles.contextSpirituality',
  decision: 'admin.seoArticles.contextDecision',
}
const CONTEXT_ICONS = { love: Heart, career: Briefcase, spirituality: Sparkles, decision: HelpCircle }

type Filter = 'all' | 'published' | 'draft' | 'missing' | 'modules' | 'notReviewed' | 'noindex' | 'issues'
type Failed = { id: string; name: string; error: string }

function matches(row: ArticleRow, filter: Filter): boolean {
  const a = row.article
  switch (filter) {
    case 'published':
      return Boolean(a?.isPublished)
    case 'draft':
      return Boolean(a && !a.isPublished)
    case 'missing':
      return !a
    case 'modules':
      return Boolean(a?.missingModules)
    case 'notReviewed':
      return Boolean(a && !a.reviewedAt)
    case 'noindex':
      return Boolean(a && !a.indexable)
    case 'issues':
      return Boolean(a && a.issues.length > 0)
    default:
      return true
  }
}

async function call<I, R>(action: (input: I) => Promise<ActionResult<R>>, input: I): Promise<ActionResult<R>> {
  try {
    return await action(input)
  } catch {
    return { ok: false, error: 'network' }
  }
}

/** Port of v1 AdminSeoArticles (+ coverage matrix, editor, index policy, quality hints). */
export function ArticleManager({ data }: { data: ArticlePageData }) {
  const { t } = useI18n()
  const router = useRouter()
  const confirm = useConfirm()
  const errorMessage = useErrorMessage()
  const [switching, startSwitch] = useTransition()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null)
  const [single, setSingle] = useState<number | null>(null)
  const [failed, setFailed] = useState<Failed[]>([])
  const bulk = useBulkRun()
  const { lang, context, rows } = data
  const contextLabel = (c: ArticleContext) => t(CONTEXT_KEYS[c])

  const publish = useAdminAction(setPublished, { success: t('admin.seoArticles.toastStatusUpdated') })
  const publishAll = useAdminAction(publishAllArticles, { success: t('admin.seoArticles.toastAllPublished') })

  const articles = useMemo(() => rows.flatMap((r) => (r.article ? [{ row: r, a: r.article }] : [])), [rows])
  const stats = useMemo(() => {
    const generated = articles.length
    const published = articles.filter((x) => x.a.isPublished).length
    return {
      totalCards: rows.length,
      generated,
      published,
      pending: generated - published,
      missing: rows.length - generated,
      missingModules: articles.filter((x) => x.a.missingModules).length,
      notReviewed: articles.filter((x) => !x.a.reviewedAt).length,
      noindex: articles.filter((x) => !x.a.indexable).length,
      progress: rows.length ? (generated / rows.length) * 100 : 0,
    }
  }, [articles, rows])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter(
      (r) =>
        matches(r, filter) &&
        (!q || `${r.cardId} ${r.name} ${r.article?.title ?? ''} ${r.article?.slug ?? ''}`.toLowerCase().includes(q)),
    )
  }, [rows, query, filter])

  const navigate = (nextLang: Locale, nextContext: ArticleContext) =>
    startSwitch(() => router.replace(`/admin/seo-articles/?lang=${nextLang}&context=${nextContext}`, { scroll: false }))

  const generate = useCallback((cardId: number) => call(generateCardArticle, { cardId, lang, context }), [lang, context])

  // ── single actions ──
  const regenerateOne = async (row: ArticleRow) => {
    if (row.article && !(await confirm({ description: t('adminv2.seo.confirmRegenerate'), confirmLabel: t('admin.common.regenerate') }))) return
    setSingle(row.cardId)
    const r = await generate(row.cardId)
    setSingle(null)
    if (r.ok) {
      toast.success(t('admin.seoArticles.toastRegeneratedTitle'), t('admin.seoArticles.toastRegeneratedDescription'))
      router.refresh()
    } else toast.error(t('admin.seoArticles.toastRegenerateErrorTitle'), errorMessage(r.error))
  }

  // ── bulk actions (v1: sequential, pause between requests) ──
  const handleBatchGenerate = async () => {
    const missing = rows.filter((r) => !r.article)
    if (missing.length === 0) {
      toast.info(t('admin.seoArticles.toastAllArticlesExistTitle'), t('admin.seoArticles.toastAllArticlesExistDescription'))
      return
    }
    const list: Failed[] = []
    const result = await bulk.run(
      'generate',
      missing,
      (r) => r.name,
      async (r) => {
        const res = await generate(r.cardId)
        if (res.ok) return 'ok'
        list.push({ id: `${lang}:${context}:${r.cardId}`, name: r.name, error: errorMessage(res.error) })
        if (BULK_STOP_ERRORS.has(res.error)) {
          toast.error(t('admin.seoArticles.toastRateLimitTitle'), `${errorMessage(res.error)} ${t('admin.seoArticles.toastRateLimitDescription')}`)
          return 'stop'
        }
        return 'failed'
      },
      2000,
    )
    setFailed(list)
    router.refresh()
    toast.info(
      t('admin.seoArticles.toastGenerationDoneTitle'),
      `${t('admin.seoArticles.summaryCreated')}: ${result.ok} · ${t('admin.common.error')}: ${result.failed}`,
    )
  }

  const handleBulkRegenerate = async () => {
    if (articles.length === 0) {
      toast.error(t('admin.seoArticles.toastNoArticlesTitle'), t('admin.seoArticles.toastNoArticlesDescription'))
      return
    }
    if (!(await confirm({ description: t('adminv2.seo.confirmBulkRegenerate', { count: articles.length }), confirmLabel: t('admin.seoArticles.regenerateAll') })))
      return
    const list: Failed[] = []
    const result = await bulk.run(
      'regenerate',
      articles,
      (x) => x.a.cardName,
      async (x) => {
        const res = await generate(x.row.cardId)
        if (res.ok) return 'ok'
        list.push({ id: x.a.id, name: x.a.cardName, error: errorMessage(res.error) })
        // v1 stopped on rate limits and AI errors
        if (BULK_STOP_ERRORS.has(res.error) || res.error === 'ai_failed') {
          toast.error(t('admin.seoArticles.toastRateLimitAiTitle'), `${errorMessage(res.error)} ${t('admin.seoArticles.toastRateLimitDescription')}`)
          return 'stop'
        }
        return 'failed'
      },
      3000,
    )
    setFailed(list)
    router.refresh()
    toast.info(
      t('admin.seoArticles.toastBulkRegenerationDoneTitle'),
      `${t('admin.seoArticles.summaryUpdated')}: ${result.ok} · ${t('admin.common.error')}: ${result.failed}`,
    )
  }

  const handleUpdateModules = async () => {
    const targets = articles.filter((x) => x.a.missingModules)
    if (targets.length === 0) {
      toast.info(t('admin.seoArticles.toastAllModulesExistTitle'), t('admin.seoArticles.toastAllModulesExistDescription'))
      return
    }
    setFailed([])
    const list: Failed[] = []
    const result = await bulk.run(
      'modules',
      targets,
      (x) => x.a.cardName,
      async (x, i) => {
        const res = await call(updateArticleModules, { id: x.a.id })
        if (res.ok) return 'ok'
        const msg = errorMessage(res.error)
        list.push({ id: x.a.id, name: x.a.cardName, error: msg })
        toast.error(`${t('admin.common.error')}: ${x.a.cardName}`, msg.slice(0, 100))
        if (BULK_STOP_ERRORS.has(res.error)) {
          toast.error(
            t('admin.seoArticles.toastRateLimitTitle'),
            `${t('admin.seoArticles.stoppedAt')}: ${i + 1}/${targets.length} · ${t('admin.seoArticles.continueLater')}`,
          )
          return 'stop'
        }
        return 'failed'
      },
      4000,
    )
    setFailed(list)
    if (list.length > 0) console.log('[SEO-Modules] Failed articles for retry:', list.map((f) => f.id))
    router.refresh()
    const summary = `${t('admin.common.success')}: ${result.ok} · ${t('admin.seoArticles.summaryFailed')}: ${result.failed}${
      list.length > 0 ? ` · ${t('admin.seoArticles.summaryIdsLogged')}` : ''
    }`
    if (result.failed > 0) toast.error(t('admin.seoArticles.toastModulesDoneTitle'), summary)
    else toast.success(t('admin.seoArticles.toastModulesDoneTitle'), summary)
  }

  const handlePublishAll = async () => {
    if (!(await confirm({ description: t('adminv2.seo.confirmPublishAll', { count: stats.pending }), confirmLabel: t('admin.seoArticles.publishAll') })))
      return
    await publishAll.run({ lang, context })
  }

  const copyIds = async () => {
    try {
      await navigator.clipboard.writeText(failed.map((f) => f.id).join('\n'))
      toast.success(t('admin.seoArticles.toastIdsCopiedTitle'), `${t('admin.seoArticles.toastIdsCopiedDescription')}: ${failed.length}`)
    } catch {
      toast.error(t('admin.common.error'))
    }
  }

  const running = bulk.state?.kind
  const busy = bulk.busy || single !== null
  const runningLabel =
    running === 'modules'
      ? t('admin.seoArticles.moduleUpdateRunning')
      : running === 'regenerate'
        ? t('admin.seoArticles.regenerationRunning')
        : t('admin.seoArticles.generationRunning')
  const matrixFor = (l: Locale, c: ArticleContext) => data.matrix.find((m) => m.lang === l && m.context === c)

  return (
    <>
      <PageHeader
        title={t('admin.seoArticles.pageTitle')}
        description={t('admin.seoArticles.pageDescription')}
      />

      <div className="flex flex-col gap-6" aria-busy={switching || undefined}>
        <Panel>
          <PanelBody className="flex flex-wrap items-center gap-2.5 py-3 sm:py-3">
            <span className="mr-1 flex items-center gap-2 text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">
              <FilterIcon className="size-3.5" aria-hidden />
              {t('admin.seoArticles.filter')}
            </span>
            <Select
              aria-label={t('admin.common.language')}
              className="w-28 rounded-md"
              value={lang}
              disabled={bulk.busy}
              onChange={(e) => navigate(e.target.value as Locale, context)}
              options={LOCALES.map((l) => ({ value: l, label: l.toUpperCase() }))}
            />
            <Select
              aria-label={t('admin.seoArticles.context')}
              className="w-48 rounded-md"
              value={context}
              disabled={bulk.busy}
              onChange={(e) => navigate(lang, e.target.value as ArticleContext)}
              options={CONTEXTS.map((c) => ({ value: c, label: contextLabel(c) }))}
            />
            {switching ? <Spinner label={t('admin.common.loading')} /> : null}
            <span className="ml-auto hidden items-center gap-2 rounded-md bg-accent-soft px-3 py-1.5 text-xs font-bold text-accent ring-1 ring-accent/20 sm:inline-flex">
              {(() => {
                const Icon = CONTEXT_ICONS[context] ?? FileText
                return <Icon className="size-3.5" aria-hidden />
              })()}
              {contextLabel(context)} · {lang.toUpperCase()}
            </span>
          </PanelBody>
          <div className="flex flex-wrap items-center gap-2 border-t border-line bg-surface-sunken/30 px-4 py-3 sm:px-5">
            <Button variant="primary" onClick={handleBatchGenerate} loading={running === 'generate'} disabled={busy || stats.missing === 0}>
              {running === 'generate' ? null : <Play aria-hidden />}
              {running === 'generate'
                ? `${t('admin.seoArticles.generatingCard')}: ${bulk.state?.label}`
                : `${t('admin.seoArticles.generateMissing')} (${stats.missing})`}
            </Button>
            <Button variant="outline" onClick={handleBulkRegenerate} loading={running === 'regenerate'} disabled={busy || stats.generated === 0}>
              {running === 'regenerate' ? null : <RotateCcw aria-hidden />}
              {running === 'regenerate'
                ? `${t('admin.seoArticles.regeneratingCard')}: ${bulk.state?.label}`
                : `${t('admin.seoArticles.regenerateAll')} (${stats.generated})`}
            </Button>
            <Button variant="secondary" onClick={handleUpdateModules} loading={running === 'modules'} disabled={busy || stats.missingModules === 0}>
              {running === 'modules' ? null : <Puzzle aria-hidden />}
              {running === 'modules'
                ? `${t('admin.seoArticles.updatingModulesCard')}: ${bulk.state?.label}`
                : `${t('admin.seoArticles.updateModules')} (${stats.missingModules})`}
            </Button>
            <Button variant="outline" onClick={handlePublishAll} loading={publishAll.pending} disabled={busy || stats.pending === 0}>
              {publishAll.pending ? null : <CheckCircle aria-hidden />}
              {t('admin.seoArticles.publishAll')} ({stats.pending})
            </Button>
          </div>
        </Panel>

        <StatGrid className="grid-cols-2 md:grid-cols-4 2xl:grid-cols-7">
          <StatCard label={t('admin.common.total')} value={stats.totalCards} icon={<Layers />} tone="neutral" hint={t('admin.seoArticles.statTotalHint')} />
          <StatCard
            label={t('admin.seoArticles.statGenerated')}
            value={stats.generated}
            icon={<Sparkles />}
            tone="info"
            hint={`${t('admin.seoArticles.statGeneratedHint')}: ${Math.round(stats.progress)}%`}
          />
          <StatCard
            label={t('admin.common.published')}
            value={stats.published}
            icon={<CheckCircle />}
            tone="success"
            hint={`${t('admin.seoArticles.statPublishedHint')}: ${stats.generated}`}
          />
          <StatCard label={t('admin.seoArticles.statPending')} value={stats.missing} icon={<Clock />} tone="warning" hint={t('admin.seoArticles.statPendingHint')} />
          <StatCard
            label={t('admin.seoArticles.statMissingModules')}
            value={stats.missingModules}
            icon={<Puzzle />}
            tone="accent"
            hint={t('admin.seoArticles.statMissingModulesHint')}
          />
          <StatCard label={t('adminv2.policy.notReviewed')} value={stats.notReviewed} icon={<ShieldAlert />} tone="neutral" hint={t('adminv2.seo.statNotReviewedHint')} />
          <StatCard label={t('adminv2.policy.noindex')} value={stats.noindex} icon={<EyeOff />} tone="neutral" hint={t('adminv2.seo.statNoindexHint')} />
        </StatGrid>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_22rem]">
          <Panel>
            <PanelHeader title={t('adminv2.seo.matrix.title')} description={t('adminv2.seo.matrix.description')} />
            <div className={TABLE.wrap}>
              <table className={cn(TABLE.table, 'border-separate border-spacing-1.5 px-2.5 py-1.5')}>
                <caption className="sr-only">{t('adminv2.seo.matrix.title')}</caption>
                <thead>
                  <tr>
                    <th scope="col" className={cn(TABLE.th, 'w-14 px-2')}>
                      {t('admin.common.language')}
                    </th>
                    {CONTEXTS.map((c) => {
                      const Icon = CONTEXT_ICONS[c]
                      return (
                        <th key={c} scope="col" className={cn(TABLE.th, 'px-2')}>
                          <span className="inline-flex items-center gap-1.5">
                            <Icon className="size-3.5" aria-hidden />
                            {contextLabel(c)}
                          </span>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {LOCALES.map((l) => (
                    <tr key={l}>
                      <th scope="row" className="px-2 text-left font-mono text-xs font-bold text-ink-muted">
                        {l.toUpperCase()}
                      </th>
                      {CONTEXTS.map((c) => {
                        const cell = matrixFor(l, c)
                        const active = l === lang && c === context
                        const total = cell?.total ?? 0
                        return (
                          <td key={c} className="p-0">
                            <button
                              type="button"
                              disabled={bulk.busy}
                              aria-current={active || undefined}
                              aria-label={t('adminv2.seo.matrix.cellLabel', {
                                lang: l.toUpperCase(),
                                context: contextLabel(c),
                                total,
                                published: cell?.published ?? 0,
                                indexable: cell?.indexable ?? 0,
                                reviewed: cell?.reviewed ?? 0,
                                modules: cell?.missingModules ?? 0,
                              })}
                              onClick={() => navigate(l, c)}
                              className={cn(
                                'flex min-h-11 w-full min-w-[8rem] cursor-pointer flex-col items-start justify-center rounded-xl px-3 py-1.5 text-left tabular-nums ring-1 ring-inset transition duration-150',
                                'hover:-translate-y-px hover:shadow-[var(--shadow-card)] focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-60',
                                cellToneClass((total / 78) * 100),
                                active && 'outline-2 outline-offset-2 outline-accent',
                              )}
                            >
                              <span className="text-[0.8125rem] font-bold">{total}/78</span>
                              <span className="text-[0.68rem] font-medium opacity-80" aria-hidden>
                                {cell?.indexable ?? 0} idx · {cell?.reviewed ?? 0} ✓{cell?.missingModules ? ` · ${cell.missingModules} mod` : ''}
                              </span>
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-line px-4 py-2.5 text-xs text-ink-muted sm:px-5">{t('adminv2.seo.matrix.legend')}</p>
          </Panel>

          <Panel className="2xl:sticky 2xl:top-24">
            <PanelHeader
              title={
                <span className="inline-flex items-center gap-2">
                  <Gauge className="size-4 text-accent" aria-hidden />
                  {t('admin.seoArticles.coverageTitle')}
                </span>
              }
              description={`${contextLabel(context)} · ${lang.toUpperCase()}`}
            />
            <PanelBody className="flex flex-col gap-4">
              <div>
                <p className="font-serif text-[2.4rem] leading-none font-[450] tracking-[-0.02em] text-ink tabular-nums">
                  {Math.round(stats.progress)}
                  <span className="ml-0.5 text-xl text-ink-muted">%</span>
                </p>
                <p className="mt-2 text-[0.8125rem] text-ink-muted">
                  {t('admin.seoArticles.coverageCardsGenerated')}: <span className="font-semibold text-ink">{stats.generated}</span> / {stats.totalCards}
                </p>
              </div>
              <ProgressBar value={stats.progress} label={t('admin.seoArticles.coverageTitle')} />
              {bulk.state ? (
                <BulkRunCard
                  label={runningLabel}
                  done={bulk.state.done}
                  total={bulk.state.total}
                  current={`${t('admin.seoArticles.currentCard')}: ${bulk.state.label}`}
                  stopLabel={t('adminv2.seo.stop')}
                  onStop={bulk.stop}
                />
              ) : null}
            </PanelBody>
          </Panel>
        </div>

        {failed.length > 0 && !bulk.busy ? (
          <Panel className={TONE_RING.danger}>
            <PanelHeader
              title={
                <span className={cn('inline-flex items-center gap-2', TONE_TEXT.danger)}>
                  <XCircle className="size-4" aria-hidden />
                  {t('admin.seoArticles.failedArticles')} ({failed.length})
                </span>
              }
              actions={
                <Button size="sm" variant="outline" onClick={() => void copyIds()}>
                  {t('admin.seoArticles.copyIds')}
                </Button>
              }
            />
            <ul className="max-h-48 divide-y divide-line overflow-y-auto px-4 py-1 text-[0.8125rem] sm:px-5">
              {failed.map((f) => (
                <li key={f.id} className="flex items-start justify-between gap-3 py-1.5">
                  <span className="font-medium">{f.name}</span>
                  <span className="max-w-[60%] truncate text-xs text-ink-muted" title={f.error}>
                    {f.error}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}

        <Panel>
          <PanelHeader
            title={
              <span className="inline-flex items-center gap-2">
                <FileText className="size-4 text-accent" aria-hidden />
                {t('admin.seoArticles.articles')} ({stats.generated})
              </span>
            }
            description={t('admin.seoArticles.articlesDescription')}
          />
          {stats.generated === 0 && filter === 'all' && !query ? (
            <EmptyState icon={<FileText />} title={t('admin.seoArticles.emptyTitle')} description={t('admin.seoArticles.emptyDescription')} />
          ) : (
            <DataTable
              caption={t('admin.seoArticles.articles')}
              rows={visible}
              rowKey={(r) => String(r.cardId)}
              pageSize={25}
              dense
              toolbar={
                <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
                  <SearchInput
                    className="w-full sm:w-72"
                    value={query}
                    onChange={setQuery}
                    label={t('adminv2.seo.searchArticles')}
                    placeholder={t('adminv2.seo.searchArticles')}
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
                      { value: 'modules', label: t('admin.seoArticles.statMissingModules') },
                      { value: 'notReviewed', label: t('adminv2.policy.notReviewed') },
                      { value: 'noindex', label: t('adminv2.policy.noindex') },
                      { value: 'issues', label: t('adminv2.seo.filterIssues') },
                    ]}
                  />
                  <span className="text-[0.8125rem] text-ink-muted sm:ml-auto" aria-live="polite">
                    {t('adminv2.seo.shownCount', { shown: visible.length, total: rows.length })}
                  </span>
                </div>
              }
              columns={[
                {
                  id: 'card',
                  header: t('admin.seoArticles.tableCard'),
                  sort: (r) => r.cardId,
                  cell: (r) => {
                    const Icon = CONTEXT_ICONS[context] ?? FileText
                    return (
                      <span className="flex items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <span className="flex min-w-0 flex-col">
                          <span className="font-semibold whitespace-nowrap">{r.name}</span>
                          <span className="font-mono text-xs text-ink-muted tabular-nums">#{r.cardId}</span>
                        </span>
                      </span>
                    )
                  },
                },
                {
                  id: 'title',
                  header: t('admin.common.title'),
                  sort: (r) => r.article?.title ?? '',
                  cell: (r) =>
                    r.article ? (
                      <span className="flex max-w-[17rem] min-w-0 flex-col xl:max-w-sm">
                        <span className="truncate font-medium text-ink" title={r.article.title}>
                          {r.article.title}
                        </span>
                        <span className="truncate font-mono text-xs text-ink-muted">{r.article.slug}</span>
                      </span>
                    ) : null,
                },
                {
                  id: 'status',
                  header: t('admin.common.status'),
                  sort: (r) => (r.article ? (r.article.isPublished ? 2 : 1) : 0),
                  cell: (r) =>
                    r.article ? (
                      <PolicyBadges state={r.article} />
                    ) : (
                      <Badge className="border border-dashed border-line bg-transparent ring-0">{t('admin.lexikon.missing')}</Badge>
                    ),
                },
                {
                  id: 'issues',
                  header: t('adminv2.seo.issues'),
                  sort: (r) => r.article?.issues.length ?? 0,
                  cell: (r) =>
                    r.article ? (
                      <span className="flex flex-col gap-1">
                        <span className="text-xs text-ink-muted tabular-nums">{t('adminv2.seo.field.wordCount', { count: r.article.words })}</span>
                        <IssueBadges issues={r.article.issues} />
                      </span>
                    ) : null,
                },
                {
                  id: 'updated',
                  header: t('admin.common.updatedAt'),
                  sort: (r) => r.article?.updatedAt ?? '',
                  className: 'whitespace-nowrap text-ink-muted',
                  cell: (r) => (r.article ? formatDate(r.article.updatedAt) : '–'),
                },
                {
                  id: 'actions',
                  header: <span className="sr-only">{t('admin.common.actions')}</span>,
                  headerLabel: t('admin.common.actions'),
                  align: 'right',
                  cell: (r) => {
                    const pending = single === r.cardId
                    if (!r.article) {
                      return (
                        <Button size="sm" variant="outline" loading={pending} disabled={busy && !pending} onClick={() => void regenerateOne(r)}>
                          {pending ? null : <Sparkles aria-hidden />}
                          {t('admin.common.generate')}
                        </Button>
                      )
                    }
                    const a = r.article
                    return (
                      <span className="inline-flex gap-0.5">
                        <Button
                          size="icon"
                          variant="ghost"
                          title={a.isPublished ? t('admin.common.unpublish') : t('admin.common.publish')}
                          aria-label={`${a.isPublished ? t('admin.common.unpublish') : t('admin.common.publish')}: ${r.name}`}
                          disabled={publish.pending}
                          onClick={() => void publish.run({ kind: 'cardArticle', id: a.id, isPublished: !a.isPublished })}
                        >
                          {a.isPublished ? <XCircle aria-hidden /> : <CheckCircle aria-hidden />}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title={t('admin.seoArticles.regenerateWithModules')}
                          aria-label={`${t('admin.seoArticles.regenerateWithModules')}: ${r.name}`}
                          loading={pending}
                          disabled={busy && !pending}
                          onClick={() => void regenerateOne(r)}
                        >
                          {pending ? null : <RotateCcw aria-hidden />}
                        </Button>
                        <PublicLink url={a.url} label={`${t('admin.common.preview')}: ${r.name}`} />
                        <Button
                          size="icon"
                          variant="ghost"
                          title={t('admin.common.edit')}
                          aria-label={`${t('admin.common.edit')}: ${r.name}`}
                          onClick={() => setEditing({ id: a.id, title: `${r.name} · ${contextLabel(context)}` })}
                        >
                          <Pencil aria-hidden />
                        </Button>
                      </span>
                    )
                  },
                },
              ]}
            />
          )}
        </Panel>
      </div>

      {editing ? (
        <ArticleEditor
          key={editing.id}
          id={editing.id}
          title={editing.title}
          urlPattern={data.urlPattern}
          cardNames={data.cardNames}
          contextLabel={contextLabel(context)}
          rowUpdatedAt={rows.find((r) => r.article?.id === editing.id)?.article?.updatedAt ?? ''}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  )
}
