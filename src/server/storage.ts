import 'server-only'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, normalize } from 'node:path'
import { AwsClient } from 'aws4fetch'

/**
 * File storage for the media library, email assets and commission credit notes
 * (v1 Supabase buckets media / email-assets / commission-notes).
 *
 * Production: any S3-compatible store (Cloudflare R2 or MinIO on the Coolify server)
 * via S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_PUBLIC_URL.
 * Without S3: a local folder, STORAGE_DIR (production on one server) or .data/storage (development).
 * Public files ("media", "email-assets") are served from S3_PUBLIC_URL (or /api/files/…
 * locally); "commission-notes" are private and only streamed through authorised routes.
 */
export type Bucket = 'media' | 'email-assets' | 'commission-notes'
export const PUBLIC_BUCKETS: Bucket[] = ['media', 'email-assets']

const s3 = process.env.S3_ENDPOINT
  ? {
      client: new AwsClient({
        accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
        service: 's3',
        region: process.env.S3_REGION ?? 'auto',
      }),
      endpoint: process.env.S3_ENDPOINT.replace(/\/$/, ''),
      bucket: process.env.S3_BUCKET ?? '4mytarot',
    }
  : null

// STORAGE_DIR: an absolute folder outside the release (PM2 setup: /srv/4mytarot/shared/data/storage),
// so uploads survive deploys. It must not be a link inside the project: the bundler follows
// this path at build time and refuses links that leave the project folder.
const LOCAL_ROOT = process.env.STORAGE_DIR || join(process.cwd(), '.data', 'storage')

function safeKey(key: string): string {
  const clean = normalize(key).replace(/\\/g, '/').replace(/^\/+/, '')
  if (clean.includes('..')) throw new Error('invalid storage key')
  return clean
}

/** Each segment encoded on its own, so ? and # in a key cannot add query parameters. */
const objectUrl = (bucket: Bucket, key: string) =>
  `${s3!.endpoint}/${s3!.bucket}/${bucket}/${safeKey(key).split('/').map(encodeURIComponent).join('/')}`

export async function putFile(bucket: Bucket, key: string, body: Buffer, contentType: string): Promise<void> {
  if (s3) {
    const res = await s3.client.fetch(objectUrl(bucket, key), {
      method: 'PUT',
      body: new Uint8Array(body),
      headers: { 'Content-Type': contentType },
    })
    if (!res.ok) throw new Error(`storage put failed: ${res.status}`)
    return
  }
  const path = join(LOCAL_ROOT, bucket, safeKey(key))
  await mkdir(dirname(path), { recursive: true })
  await writeFile(path, body)
}

export async function getFile(bucket: Bucket, key: string): Promise<Buffer | null> {
  if (s3) {
    const res = await s3.client.fetch(objectUrl(bucket, key))
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`storage get failed: ${res.status}`)
    return Buffer.from(await res.arrayBuffer())
  }
  try {
    return await readFile(join(LOCAL_ROOT, bucket, safeKey(key)))
  } catch {
    return null
  }
}

export async function deleteFile(bucket: Bucket, key: string): Promise<void> {
  if (s3) {
    const res = await s3.client.fetch(objectUrl(bucket, key), { method: 'DELETE' })
    if (!res.ok && res.status !== 404) throw new Error(`storage delete failed: ${res.status}`)
    return
  }
  await rm(join(LOCAL_ROOT, bucket, safeKey(key)), { force: true })
}

/** Public URL of a file in a public bucket. */
export function publicFileUrl(bucket: Bucket, key: string): string {
  if (!PUBLIC_BUCKETS.includes(bucket)) throw new Error(`${bucket} is private`)
  const base = process.env.S3_PUBLIC_URL?.replace(/\/$/, '')
  return base ? `${base}/${bucket}/${encodeURI(safeKey(key))}` : `/api/files/${bucket}/${encodeURI(safeKey(key))}`
}
