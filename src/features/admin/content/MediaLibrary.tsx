'use client'

import { Check, Copy, Image as ImageIcon, Pencil, Plus, Trash2, Upload, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef, useState, useTransition } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Button, Input, SearchInput } from '../ui/controls'
import { Modal, useConfirm } from '../ui/dialog'
import { DefinitionList, EmptyState, PageHeader, Panel, formatDate } from '../ui/server'
import { toast } from '../ui/toast'
import { TONE_TEXT } from '../ui/tones'
import { useAdminAction } from '../ui/useAdminAction'
import { deleteMedia, updateMediaAlt } from './actions'
import { UPLOAD_ACCEPT, formatFileSize, matchesMediaSearch } from './mediaLogic'
import type { MediaRow } from './server'
import { absoluteUrl, uploadMediaFile, useUploadErrorMessage } from './upload.client'

/**
 * Port of v1 AdminMedia: multi-file upload, search (file name / alt text), grid with copy
 * URL / delete, detail dialog with size, type, upload date and editable alt text.
 */
export function MediaLibrary({ items }: { items: MediaRow[] }) {
  const { t, locale } = useI18n()
  const router = useRouter()
  const confirm = useConfirm()
  const inputRef = useRef<HTMLInputElement>(null)
  const [, startTransition] = useTransition()
  const [query, setQuery] = useState('')
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editingAlt, setEditingAlt] = useState(false)
  const [altText, setAltText] = useState('')
  const uploadError = useUploadErrorMessage()

  const selected = items.find((i) => i.id === selectedId) ?? null
  const filtered = items.filter((i) => matchesMediaSearch(i, query))

  const saveAlt = useAdminAction(updateMediaAlt, {
    onSuccess: () => {
      toast.success(t('admin.media.altSavedTitle'), t('admin.media.altSavedDescription'))
      setEditingAlt(false)
    },
  })
  const remove = useAdminAction(deleteMedia, {
    onSuccess: () => {
      toast.success(t('admin.media.deletedTitle'), t('admin.media.deletedDescription'))
      setSelectedId(null)
    },
  })

  // v1: files are uploaded one after another, one toast per file.
  async function handleFiles(files: FileList | null) {
    const list = Array.from(files ?? [])
    if (!list.length) return
    let uploaded = 0
    for (const [index, file] of list.entries()) {
      setProgress({ current: index + 1, total: list.length })
      const result = await uploadMediaFile(file, 'library')
      if (result.ok) {
        uploaded++
        toast.success(t('admin.media.uploadedTitle'), t('admin.media.uploadedDescription', { name: file.name }))
      } else {
        const [, description] = uploadError(result.error)
        toast.error(t('admin.common.error'), `${t('admin.media.uploadFailedDescription', { name: file.name })} ${description}`)
      }
    }
    setProgress(null)
    if (inputRef.current) inputRef.current.value = ''
    if (uploaded) startTransition(() => router.refresh())
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(absoluteUrl(url))
      toast.success(t('admin.common.copied'), t('admin.media.urlCopiedDescription'))
    } catch {
      toast.error(t('admin.common.error'), t('adminv2.content.media.copyFailed'))
    }
  }

  async function askDelete(item: MediaRow) {
    const ok = await confirm({
      title: t('admin.media.deleteDialogTitle'),
      description: t('admin.media.deleteDialogDescription', { name: item.fileName }),
      destructive: true,
      confirmLabel: t('admin.common.delete'),
    })
    if (ok) await remove.run({ id: item.id })
  }

  const uploadButton = (label: string) => (
    <Button variant="primary" onClick={() => inputRef.current?.click()} loading={progress !== null}>
      {progress ? null : <Upload aria-hidden />}
      {progress ? t('adminv2.content.media.uploadProgress', progress) : label}
    </Button>
  )

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_ACCEPT}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => void handleFiles(e.target.files)}
      />
      <PageHeader title={t('admin.media.title')} description={t('admin.media.description')} actions={uploadButton(t('admin.common.upload'))} />
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md [&_input::-webkit-search-cancel-button]:appearance-none [&_input]:pr-11">
            <SearchInput value={query} onChange={setQuery} label={t('admin.media.searchPlaceholder')} placeholder={t('admin.media.searchPlaceholder')} />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-ink-muted transition hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-2 sm:size-8"
                aria-label={t('admin.media.clearSearch')}
              >
                <X className="size-4" aria-hidden />
              </button>
            ) : null}
          </div>
          {items.length > 0 ? (
            <p
              className="inline-flex w-fit shrink-0 items-center rounded-md bg-surface-raised px-3 py-1.5 text-[0.8125rem] font-semibold text-ink-muted tabular-nums ring-1 ring-line"
              aria-live="polite"
            >
              {t('admin.media.fileCount', { shown: filtered.length, total: items.length })}
            </p>
          ) : null}
        </div>

        {filtered.length === 0 ? (
          <Panel>
            <EmptyState
              icon={<ImageIcon />}
              title={t('admin.media.emptyTitle')}
              description={t('admin.media.emptyDescription')}
              action={uploadButton(t('admin.media.uploadImages'))}
            />
          </Panel>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            <li className="aspect-square">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={progress !== null}
                className="group relative isolate flex size-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-sunken/40 p-3 text-center transition duration-200 hover:border-accent/50 hover:bg-accent-soft/40 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-70"
              >
                <span aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-60" />
                <span
                  aria-hidden
                  className="grid size-11 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 group-hover:-translate-y-0.5"
                >
                  <Plus className="size-5" />
                </span>
                <span className="text-[0.8125rem] font-semibold text-ink">
                  {progress ? t('adminv2.content.media.uploadProgress', progress) : t('admin.media.uploadImages')}
                </span>
              </button>
            </li>
            {filtered.map((item) => (
              <li
                key={item.id}
                className={cn(
                  'group relative aspect-square overflow-hidden rounded-2xl bg-surface-sunken shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:ring-accent/50',
                  selectedId === item.id && 'ring-2 ring-accent',
                )}
              >
                <button
                  type="button"
                  className="block size-full cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2"
                  onClick={() => {
                    setSelectedId(item.id)
                    setEditingAlt(false)
                  }}
                  aria-label={t('adminv2.content.media.openDetails', { name: item.fileName })}
                  aria-haspopup="dialog"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt={item.altText || item.fileName} loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-[1.03]" />
                </button>
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-ink-950/80 via-ink-950/5 to-ink-950/30 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                  <div className="flex justify-end gap-1.5 p-2">
                    <button
                      type="button"
                      onClick={() => void copyUrl(item.url)}
                      className="pointer-events-auto grid size-11 cursor-pointer place-items-center rounded-md bg-surface-raised/90 text-ink shadow-[var(--shadow-card)] backdrop-blur-sm transition hover:bg-surface-raised hover:text-accent focus-visible:outline-2 sm:size-8"
                      aria-label={`${t('admin.media.copyUrl')}: ${item.fileName}`}
                    >
                      <Copy className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => void askDelete(item)}
                      className={cn(
                        'pointer-events-auto grid size-11 cursor-pointer place-items-center rounded-md bg-surface-raised/90 shadow-[var(--shadow-card)] backdrop-blur-sm transition hover:bg-surface-raised focus-visible:outline-2 sm:size-8',
                        TONE_TEXT.danger,
                      )}
                      aria-label={`${t('admin.common.delete')}: ${item.fileName}`}
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  </div>
                  <div className="p-3" aria-hidden>
                    <p className="truncate text-xs font-semibold text-white">{item.fileName}</p>
                    <p className="truncate text-[0.6875rem] text-white/80 tabular-nums">{formatFileSize(item.sizeBytes, t('admin.media.unknownSize'))}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={selected !== null} onOpenChange={(open) => !open && setSelectedId(null)} title={selected?.fileName ?? ''} size="lg">
        {selected ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="relative isolate aspect-square overflow-hidden rounded-2xl bg-surface-sunken ring-1 ring-line">
              <span aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={selected.url} alt={selected.altText || selected.fileName} className="size-full object-contain" />
            </div>
            <div className="flex flex-col gap-4">
              <DefinitionList
                items={[
                  [t('admin.media.fileSize'), <span key="s" className="tabular-nums">{formatFileSize(selected.sizeBytes, t('admin.media.unknownSize'))}</span>],
                  [t('admin.common.type'), selected.contentType],
                  [t('admin.media.uploadedAt'), <span key="d" className="tabular-nums">{formatDate(selected.createdAt, locale)}</span>],
                  ['URL', <code key="u" className="rounded-md bg-surface-sunken px-1.5 py-0.5 font-mono text-xs break-all">{absoluteUrl(selected.url)}</code>],
                ]}
              />
              <div className="rounded-2xl bg-surface-sunken/50 p-3.5 ring-1 ring-line">
                <div className="flex items-center justify-between gap-2">
                  <span id="media-alt-label" className="text-[0.68rem] font-bold tracking-[0.14em] text-ink-muted uppercase">
                    {t('admin.media.altText')}
                  </span>
                  {!editingAlt ? (
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={t('adminv2.content.media.editAlt')}
                      onClick={() => {
                        setAltText(selected.altText ?? '')
                        setEditingAlt(true)
                      }}
                    >
                      <Pencil aria-hidden />
                    </Button>
                  ) : (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-accent"
                      aria-label={t('adminv2.content.media.saveAlt')}
                      loading={saveAlt.pending}
                      onClick={() => void saveAlt.run({ id: selected.id, altText })}
                    >
                      {saveAlt.pending ? null : <Check aria-hidden />}
                    </Button>
                  )}
                </div>
                {editingAlt ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      void saveAlt.run({ id: selected.id, altText })
                    }}
                  >
                    <Input
                      aria-labelledby="media-alt-label"
                      value={altText}
                      onChange={(e) => setAltText(e.target.value)}
                      placeholder={t('admin.media.altTextPlaceholder')}
                      className="mt-1"
                      autoFocus
                    />
                  </form>
                ) : (
                  <p className="mt-1 text-[0.8125rem] font-medium text-ink">
                    {selected.altText || <span className="font-normal text-ink-muted italic">{t('admin.media.altTextNotSet')}</span>}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Button variant="secondary" onClick={() => void copyUrl(selected.url)}>
                  <Copy aria-hidden />
                  {t('admin.media.copyUrl')}
                </Button>
                <Button variant="danger" onClick={() => void askDelete(selected)} loading={remove.pending}>
                  <Trash2 aria-hidden />
                  {t('admin.common.delete')}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  )
}
