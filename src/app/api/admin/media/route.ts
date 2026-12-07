import { randomBytes } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { cleanFileName, MAX_UPLOAD_BYTES, safeFolder, storageKeyFor, validateUpload } from '@/features/admin/content/mediaLogic'
import { contentCollections, toMediaRow } from '@/features/admin/content/server'
import { writeAudit } from '@/features/admin/server/audit'
import { requireAdmin } from '@/features/admin/server/guard'
import { HttpError, errorResponse } from '@/server/auth/guards'
import { assertSameOrigin, noStore } from '@/server/http'
import { deleteFile, putFile } from '@/server/storage'

/**
 * Media upload (v1 useUploadMedia / ImageUploader → Supabase storage "media" + media_library).
 * Server actions are limited to 1 MB, so files come here as multipart/form-data:
 *   file   – one image (JPEG, PNG, GIF, WebP, AVIF, SVG; max 5 MB; type sniffed from bytes)
 *   folder – optional v1 folder ("library", "blog", "pages/<key>")
 * Answers { item: MediaRow } or { error: code } (no_file, invalid_type, too_large, unsafe_svg).
 */
export async function POST(request: Request) {
  let ctx: Awaited<ReturnType<typeof requireAdmin>>
  try {
    assertSameOrigin(request)
    ctx = await requireAdmin()
  } catch (error) {
    return errorResponse(error)
  }

  const fail = async (status: number, error: string, details?: Record<string, unknown>) => {
    await writeAudit(ctx, { action: 'media.upload', ok: false, error, details: details ?? null })
    return Response.json({ error }, { status, headers: noStore })
  }

  try {
    // A declared length is required (browsers always send one for a form upload), so a
    // chunked body cannot be buffered past the limit before the size check.
    const declared = Number(request.headers.get('content-length') ?? NaN)
    if (!Number.isFinite(declared)) return await fail(411, 'length_required')
    if (declared > MAX_UPLOAD_BYTES + 64 * 1024) return await fail(413, 'too_large', { contentLength: declared })

    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return await fail(400, 'no_file')
    }
    const file = form.get('file')
    if (!(file instanceof File)) return await fail(400, 'no_file')
    if (file.size > MAX_UPLOAD_BYTES) return await fail(413, 'too_large', { fileName: file.name, size: file.size })

    const bytes = new Uint8Array(await file.arrayBuffer())
    const check = validateUpload(bytes)
    if (!check.ok) return await fail(check.error === 'too_large' ? 413 : 415, check.error, { fileName: file.name, declaredType: file.type })

    const folder = safeFolder(typeof form.get('folder') === 'string' ? (form.get('folder') as string) : null)
    const storageKey = storageKeyFor(folder, check.type, Date.now(), randomBytes(6).toString('hex'))
    const fileName = cleanFileName(file.name)

    await putFile('media', storageKey, Buffer.from(bytes), check.type)
    const doc = {
      _id: new ObjectId(),
      fileName,
      storageKey,
      bucket: 'media' as const,
      contentType: check.type,
      sizeBytes: bytes.length,
      altText: null,
      uploadedBy: ctx.user._id,
      createdAt: new Date(),
    }
    const { media } = await contentCollections()
    try {
      await media.insertOne(doc)
    } catch (error) {
      await deleteFile('media', storageKey).catch(() => undefined)
      throw error
    }

    await writeAudit(ctx, {
      action: 'media.upload',
      target: `media:${doc._id.toHexString()}`,
      details: { fileName, contentType: check.type, sizeBytes: bytes.length, storageKey },
    })
    return Response.json({ item: toMediaRow(doc) }, { status: 201, headers: noStore })
  } catch (error) {
    if (error instanceof HttpError) return errorResponse(error)
    console.error('[admin:media.upload]', error)
    return await fail(500, 'server_error')
  }
}
