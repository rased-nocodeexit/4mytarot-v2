import { ObjectId } from 'mongodb'
import { partnerErrorResponse, pdfResponse } from '@/features/affiliate/http'
import { getPartnerStatementPdf } from '@/features/affiliate/server'
import { requireRole } from '@/server/auth/guards'

/** GET /api/partners/statements/:id/pdf → the signed-in partner's own credit-note PDF (404 otherwise). */
export async function GET(_request: Request, ctx: RouteContext<'/api/partners/statements/[id]/pdf'>) {
  try {
    const user = await requireRole('partner')
    const { id } = await ctx.params
    if (!ObjectId.isValid(id)) return Response.json({ error: 'not_found' }, { status: 404 })
    const file = await getPartnerStatementPdf(user._id, new ObjectId(id))
    return file ? pdfResponse(file) : Response.json({ error: 'not_found' }, { status: 404 })
  } catch (error) {
    return partnerErrorResponse(error)
  }
}
