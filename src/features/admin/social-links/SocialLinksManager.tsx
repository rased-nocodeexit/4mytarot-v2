'use client'

import { ExternalLink, Pencil, Plus, Share2, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { PLATFORM_OPTIONS, getPlatformIcon, getPlatformLabel } from '@core/utils/socialPlatforms'
import { Button, Field, Input, Select, Switch } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { useConfirm } from '../ui/dialog'
import { PanelTitle } from '../site/blocks'
import { EmptyState, Panel, PanelBody, PanelHeader, PageHeader } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { deleteSocialLink, saveSocialLink, setSocialLinkActive } from './actions'

export interface SocialLinkRow {
  id: string
  platform: string
  url: string
  sortOrder: number
  isActive: boolean
}

/** Port of v1 AdminSocialLinks: add / edit form, active toggle, delete with confirm. */
export function SocialLinksManager({ links }: { links: SocialLinkRow[] }) {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [platform, setPlatform] = useState('')
  const [url, setUrl] = useState('')
  const [sortOrder, setSortOrder] = useState(0)

  const save = useAdminAction(saveSocialLink, {
    success: () => (editingId ? t('admin.socialLinks.linkUpdated') : t('admin.socialLinks.linkAdded')),
    onSuccess: () => reset(),
  })
  const toggle = useAdminAction(setSocialLinkActive)
  const remove = useAdminAction(deleteSocialLink, { success: t('admin.socialLinks.linkDeleted') })

  function reset() {
    setPlatform('')
    setUrl('')
    setSortOrder(links.length + 1)
    setEditingId(null)
    setShowForm(false)
  }

  function openNew() {
    setEditingId(null)
    setPlatform('')
    setUrl('')
    setSortOrder(links.length + 1)
    setShowForm(true)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!platform || !url) {
      toast.error(t('admin.socialLinks.requiredFields'))
      return
    }
    await save.run({ id: editingId ?? undefined, platform, url: url.trim(), sortOrder: sortOrder || links.length + 1 })
  }

  const addButton = (
    <Button variant="primary" onClick={openNew}>
      <Plus aria-hidden /> {t('admin.socialLinks.addLink')}
    </Button>
  )

  return (
    <>
      <PageHeader title={t('admin.socialLinks.title')} description={t('admin.socialLinks.description')} actions={!showForm ? addButton : null} />
      <div className="flex flex-col gap-6">
        {showForm ? (
          <Panel className="ring-accent/30">
            <PanelHeader
              title={<PanelTitle icon={editingId ? <Pencil /> : <Plus />}>{editingId ? t('admin.socialLinks.editLink') : t('admin.socialLinks.addLink')}</PanelTitle>}
              description={t('admin.socialLinks.formDescription')}
            />
            <PanelBody>
              <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
                <div className="grid gap-4 md:grid-cols-3">
                  <Field label={t('admin.socialLinks.platform')} required error={save.fieldErrors?.platform}>
                    <Select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                      <option value="">{t('admin.socialLinks.platformPlaceholder')}</option>
                      {PLATFORM_OPTIONS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t('admin.socialLinks.url')} required error={save.fieldErrors?.url}>
                    <Input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
                  </Field>
                  <Field label={t('admin.socialLinks.sortOrder')} error={save.fieldErrors?.sortOrder}>
                    <Input
                      type="number"
                      min={0}
                      value={sortOrder}
                      onChange={(e) => setSortOrder(Number(e.target.value))}
                      className="tabular-nums"
                    />
                  </Field>
                </div>
                <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                  <Button variant="ghost" onClick={reset}>
                    {t('admin.common.cancel')}
                  </Button>
                  <Button type="submit" variant="primary" loading={save.pending}>
                    {editingId ? t('admin.common.save') : t('admin.common.add')}
                  </Button>
                </div>
              </form>
            </PanelBody>
          </Panel>
        ) : null}

        <Panel>
          <PanelHeader
            title={<PanelTitle icon={<Share2 />}>{t('admin.socialLinks.profilesTitle')}</PanelTitle>}
            description={t('admin.socialLinks.linkCount').replace('{count}', String(links.length))}
          />
          {links.length === 0 ? (
            <EmptyState
              icon={<Share2 />}
              title={t('admin.socialLinks.emptyTitle')}
              description={t('admin.socialLinks.emptyDescription')}
              action={!showForm ? addButton : null}
            />
          ) : (
            <DataTable
              caption={t('admin.socialLinks.profilesTitle')}
              rows={links}
              rowKey={(l) => l.id}
              initialSort={{ id: 'sort', dir: 'asc' }}
              columns={[
                { id: 'sort', header: '#', cell: (l) => <span className="tabular-nums text-ink-muted">{l.sortOrder}</span>, sort: (l) => l.sortOrder },
                {
                  id: 'platform',
                  header: t('admin.socialLinks.platform'),
                  sort: (l) => getPlatformLabel(l.platform),
                  cell: (l) => (
                    <span className="flex items-center gap-2.5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                        <span
                          aria-hidden
                          className="inline-flex size-4 [&>svg]:size-4"
                          dangerouslySetInnerHTML={{ __html: getPlatformIcon(l.platform) }}
                        />
                      </span>
                      <span className="font-semibold whitespace-nowrap">{getPlatformLabel(l.platform)}</span>
                    </span>
                  ),
                },
                {
                  id: 'url',
                  header: t('admin.socialLinks.url'),
                  cell: (l) => (
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex max-w-[22rem] items-center gap-1.5 text-ink-muted no-underline transition hover:text-accent"
                    >
                      <span className="truncate">{l.url}</span>
                      <ExternalLink className="size-3 shrink-0" aria-hidden />
                    </a>
                  ),
                },
                {
                  id: 'active',
                  header: t('admin.common.active'),
                  sort: (l) => l.isActive,
                  cell: (l) => (
                    <Switch
                      size="sm"
                      checked={l.isActive}
                      disabled={toggle.pending}
                      onCheckedChange={(v) => toggle.run({ id: l.id, isActive: v })}
                      id={`social-${l.id}`}
                    />
                  ),
                },
                {
                  id: 'actions',
                  header: <span className="sr-only">{t('admin.common.actions')}</span>,
                  headerLabel: t('admin.common.actions'),
                  align: 'right',
                  cell: (l) => (
                    <span className="inline-flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`${t('admin.common.edit')}: ${getPlatformLabel(l.platform)}`}
                        onClick={() => {
                          setEditingId(l.id)
                          setPlatform(l.platform)
                          setUrl(l.url)
                          setSortOrder(l.sortOrder)
                          setShowForm(true)
                        }}
                      >
                        <Pencil aria-hidden />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className={TONE_TEXT.danger}
                        aria-label={`${t('admin.common.delete')}: ${getPlatformLabel(l.platform)}`}
                        onClick={async () => {
                          if (await confirm({ description: t('admin.socialLinks.confirmDelete'), destructive: true, confirmLabel: t('admin.common.delete') })) {
                            await remove.run({ id: l.id })
                          }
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
      </div>
    </>
  )
}
