'use client'

import { Image as ImageIcon, Images, Loader2, Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useI18n } from '@/i18n/client'
import { cn } from '@/ui/cn'
import { Button } from '../ui/controls'
import { toast } from '../ui/toast'
import { MediaPicker } from './MediaPicker'
import { UPLOAD_ACCEPT } from './mediaLogic'
import { uploadMediaFile, useUploadErrorMessage } from './upload.client'

const ASPECT = { square: 'aspect-square', video: 'aspect-video', wide: 'aspect-[21/9]' } as const

/**
 * Port of v1 components/admin/ImageUploader: click or drop to upload (stored in the
 * media library), preview with remove button; v2 adds "choose from library".
 */
export function ImageUploader({
  value,
  onChange,
  folder = 'uploads',
  aspectRatio = 'video',
  className,
  label,
}: {
  value?: string
  onChange: (url: string | undefined) => void
  folder?: string
  aspectRatio?: keyof typeof ASPECT
  className?: string
  /** Accessible name of the drop zone (the field label). */
  label?: string
}) {
  const { t } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const uploadError = useUploadErrorMessage()

  async function uploadFile(file: File) {
    setUploading(true)
    const result = await uploadMediaFile(file, folder)
    setUploading(false)
    if (inputRef.current) inputRef.current.value = ''
    if (result.ok) {
      onChange(result.item.url)
      toast.success(t('admin.imageUploader.uploadSuccessTitle'), t('admin.imageUploader.uploadSuccessDescription'))
    } else {
      const [title, description] = uploadError(result.error)
      toast.error(title, description)
    }
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (!uploading) setDragActive(true)
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void uploadFile(file)
        }}
      />
      {value ? (
        <div className={cn('group relative overflow-hidden rounded-2xl bg-surface-sunken ring-1 ring-line', ASPECT[aspectRatio])}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt={t('admin.common.preview')} className="size-full object-cover" />
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/45 via-transparent to-ink-950/20" />
          <Button
            variant="danger"
            size="icon"
            className="absolute top-2 right-2 shadow-[var(--shadow-float)]"
            onClick={() => onChange(undefined)}
            aria-label={t('admin.imageUploader.removeImage')}
            title={t('admin.imageUploader.removeImage')}
          >
            <X aria-hidden />
          </Button>
          <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-md bg-surface-raised/90 px-2.5 py-1 text-xs font-semibold text-ink shadow-[var(--shadow-card)] backdrop-blur-sm">
            <ImageIcon className="size-3 text-accent" aria-hidden />
            {t('admin.common.preview')}
          </span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={onDragOver}
          onDragEnter={onDragOver}
          onDragLeave={(e) => {
            e.preventDefault()
            setDragActive(false)
          }}
          onDrop={(e) => {
            e.preventDefault()
            setDragActive(false)
            const file = e.dataTransfer.files?.[0]
            if (file && !uploading) void uploadFile(file)
          }}
          disabled={uploading}
          aria-label={label ? `${label}: ${t('admin.imageUploader.uploadImage')}` : undefined}
          aria-busy={uploading || undefined}
          className={cn(
            'group relative isolate flex w-full cursor-pointer flex-col items-center justify-center gap-2.5 overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-sunken/40 px-6 text-center transition duration-200',
            'hover:border-accent/50 hover:bg-accent-soft/40 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-70',
            dragActive && 'border-accent bg-accent-soft/70',
            ASPECT[aspectRatio],
          )}
        >
          <span aria-hidden className="lumen-dots pointer-events-none absolute inset-0 -z-10 opacity-60" />
          <span
            className={cn(
              'grid size-11 place-items-center rounded-2xl bg-surface-raised text-accent shadow-[var(--shadow-card)] ring-1 ring-line transition duration-200 group-hover:-translate-y-0.5',
              dragActive && 'bg-accent text-accent-ink ring-accent',
            )}
            aria-hidden
          >
            {uploading ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" />}
          </span>
          <span className="text-sm font-semibold text-ink">
            {uploading ? t('admin.common.uploading') : dragActive ? t('admin.imageUploader.dropToUpload') : t('admin.imageUploader.uploadImage')}
          </span>
          {!uploading ? <span className="max-w-[16rem] text-xs leading-relaxed text-ink-muted">{t('admin.imageUploader.dropzoneHint')}</span> : null}
        </button>
      )}
      <div>
        <Button size="sm" variant="ghost" onClick={() => setPickerOpen(true)} disabled={uploading}>
          <Images aria-hidden />
          {t('adminv2.content.picker.open')}
        </Button>
      </div>
      <MediaPicker open={pickerOpen} onOpenChange={setPickerOpen} onPick={(item) => onChange(item.url)} />
    </div>
  )
}
