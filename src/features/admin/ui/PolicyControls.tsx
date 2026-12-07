'use client'

/**
 * v2 index policy controls for lexicon entries, card articles, guides and blog posts:
 * published / indexable switches, "mark as reviewed" and the revision history.
 */
import { BadgeCheck, History, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { getRevisionSnapshot, getRevisions, markReviewed, restoreRevision, setIndexable, setPublished } from '../actions/content-policy'
import type { RevisionSummary } from '../server/revisions'
import type { RevisionKind } from '../types'
import { Button, Spinner, Switch } from './controls'
import { Modal, useConfirm } from './dialog'
import { Badge, formatDateTime } from './server'
import { useAdminAction } from './useAdminAction'

type PolicyKind = 'lexicon' | 'cardArticle' | 'guide' | 'blog'

export interface PolicyState {
  isPublished?: boolean
  indexable: boolean
  reviewedAt: string | Date | null
  reviewedByEmail?: string | null
}

/** Compact badges for table rows. */
export function PolicyBadges({ state }: { state: PolicyState }) {
  const { t } = useI18n()
  return (
    <span className="inline-flex flex-wrap gap-1">
      {state.isPublished !== undefined ? (
        <Badge dot tone={state.isPublished ? 'success' : 'neutral'}>
          {state.isPublished ? t('adminv2.policy.published') : t('adminv2.policy.draft')}
        </Badge>
      ) : null}
      <Badge dot tone={state.indexable ? 'info' : 'warning'}>
        {state.indexable ? t('adminv2.policy.indexable') : t('adminv2.policy.noindex')}
      </Badge>
      <Badge dot tone={state.reviewedAt ? 'success' : 'neutral'}>
        {state.reviewedAt ? t('adminv2.policy.reviewed') : t('adminv2.policy.notReviewed')}
      </Badge>
    </span>
  )
}

/** Full control block for an editor sidebar / detail view. */
export function PolicyControls({
  kind,
  id,
  state,
  onChange,
  showPublished = true,
}: {
  kind: PolicyKind
  id: string
  state: PolicyState
  onChange?: (next: PolicyState) => void
  showPublished?: boolean
}) {
  const { t, locale } = useI18n()
  const [local, setLocal] = useState(state)
  const [syncedFrom, setSyncedFrom] = useState(state)
  if (syncedFrom !== state) {
    setSyncedFrom(state)
    setLocal(state)
  }
  const update = (patch: Partial<PolicyState>) => {
    const next = { ...local, ...patch }
    setLocal(next)
    onChange?.(next)
  }
  const saved = t('adminv2.toast.saved')
  const review = useAdminAction(markReviewed, { success: saved })
  const index = useAdminAction(setIndexable, { success: saved })
  const publish = useAdminAction(setPublished, { success: saved })

  return (
    <div className="flex flex-col gap-3">
      <div className="divide-y divide-line overflow-hidden rounded-2xl bg-surface-sunken/50 ring-1 ring-line">
        {showPublished && local.isPublished !== undefined ? (
          <div className="px-3.5 py-2.5">
            <Switch
              className="flex w-full flex-row-reverse justify-between"
              label={t('adminv2.policy.published')}
              checked={Boolean(local.isPublished)}
              disabled={publish.pending}
              onCheckedChange={async (v) => {
                const r = await publish.run({ kind, id, isPublished: v })
                if (r.ok) update({ isPublished: v })
              }}
            />
          </div>
        ) : null}
        <div className="px-3.5 py-2.5">
          <Switch
            className="flex w-full flex-row-reverse justify-between"
            label={t('adminv2.policy.indexable')}
            checked={local.indexable}
            disabled={index.pending}
            onCheckedChange={async (v) => {
              const r = await index.run({ kind, id, indexable: v })
              if (r.ok) update({ indexable: v })
            }}
          />
          <p className="mt-0.5 pr-14 text-xs leading-relaxed text-ink-muted">{t('adminv2.policy.indexableHint')}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {local.reviewedAt ? (
          <Badge tone="success" className="whitespace-normal">
            <BadgeCheck aria-hidden />
            {t('adminv2.policy.reviewedBy', {
              date: formatDateTime(local.reviewedAt, locale),
              by: local.reviewedByEmail ?? '–',
            })}
          </Badge>
        ) : (
          <Badge dot>{t('adminv2.policy.notReviewed')}</Badge>
        )}
        <Button
          size="sm"
          variant={local.reviewedAt ? 'ghost' : 'primary'}
          loading={review.pending}
          onClick={async () => {
            const r = await review.run({ kind, id, reviewed: !local.reviewedAt })
            if (r.ok) update({ reviewedAt: r.data.reviewedAt, reviewedByEmail: r.data.reviewedBy })
          }}
        >
          {local.reviewedAt ? t('adminv2.policy.unmarkReviewed') : t('adminv2.policy.markReviewed')}
        </Button>
        <RevisionsButton kind={kind} id={id} />
      </div>
    </div>
  )
}

/** "Versions" button + dialog listing contentRevisions with view / restore. */
export function RevisionsButton({ kind, id, size = 'sm' }: { kind: RevisionKind; id: string; size?: 'xs' | 'sm' }) {
  const { t, locale } = useI18n()
  const confirm = useConfirm()
  const [open, setOpen] = useState(false)
  const [rows, setRows] = useState<RevisionSummary[] | null>(null)
  const [preview, setPreview] = useState<{ id: string; json: string } | null>(null)
  const list = useAdminAction(getRevisions, { refresh: false })
  const snapshot = useAdminAction(getRevisionSnapshot, { refresh: false })
  const restore = useAdminAction(restoreRevision, { success: t('adminv2.revisions.restored') })

  const load = async () => {
    setOpen(true)
    setRows(null)
    setPreview(null)
    const r = await list.run({ kind, id })
    if (r.ok) setRows(r.data)
  }
  const reasonLabel = (reason: string) => {
    const key = `adminv2.revisions.reason.${reason}`
    const text = t(key)
    return text === key ? reason : text
  }

  return (
    <>
      <Button size={size} variant="ghost" onClick={load}>
        <History aria-hidden />
        {t('adminv2.revisions.open')}
      </Button>
      <Modal open={open} onOpenChange={setOpen} title={t('adminv2.revisions.title')} size="lg">
        {rows === null ? (
          <Spinner label={t('admin.common.loading')} />
        ) : rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-surface-sunken/40 px-5 py-8 text-center text-[0.8125rem] text-ink-muted">
            {t('adminv2.revisions.empty')}
          </p>
        ) : (
          <ol className="relative flex flex-col gap-2 before:absolute before:top-3 before:bottom-3 before:left-[0.6875rem] before:w-px before:bg-line">
            {rows.map((rev) => (
              <li key={rev.id} className="relative flex flex-col gap-2 pl-8">
                <span aria-hidden className="absolute top-3.5 left-1.5 size-2.5 rounded-full bg-accent ring-4 ring-surface-raised" />
                <div className="flex flex-col gap-2 rounded-2xl bg-surface-sunken/40 px-3.5 py-3 ring-1 ring-line">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 text-[0.8125rem]">
                      <Badge tone="accent" className="mr-2">
                        {reasonLabel(rev.reason)}
                      </Badge>
                      <span className="text-ink-muted">
                        {t('adminv2.revisions.savedBy', { date: formatDateTime(rev.savedAt, locale), by: rev.savedByEmail })}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        size="xs"
                        variant="ghost"
                        loading={snapshot.pending && preview?.id === rev.id}
                        onClick={async () => {
                          if (preview?.id === rev.id) return setPreview(null)
                          const r = await snapshot.run({ revisionId: rev.id })
                          if (r.ok) setPreview({ id: rev.id, json: r.data.json })
                        }}
                        aria-expanded={preview?.id === rev.id}
                      >
                        {t('adminv2.revisions.view')}
                      </Button>
                      <Button
                        size="xs"
                        variant="secondary"
                        loading={restore.pending}
                        onClick={async () => {
                          if (!(await confirm({ description: t('adminv2.revisions.restoreConfirm') }))) return
                          const r = await restore.run({ revisionId: rev.id })
                          if (r.ok) setOpen(false)
                        }}
                      >
                        <RotateCcw aria-hidden />
                        {t('adminv2.revisions.restore')}
                      </Button>
                    </div>
                  </div>
                  {preview?.id === rev.id ? (
                    <pre className="relative max-h-80 overflow-auto rounded-xl bg-surface-raised p-3 font-mono text-xs leading-relaxed text-ink ring-1 ring-line">
                      {preview.json}
                    </pre>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        )}
      </Modal>
    </>
  )
}
