import 'server-only'
import { errorResponse } from '@/server/auth/guards'
import { noStore } from '@/server/http'
import { PartnerError } from './server'

/** PartnerError → { error: code } with its status; everything else via errorResponse. */
export function partnerErrorResponse(error: unknown): Response {
  if (error instanceof PartnerError) return Response.json({ error: error.code }, { status: error.status, headers: noStore })
  return errorResponse(error)
}

export function pdfResponse(file: { filename: string; pdf: Buffer }): Response {
  return new Response(new Uint8Array(file.pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${file.filename.replace(/[^\w.-]/g, '_')}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
