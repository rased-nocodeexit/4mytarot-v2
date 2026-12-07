/**
 * Upload validation for the media library (v1 ImageUploader rules: JPEG, PNG, GIF, WebP,
 * SVG up to 5 MB; v2 adds AVIF). The server never trusts the browser's MIME type: the
 * file type is sniffed from the first bytes, the extension comes from the sniffed type,
 * and SVGs with scripts / event handlers / external references are rejected.
 * Pure and unit-tested (mediaLogic.test.ts).
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

export const UPLOAD_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
} as const

export type UploadType = keyof typeof UPLOAD_TYPES

/** <input accept> value. */
export const UPLOAD_ACCEPT = Object.keys(UPLOAD_TYPES).join(',')

export function isUploadType(type: string): type is UploadType {
  return Object.hasOwn(UPLOAD_TYPES, type)
}

export type UploadErrorCode = 'no_file' | 'invalid_type' | 'too_large' | 'unsafe_svg'

/** Client-side pre-check (the same rules run again on the server). */
export function precheckUpload(file: { type: string; size: number }): UploadErrorCode | null {
  if (!isUploadType(file.type)) return 'invalid_type'
  if (file.size > MAX_UPLOAD_BYTES) return 'too_large'
  return null
}

const ascii = (bytes: Uint8Array, start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end))

/** File type from the magic bytes, or null when it is none of the allowed types. */
export function sniffImageType(bytes: Uint8Array): UploadType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes.length >= 8 && ascii(bytes, 0, 8) === '\x89PNG\r\n\x1a\n') return 'image/png'
  if (bytes.length >= 6 && /^GIF8[79]a$/.test(ascii(bytes, 0, 6))) return 'image/gif'
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return 'image/webp'
  if (bytes.length >= 12 && ascii(bytes, 4, 8) === 'ftyp' && /^avi[fs]$/.test(ascii(bytes, 8, 12))) return 'image/avif'
  const head = new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, 2048)).replace(/^﻿/, '').trimStart()
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head)) return 'image/svg+xml'
  return null
}

/** SVGs may be opened directly; refuse anything that could run code or load resources. */
export function isSafeSvg(text: string): boolean {
  // Character references are decoded first: "&#106;avascript:" is "javascript:" to the browser.
  const s = text
    .toLowerCase()
    .replace(/&#x0*([0-9a-f]+);?/g, (_, hex: string) => String.fromCodePoint(Math.min(parseInt(hex, 16), 0x10ffff)))
    .replace(/&#0*(\d+);?/g, (_, dec: string) => String.fromCodePoint(Math.min(Number(dec), 0x10ffff)))
    .replace(/&colon;/g, ':')
    .replace(/&tab;|&newline;/g, '')
  if (/<script|<foreignobject|<iframe|<embed|<object|<!entity/.test(s)) return false
  if (/\son[a-z]+\s*=/.test(s)) return false
  if (/javascript:|vbscript:|data:text\/html/.test(s.replace(/[\s\u0000]+/g, ''))) return false
  // External references (href / xlink:href to http(s) or protocol-relative URLs).
  if (/(?:xlink:)?href\s*=\s*["']?\s*(?:https?:)?\/\//.test(s)) return false
  if (/@import|url\(\s*["']?\s*(?:https?:)?\/\//.test(s)) return false
  return true
}

/** Server-side validation of an uploaded file. */
export function validateUpload(bytes: Uint8Array): { ok: true; type: UploadType } | { ok: false; error: UploadErrorCode } {
  if (bytes.length === 0) return { ok: false, error: 'no_file' }
  if (bytes.length > MAX_UPLOAD_BYTES) return { ok: false, error: 'too_large' }
  const type = sniffImageType(bytes)
  if (!type) return { ok: false, error: 'invalid_type' }
  if (type === 'image/svg+xml' && !isSafeSvg(new TextDecoder().decode(bytes))) return { ok: false, error: 'unsafe_svg' }
  return { ok: true, type }
}

/** v1 folders: "library" (media page), "blog", "pages/<pageKey>". Anything else → "uploads". */
export function safeFolder(folder: string | null | undefined): string {
  const f = (folder ?? '').trim()
  return /^[a-z0-9-]{1,40}(?:\/[a-z0-9-]{1,40})?$/.test(f) ? f : 'uploads'
}

/** v1 key scheme `${folder}/${Date.now()}-${random}.${ext}` with the sniffed extension. */
export function storageKeyFor(folder: string, type: UploadType, now: number, random: string): string {
  return `${safeFolder(folder)}/${now}-${random.replace(/[^a-z0-9]/gi, '').slice(0, 16) || 'file'}.${UPLOAD_TYPES[type]}`
}

/** Display name: no path, no control characters, max 200 chars. */
export function cleanFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? ''
  const clean = base.replace(/[\u0000-\u001f\u007f<>"]/g, '').trim().slice(0, 200)
  return clean || 'upload'
}

/** v1 AdminMedia formatFileSize (null/0 → "unknown"). */
export function formatFileSize(bytes: number | null | undefined, unknown: string): string {
  if (!bytes) return unknown
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** v1 search: file name or alt text contains the query (case-insensitive). */
export function matchesMediaSearch(item: { fileName: string; altText: string | null }, query: string): boolean {
  const q = query.toLowerCase()
  return item.fileName.toLowerCase().includes(q) || Boolean(item.altText?.toLowerCase().includes(q))
}
