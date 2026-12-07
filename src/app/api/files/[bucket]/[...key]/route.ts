import { PUBLIC_BUCKETS, getFile, type Bucket } from '@/server/storage'

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
}

/** Serves public-bucket files when no S3_PUBLIC_URL/CDN is configured (development). */
export async function GET(_request: Request, { params }: { params: Promise<{ bucket: string; key: string[] }> }) {
  const { bucket, key } = await params
  if (!PUBLIC_BUCKETS.includes(bucket as Bucket)) return new Response('Not found', { status: 404 })
  const path = key.join('/')
  // A bad key ('..') or a storage error is simply "not found", never a 500.
  const file = await getFile(bucket as Bucket, path).catch(() => null)
  if (!file) return new Response('Not found', { status: 404 })
  const ext = path.split('.').pop()?.toLowerCase() ?? ''
  return new Response(new Uint8Array(file), {
    headers: {
      'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      // SVG uploads must not run scripts in our origin.
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  })
}
