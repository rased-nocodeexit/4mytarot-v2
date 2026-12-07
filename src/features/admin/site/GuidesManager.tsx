'use client'

import { BadgeCheck, BookOpen, Eye, ExternalLink, Search, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Select } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { Modal } from '../ui/dialog'
import { PolicyBadges, PolicyControls, type PolicyState } from '../ui/PolicyControls'
import { StatGrid } from '../ui/recipes'
import { Badge, PageHeader, Panel, StatCard, adminButtonClass, formatDate } from '../ui/server'

export interface GuideRow extends PolicyState {
  id: string
  slug: string
  title: string
  category: string
  sortOrder: number
  isPublished: boolean
  updatedAt: Date
  href: string
}

type Filter = 'all' | 'unreviewed' | 'noindex' | 'draft'

/** v2: index policy (review, indexable, publish) and revisions for the guide articles. */
export function GuidesManager({ guides }: { guides: GuideRow[] }) {
  const { t, locale } = useI18n()
  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<GuideRow | null>(null)
  const rows = guides.filter((g) =>
    filter === 'unreviewed' ? !g.reviewedAt : filter === 'noindex' ? !g.indexable : filter === 'draft' ? !g.isPublished : true,
  )

  return (
    <>
      <PageHeader title={t('adminv2.guides.title')} description={t('adminv2.guides.description')} />
      <StatGrid className="mb-6 grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('adminv2.guides.title')} value={guides.length} icon={<BookOpen />} />
        <StatCard label={t('adminv2.policy.published')} value={guides.filter((g) => g.isPublished).length} icon={<Eye />} tone="success" />
        <StatCard label={t('adminv2.policy.indexable')} value={guides.filter((g) => g.indexable).length} icon={<Search />} tone="info" />
        <StatCard label={t('adminv2.policy.reviewed')} value={guides.filter((g) => g.reviewedAt).length} icon={<BadgeCheck />} tone="success" />
      </StatGrid>
      <Panel>
        <DataTable
          caption={t('adminv2.guides.title')}
          rows={rows}
          rowKey={(g) => g.id}
          search={(g) => `${g.title} ${g.slug} ${g.category}`}
          initialSort={{ id: 'order', dir: 'asc' }}
          toolbar={
            <label className="flex w-full items-center gap-2 text-[0.8125rem] sm:w-auto">
              <span className="font-semibold text-ink-muted">{t('admin.common.status')}</span>
              <Select className="w-full sm:w-44" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
                <option value="all">{t('admin.common.all')}</option>
                <option value="unreviewed">{t('adminv2.policy.notReviewed')}</option>
                <option value="noindex">{t('adminv2.policy.noindex')}</option>
                <option value="draft">{t('adminv2.policy.draft')}</option>
              </Select>
            </label>
          }
          columns={[
            { id: 'order', header: '#', sort: (g) => g.sortOrder, cell: (g) => <span className="tabular-nums text-ink-muted">{g.sortOrder}</span> },
            {
              id: 'title',
              header: t('admin.common.title'),
              sort: (g) => g.title,
              cell: (g) => (
                <span className="block min-w-48">
                  <span className="block font-semibold">{g.title}</span>
                  <span className="font-mono text-xs text-ink-muted">{g.slug}</span>
                </span>
              ),
            },
            { id: 'category', header: t('adminv2.guides.category'), sort: (g) => g.category, cell: (g) => <Badge>{g.category}</Badge> },
            { id: 'policy', header: t('admin.common.status'), sort: (g) => Number(g.isPublished) + Number(g.indexable) + Number(Boolean(g.reviewedAt)), cell: (g) => <PolicyBadges state={g} /> },
            { id: 'updated', header: t('admin.common.updatedAt'), sort: (g) => g.updatedAt, cell: (g) => <span className="tabular-nums text-ink-muted">{formatDate(g.updatedAt, locale)}</span> },
            {
              id: 'actions',
              header: <span className="sr-only">{t('admin.common.actions')}</span>,
              headerLabel: t('admin.common.actions'),
              align: 'right',
              cell: (g) => (
                <span className="inline-flex gap-1">
                  <a href={g.href} target="_blank" rel="noopener noreferrer" className={adminButtonClass('ghost', 'icon')} aria-label={`${t('adminv2.guides.view')}: ${g.title}`}>
                    <ExternalLink aria-hidden />
                  </a>
                  <Button size="sm" variant="secondary" onClick={() => setEditing(g)}>
                    <SlidersHorizontal aria-hidden />
                    {t('admin.common.edit')}
                  </Button>
                </span>
              ),
            },
          ]}
        />
      </Panel>
      <Modal open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)} title={editing?.title ?? ''} description={editing?.slug}>
        {editing ? <PolicyControls kind="guide" id={editing.id} state={editing} /> : null}
      </Modal>
    </>
  )
}
