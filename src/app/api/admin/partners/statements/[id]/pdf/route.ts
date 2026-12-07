import { ObjectId } from 'mongodb'
import { getDb } from '@/db/client'
import type { CommissionStatement } from '@/db/schemas/partners'
import { requireAdmin } from '@/features/admin/server/guard'
import { errorResponse } from '@/server/auth/guards'
import { noStore } from '@/server/http'
import { getFile } from '@/server/storage'

/**
 * Credit-note PDF of a commission statement, streamed from the private
 * "commission-notes" bucket (v1 used a 5-minute signed Supabase URL). Admins only.
 */
export async function GET(_request: Request, ctx: RouteContext<'/api/admin/partners/statements/[id]/pdf'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    if (!/^[a-f0-9]{24}$/.test(id)) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    const statement = await (await getDb())
      .collection<CommissionStatement>('commissionStatements')
      .findOne({ _id: new ObjectId(id) }, { projection: { pdfStorageKey: 1, creditNoteNumber: 1 } })
    if (!statement?.pdfStorageKey) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    const file = await getFile('commission-notes', statement.pdfStorageKey)
    if (!file) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
    const name = `${statement.creditNoteNumber.replace(/[^A-Za-z0-9_-]/g, '_') || 'credit-note'}.pdf`
    return new Response(new Uint8Array(file), {
      headers: {
        ...noStore,
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${name}"`,
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    return errorResponse(error)
  }
}
