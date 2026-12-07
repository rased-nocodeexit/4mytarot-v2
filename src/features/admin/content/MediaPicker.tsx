'use client'

import { Check, Image as ImageIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { SearchInput, Spinner } from '../ui/controls'
import { Modal } from '../ui/dialog'
import { EmptyState } from '../ui/server'
import { useAdminAction } from '../ui/useAdminAction'
import { listMediaLibrary } from './actions'
import { formatFileSize, matchesMediaSearch } from './mediaLogic'
import type { MediaRow } from './server'

/** Dialog to pick an image from the media library (v2 addition to v1 ImageUploader). */
export function MediaPicker({ open, onOpenChange, onPick }: { open: boolean; onOpenChange: (open: boolean) => void; onPick: (item: MediaRow) => void }) {
  const { t } = useI18n()
  const [items, setItems] = useState<MediaRow[] | null>(null)
  const [query, setQuery] = useState('')
  const { run } = useAdminAction(listMediaLibrary, { refresh: false })

  // Load (again) every time the dialog opens: uploads may have happened meanwhile.
  useEffect(() => {
    if (!open) return
    let cancelled = false
    void run({}).then((r) => {
      if (!cancelled) setItems(r.ok ? r.data : [])
    })
    return () => {
      cancelled = true
    }
  }, [open, run])

  const visible = (items ?? []).filter((i) => i.contentType.startsWith('image/') && (!query || matchesMediaSearch(i, query)))

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={t('adminv2.content.picker.title')} size="xl">
      <div className="flex flex-col gap-4">
        <SearchInput value={query} onChange={setQuery} label={t('admin.media.searchPlaceholder')} placeholder={t('admin.media.searchPlaceholder')} className="sm:max-w-md" />
        {items === null ? (
          <Spinner label={t('admin.common.loading')} />
        ) : visible.length === 0 ? (
          <EmptyState icon={<ImageIcon />} title={t('adminv2.content.picker.empty')} />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {visible.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(item)
                    onOpenChange(false)
                  }}
                  aria-label={t('adminv2.content.picker.choose', { name: item.fileName })}
                  className="group block w-full cursor-pointer overflow-hidden rounded-2xl bg-surface-raised text-left shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 hover:-translate-y-0.5 hover:ring-2 hover:ring-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span className="relative block aspect-square bg-surface-sunken">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt="" loading="lazy" className="size-full object-cover" />
                    <span
                      aria-hidden
                      className="absolute inset-0 grid place-items-center bg-ink-950/0 opacity-0 transition duration-200 group-hover:bg-ink-950/35 group-hover:opacity-100 group-focus-visible:bg-ink-950/35 group-focus-visible:opacity-100"
                    >
                      <span className="grid size-10 place-items-center rounded-md bg-surface-raised text-accent shadow-[var(--shadow-float)]">
                        <Check className="size-5" />
                      </span>
                    </span>
                  </span>
                  <span className="block truncate px-3 pt-2 text-xs font-semibold text-ink">{item.fileName}</span>
                  <span className="block px-3 pb-2.5 text-[0.6875rem] text-ink-muted tabular-nums">
                    {formatFileSize(item.sizeBytes, t('admin.media.unknownSize'))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
