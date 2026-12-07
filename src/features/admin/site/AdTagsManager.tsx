'use client'

import { Code, Info, Lock, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n/client'
import { Button, Field, Input, Select, Switch, Textarea } from '../ui/controls'
import { DataTable } from '../ui/DataTable'
import { useConfirm } from '../ui/dialog'
import { cn } from '@/ui/cn'
import { TABLE } from '../ui/recipes'
import { Badge, EmptyState, Panel, PanelBody, PanelHeader, PageHeader } from '../ui/server'
import { TONE_TEXT } from '../ui/tones'
import { InfoCallout, PanelTitle, codeChip } from './blocks'
import { toast } from '../ui/toast'
import { useAdminAction } from '../ui/useAdminAction'
import { deleteAdTag, saveAdTag, setAdTagActive } from './actions'

export type Placement = 'head' | 'body_start' | 'body_end'

export interface AdTagRow {
  id: string
  provider: string
  tagName: string
  tagContent: string
  placement: Placement
  sortOrder: number
  isActive: boolean
}

/** v1 provider list (AdminAdTags PROVIDER_OPTIONS). */
const PROVIDER_OPTIONS = [
  { value: 'google', label: 'Google Ads / GTM' },
  { value: 'microsoft', label: 'Microsoft Ads (Bing)' },
  { value: 'meta', label: 'Meta (Facebook / Instagram)' },
  { value: 'tiktok', label: 'TikTok Ads' },
  { value: 'pinterest', label: 'Pinterest Tag' },
  { value: 'snapchat', label: 'Snapchat Pixel' },
  { value: 'linkedin', label: 'LinkedIn Insight' },
  { value: 'twitter', label: 'X / Twitter Pixel' },
  { value: 'yandex', label: 'Yandex Metrica' },
  { value: 'taboola', label: 'Taboola Pixel' },
  { value: 'outbrain', label: 'Outbrain Pixel' },
  { value: 'criteo', label: 'Criteo Tag' },
  { value: 'amazon', label: 'Amazon Ads' },
  { value: 'custom', label: 'Custom' },
]

/** v1 had <head> and <body> (appended = end of body); v2 adds the start of <body>. */
const PLACEMENT_LABELS: Record<Placement, string> = {
  head: '<head>',
  body_start: '<body> (Anfang)',
  body_end: '<body> (Ende)',
}

/** Hard-wired system tags (src/shell/Analytics.tsx), shown read-only as in v1. */
const SYSTEM_TAGS = [
  { name: 'Google Tag Manager', id: 'GTM-MPJ2DFT3', provider: 'Google Ads / GTM', placement: 'head', descriptionKey: 'admin.adTags.systemTagGtmDescription' },
  { name: 'Google Analytics 4 (Fallback)', id: 'G-FMWJC513L1', provider: 'Google Analytics', placement: 'head', descriptionKey: 'admin.adTags.systemTagGa4Description' },
] as const

const codeClass = codeChip

export function AdTagsManager({ tags }: { tags: AdTagRow[] }) {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [provider, setProvider] = useState('')
  const [tagName, setTagName] = useState('')
  const [tagContent, setTagContent] = useState('')
  const [placement, setPlacement] = useState<Placement>('head')
  const [sortOrder, setSortOrder] = useState(0)
  const [isActive, setIsActive] = useState(true)

  const save = useAdminAction(saveAdTag, {
    success: () => (editingId ? t('admin.adTags.tagUpdated') : t('admin.adTags.tagAdded')),
    onSuccess: () => reset(),
  })
  const toggle = useAdminAction(setAdTagActive)
  const remove = useAdminAction(deleteAdTag, { success: t('admin.adTags.tagDeleted') })

  const providerLabel = (value: string) =>
    value === 'custom' ? t('admin.adTags.providerCustom') : (PROVIDER_OPTIONS.find((p) => p.value === value)?.label ?? value)

  function reset() {
    setProvider('')
    setTagName('')
    setTagContent('')
    setPlacement('head')
    setSortOrder(tags.length + 1)
    setIsActive(true)
    setEditingId(null)
    setShowForm(false)
  }
  function openNew() {
    reset()
    setShowForm(true)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!provider || !tagName.trim() || !tagContent.trim()) {
      toast.error(t('admin.adTags.requiredFields'))
      return
    }
    await save.run({
      id: editingId ?? undefined,
      provider,
      tagName,
      tagContent,
      placement,
      sortOrder: sortOrder || tags.length + 1,
      isActive,
    })
  }

  const infoSegments = t('admin.adTags.info').split(/\{head\}|\{body\}/)
  const addButton = (
    <Button variant="primary" onClick={openNew}>
      <Plus aria-hidden /> {t('admin.adTags.addTag')}
    </Button>
  )

  return (
    <>
      <PageHeader title={t('admin.nav.adTags')} description={t('admin.adTags.description')} actions={!showForm ? addButton : null} />
      <div className="flex flex-col gap-6">
        <InfoCallout icon={<Info />}>
          <p>
            {infoSegments[0]}
            <code className={codeClass}>&lt;head&gt;</code>
            {infoSegments[1]}
            <code className={codeClass}>&lt;body&gt;</code>
            {infoSegments[2]}
          </p>
        </InfoCallout>

        <Panel>
          <PanelHeader
            title={<PanelTitle icon={<Lock />} tone="neutral">{t('admin.adTags.systemTagsTitle')}</PanelTitle>}
            description={t('admin.adTags.systemTagsDescription')}
          />
          <div className={TABLE.wrap}>
            <table className={TABLE.table}>
              <caption className="sr-only">{t('admin.adTags.systemTagsTitle')}</caption>
              <thead>
                <tr className={TABLE.headRow}>
                  <th scope="col" className={TABLE.th}>{t('admin.adTags.provider')}</th>
                  <th scope="col" className={TABLE.th}>{t('admin.adTags.label')}</th>
                  <th scope="col" className={TABLE.th}>{t('admin.adTags.id')}</th>
                  <th scope="col" className={TABLE.th}>{t('admin.adTags.placement')}</th>
                  <th scope="col" className={TABLE.th}>{t('admin.common.status')}</th>
                </tr>
              </thead>
              <tbody>
                {SYSTEM_TAGS.map((tag) => (
                  <tr key={tag.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, 'font-semibold whitespace-nowrap')}>{tag.provider}</td>
                    <td className={TABLE.td}>
                      <span className="flex items-center gap-2.5">
                        <Lock className="size-4 shrink-0 text-ink-muted" aria-hidden />
                        <span>
                          <span className="block font-semibold">{tag.name}</span>
                          <span className="text-xs text-ink-muted">{t(tag.descriptionKey)}</span>
                        </span>
                      </span>
                    </td>
                    <td className={TABLE.td}>
                      <code className={codeClass}>{tag.id}</code>
                    </td>
                    <td className={TABLE.td}>
                      <code className={codeClass}>&lt;{tag.placement}&gt;</code>
                    </td>
                    <td className={TABLE.td}>
                      <Badge dot tone="success">
                        {t('admin.common.active')}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        {showForm ? (
          <Panel className="ring-accent/30">
            <PanelHeader
              title={<PanelTitle icon={editingId ? <Pencil /> : <Plus />}>{editingId ? t('admin.adTags.editTag') : t('admin.adTags.addTag')}</PanelTitle>}
              description={t('admin.adTags.formDescription')}
            />
            <PanelBody>
              <form onSubmit={submit} noValidate className="flex flex-col gap-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label={t('admin.adTags.provider')} required error={save.fieldErrors?.provider}>
                    <Select value={provider} onChange={(e) => setProvider(e.target.value)}>
                      <option value="">{t('admin.adTags.providerPlaceholder')}</option>
                      {PROVIDER_OPTIONS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {providerLabel(p.value)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t('admin.adTags.tagNameLabel')} required error={save.fieldErrors?.tagName}>
                    <Input value={tagName} onChange={(e) => setTagName(e.target.value)} placeholder={t('admin.adTags.tagNamePlaceholder')} />
                  </Field>
                  <Field label={t('admin.adTags.placement')} error={save.fieldErrors?.placement}>
                    <Select value={placement} onChange={(e) => setPlacement(e.target.value as Placement)}>
                      {(Object.keys(PLACEMENT_LABELS) as Placement[]).map((p) => (
                        <option key={p} value={p}>
                          {PLACEMENT_LABELS[p]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t('admin.adTags.sortOrder')} error={save.fieldErrors?.sortOrder}>
                    <Input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
                  </Field>
                </div>
                <Field label={t('admin.adTags.tagCodeLabel')} required error={save.fieldErrors?.tagContent}>
                  <Textarea
                    value={tagContent}
                    onChange={(e) => setTagContent(e.target.value)}
                    placeholder={t('admin.adTags.tagCodePlaceholder')}
                    rows={8}
                    spellCheck={false}
                    className="bg-surface-sunken/50 font-mono text-xs"
                  />
                </Field>
                <Switch checked={isActive} onCheckedChange={setIsActive} label={t('admin.common.active')} />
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
            title={<PanelTitle icon={<Code />}>{t('admin.adTags.ownTagsTitle')}</PanelTitle>}
            description={t('admin.adTags.tagCount').replace('{count}', String(tags.length))}
          />
          {tags.length === 0 ? (
            <EmptyState icon={<Code />} title={t('admin.adTags.emptyTitle')} description={t('admin.adTags.emptyDescription')} action={!showForm ? addButton : null} />
          ) : (
            <DataTable
              caption={t('admin.adTags.ownTagsTitle')}
              rows={tags}
              rowKey={(r) => r.id}
              search={(r) => `${r.tagName} ${providerLabel(r.provider)}`}
              initialSort={{ id: 'sort', dir: 'asc' }}
              columns={[
                { id: 'sort', header: '#', sort: (r) => r.sortOrder, cell: (r) => <span className="tabular-nums text-ink-muted">{r.sortOrder}</span> },
                { id: 'provider', header: t('admin.adTags.provider'), sort: (r) => providerLabel(r.provider), cell: (r) => <span className="font-semibold whitespace-nowrap">{providerLabel(r.provider)}</span> },
                {
                  id: 'name',
                  header: t('admin.adTags.label'),
                  sort: (r) => r.tagName,
                  cell: (r) => (
                    <span className="flex items-center gap-2">
                      <Code className="size-4 shrink-0 text-ink-muted" aria-hidden />
                      <span className="font-semibold">{r.tagName}</span>
                    </span>
                  ),
                },
                { id: 'placement', header: t('admin.adTags.placement'), sort: (r) => r.placement, cell: (r) => <code className={codeClass}>{PLACEMENT_LABELS[r.placement]}</code> },
                {
                  id: 'active',
                  header: t('admin.common.active'),
                  sort: (r) => r.isActive,
                  cell: (r) => (
                    <Switch
                      size="sm"
                      checked={r.isActive}
                      disabled={toggle.pending}
                      onCheckedChange={(v) => toggle.run({ id: r.id, isActive: v })}
                      id={`adtag-${r.id}`}
                    />
                  ),
                },
                {
                  id: 'actions',
                  header: <span className="sr-only">{t('admin.common.actions')}</span>,
                  headerLabel: t('admin.common.actions'),
                  align: 'right',
                  cell: (r) => (
                    <span className="inline-flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`${t('admin.common.edit')}: ${r.tagName}`}
                        onClick={() => {
                          setEditingId(r.id)
                          setProvider(r.provider)
                          setTagName(r.tagName)
                          setTagContent(r.tagContent)
                          setPlacement(r.placement)
                          setSortOrder(r.sortOrder)
                          setIsActive(r.isActive)
                          setShowForm(true)
                        }}
                      >
                        <Pencil aria-hidden />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className={TONE_TEXT.danger}
                        aria-label={`${t('admin.common.delete')}: ${r.tagName}`}
                        onClick={async () => {
                          if (await confirm({ description: t('admin.adTags.confirmDelete'), destructive: true, confirmLabel: t('admin.common.delete') })) {
                            await remove.run({ id: r.id })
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
