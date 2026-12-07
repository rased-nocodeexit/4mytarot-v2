'use client'

import { useCallback } from 'react'
import { useI18n } from '@/i18n/client'
import { useErrorMessage } from '../ui/useAdminAction'
import { precheckUpload } from './mediaLogic'
import type { MediaRow } from './server'

export type UploadResult = { ok: true; item: MediaRow } | { ok: false; error: string }

/** POST one file to /api/admin/media (same rules are checked here first, like v1). */
export async function uploadMediaFile(file: File, folder: string): Promise<UploadResult> {
  const pre = precheckUpload(file)
  if (pre) return { ok: false, error: pre }
  const body = new FormData()
  body.set('file', file)
  body.set('folder', folder)
  try {
    const res = await fetch('/api/admin/media', { method: 'POST', body, credentials: 'same-origin' })
    const json = (await res.json().catch(() => ({}))) as { item?: MediaRow; error?: string }
    if (res.ok && json.item) return { ok: true, item: json.item }
    return { ok: false, error: json.error ?? 'server_error' }
  } catch {
    return { ok: false, error: 'network' }
  }
}

/** Title + description of an upload error (v1 ImageUploader toasts where they exist). */
export function useUploadErrorMessage() {
  const { t } = useI18n()
  const generic = useErrorMessage()
  return useCallback(
    (code: string): [string, string] => {
      switch (code) {
        case 'invalid_type':
          return [t('admin.imageUploader.invalidTypeTitle'), t('adminv2.content.media.allowedTypes')]
        case 'too_large':
          return [t('admin.imageUploader.fileTooLargeTitle'), t('admin.imageUploader.fileTooLargeDescription')]
        case 'no_file':
        case 'unsafe_svg':
        case 'server_error':
          return [t('admin.imageUploader.uploadFailedTitle'), t(`adminv2.content.media.uploadError.${code}`)]
        default:
          return [t('admin.imageUploader.uploadFailedTitle'), generic(code)]
      }
    },
    [t, generic],
  )
}

/** Absolute URL for copying (local storage serves relative /api/files/… paths). */
export function absoluteUrl(url: string): string {
  if (/^https?:\/\//i.test(url) || typeof window === 'undefined') return url
  return new URL(url, window.location.origin).toString()
}
