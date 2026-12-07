'use client'

import { Calendar, Clock, Eye, EyeOff, FileText, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useId, useMemo, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Field, Input, Segmented } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { Modal, useConfirm } from '../ui/dialog'
import { PolicyBadges } from '../ui/PolicyControls'
import { Badge, EmptyState, PageHeader, Panel, PanelHeader, adminButtonClass, formatDate } from '../ui/server'
import { toast } from '../ui/toast'
import { TONE_TEXT } from '../ui/tones'
import { useAdminAction } from '../ui/useAdminAction'
import { createBlogPost, deleteBlogPost } from './actions'
import { normalizeSlug, pickTranslation } from './blogLogic'
import type { BlogListRow } from './server'

type StatusFilter = 'all' | 'published' | 'draft'

/** Port of v1 AdminBlog: article list, create dialog (slug), delete with confirmation. */
export function BlogList({ articles }: { articles: BlogListRow[] }) {
  const { t, locale } = useI18n()
  const router = useRouter()
  const confirm = useConfirm()
  const formId = useId()
  const [createOpen, setCreateOpen] = useState(false)
  const [newSlug, setNewSlug] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')

  const create = useAdminAction(createBlogPost, {
    refresh: false,
    onSuccess: ({ id }) => {
      setCreateOpen(false)
      setNewSlug('')
      router.push(`/admin/blog/${id}/`)
    },
  })
  const remove = useAdminAction(deleteBlogPost, {
    onSuccess: () => toast.success(t('admin.blog.deleted'), t('admin.blog.deletedDescription')),
  })

  const rows = useMemo(
    () =>
      articles
        .filter((a) => status === 'all' || (status === 'published') === a.isPublished)
        .map((a) => ({ ...a, translation: pickTranslation(a.translations, locale) })),
    [articles, status, locale],
  )

  const counts = useMemo(() => {
    const published = articles.filter((a) => a.isPublished).length
    return { all: articles.length, published, draft: articles.length - published }
  }, [articles])
  const count = (n: number) => (
    <span className="ml-1.5 rounded-md bg-ink/[0.07] px-1.5 py-px text-[0.68rem] font-bold text-ink-muted tabular-nums">{n}</span>
  )

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault()
    if (!newSlug.trim() || !normalizeSlug(newSlug)) {
      toast.error(t('admin.common.error'), t('admin.blog.slugRequired'))
      return
    }
    await create.run({ slug: newSlug })
  }

  const newButton = (label: string) => (
    <Button variant="primary" onClick={() => setCreateOpen(true)}>
      <Plus aria-hidden /> {label}
    </Button>
  )
  const preview = normalizeSlug(newSlug) || 'mein-neuer-artikel'

  return (
    <>
      <PageHeader title={t('admin.nav.blog')} description={t('admin.blog.description')} actions={newButton(t('admin.blog.newArticle'))} />
      <Panel>
        <PanelHeader title={t('admin.nav.blog')} description={t('adminv2.content.blog.count', { count: articles.length })} />
        {articles.length === 0 ? (
          <EmptyState
            icon={<FileText />}
            title={t('admin.blog.emptyTitle')}
            description={t('admin.blog.emptyDescription')}
            action={newButton(t('admin.blog.createArticle'))}
          />
        ) : (
          <DataTable
            caption={t('admin.nav.blog')}
            rows={rows}
            rowKey={(a) => a.id}
            search={(a) => `${a.translations.map((x) => x.title).join(' ')} ${a.slug} ${a.category ?? ''}`}
            searchPlaceholder={t('adminv2.content.blog.search')}
            initialSort={{ id: 'created', dir: 'desc' }}
            toolbar={
              <Segmented<StatusFilter>
                label={t('admin.common.status')}
                value={status}
                onChange={setStatus}
                options={[
                  { value: 'all', label: <>{t('adminv2.content.blog.filterAll')}{count(counts.all)}</> },
                  { value: 'published', label: <>{t('admin.common.published')}{count(counts.published)}</> },
                  { value: 'draft', label: <>{t('admin.common.draft')}{count(counts.draft)}</> },
                ]}
              />
            }
            columns={[
              {
                id: 'article',
                header: t('adminv2.content.blog.article'),
                sort: (a) => a.translation?.title || a.slug,
                cell: (a) => (
                  <div className="flex min-w-[18rem] items-center gap-3.5">
                    <span className="grid h-14 w-22 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface-sunken ring-1 ring-line">
                      {a.featuredImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={a.featuredImageUrl} alt={a.translation?.title || t('alt.blogImage')} loading="lazy" className="size-full object-cover" />
                      ) : (
                        <ImageIcon className="size-4 text-ink-muted/70" aria-hidden />
                      )}
                    </span>
                    <span className="min-w-0">
                      <Link href={`/admin/blog/${a.id}/`} className="block truncate font-serif text-[1.02rem] leading-snug text-ink no-underline hover:text-accent">
                        {a.translation?.title || a.slug}
                      </Link>
                      {a.translation?.excerpt ? <span className="mt-0.5 line-clamp-1 text-xs text-ink-muted">{a.translation.excerpt}</span> : null}
                      <span className="mt-1 inline-block max-w-full truncate rounded-md bg-surface-sunken px-1.5 py-px font-mono text-[0.6875rem] text-ink-muted">/{a.slug}</span>
                    </span>
                  </div>
                ),
              },
              {
                id: 'status',
                header: t('admin.common.status'),
                sort: (a) => a.isPublished,
                cell: (a) => (
                  <span className="flex flex-col items-start gap-1">
                    <Badge tone={a.isPublished ? 'success' : 'warning'}>
                      {a.isPublished ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
                      {a.isPublished ? t('admin.common.published') : t('admin.common.draft')}
                    </Badge>
                    <PolicyBadges state={{ indexable: a.indexable, reviewedAt: a.reviewedAt }} />
                  </span>
                ),
              },
              {
                id: 'category',
                header: t('admin.blogEditor.category'),
                sort: (a) => a.category,
                cell: (a) => (a.category ? <Badge tone="accent">{a.category}</Badge> : <span className="text-ink-muted">–</span>),
              },
              {
                id: 'langs',
                header: t('adminv2.content.blog.languages'),
                cell: (a) =>
                  a.langs.length ? (
                    <span className="inline-flex flex-wrap gap-1">
                      {a.langs.map((l) => (
                        <span key={l} className="rounded-md bg-surface-sunken px-1.5 py-px font-mono text-[0.68rem] font-semibold text-ink-muted uppercase ring-1 ring-line">
                          {l}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="text-ink-muted">–</span>
                  ),
              },
              {
                id: 'created',
                header: t('adminv2.content.blog.created'),
                sort: (a) => a.createdAt,
                cell: (a) => (
                  <span className="flex flex-col gap-0.5 text-xs text-ink-muted tabular-nums whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3" aria-hidden />
                      {formatDate(a.createdAt, locale)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" aria-hidden />
                      {a.readTimeMinutes ?? 5} {t('admin.blog.minutesShort')}
                    </span>
                  </span>
                ),
              },
              {
                id: 'actions',
                header: <span className="sr-only">{t('admin.common.actions')}</span>,
                headerLabel: t('admin.common.actions'),
                align: 'right',
                cell: (a) => (
                  <span className="inline-flex gap-1">
                    <Link
                      href={`/admin/blog/${a.id}/`}
                      className={adminButtonClass('ghost', 'icon')}
                      aria-label={`${t('admin.common.edit')}: ${a.translation?.title || a.slug}`}
                    >
                      <Pencil aria-hidden />
                    </Link>
                    <Button
                      size="icon"
                      variant="ghost"
                      className={TONE_TEXT.danger}
                      aria-label={`${t('admin.common.delete')}: ${a.translation?.title || a.slug}`}
                      onClick={async () => {
                        const ok = await confirm({
                          title: t('admin.blog.deleteTitle'),
                          description: t('admin.blog.deleteDescription'),
                          destructive: true,
                          confirmLabel: t('admin.common.delete'),
                        })
                        if (ok) await remove.run({ id: a.id })
                      }}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </span>
                ),
              },
            ]}
          />
        )}
      </Panel>

      <Modal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title={t('admin.blog.createDialogTitle')}
        description={t('admin.blog.createDialogDescription')}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              {t('admin.common.cancel')}
            </Button>
            <Button type="submit" form={formId} variant="primary" loading={create.pending}>
              {t('admin.common.create')}
            </Button>
          </>
        }
      >
        <form id={formId} onSubmit={handleCreate} noValidate>
          <Field
            label={t('admin.blog.urlSlug')}
            hint={`${t('admin.blog.slugHint')} /ratgeber/${preview}`}
            error={create.fieldErrors?.slug ? t('adminv2.content.blog.slugInvalid') : null}
          >
            <Input value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="mein-neuer-artikel" autoFocus className="font-mono" />
          </Field>
        </form>
      </Modal>
    </>
  )
}
