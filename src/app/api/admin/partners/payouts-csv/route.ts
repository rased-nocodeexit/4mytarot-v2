import { getDb } from '@/db/client'
import type { CommissionStatement, Partner } from '@/db/schemas/partners'
import { payoutCsv, payoutCsvFilename } from '@/features/admin/commerce/partners-logic'
import { revealPayout } from '@/features/admin/commerce/payout'
import { writeAudit } from '@/features/admin/server/audit'
import { requireAdmin } from '@/features/admin/server/guard'
import { getAdminI18n } from '@/features/admin/server/i18n'
import { errorResponse } from '@/server/auth/guards'
import { noStore } from '@/server/http'

/**
 * v1 "CSV-Export": every open statement with the partner's payout details (decrypted
 * server-side, so IBANs never travel in page props). Audited. Admins only.
 */
export async function GET() {
  try {
    const ctx = await requireAdmin()
    const db = await getDb()
    const statements = await db.collection<CommissionStatement>('commissionStatements').find({ status: 'open' }).sort({ createdAt: -1 }).toArray()
    if (statements.length === 0) return Response.json({ error: 'no_open_statements' }, { status: 404, headers: noStore })
    const partners = await db
      .collection<Partner>('partners')
      .find({ _id: { $in: [...new Set(statements.map((s) => s.partnerId))] } }, { projection: { firstName: 1, lastName: 1, iban: 1, paypalEmail: 1 } })
      .toArray()
    const byId = new Map(partners.map((p) => [p._id.toHexString(), p]))
    const { t } = await getAdminI18n(ctx.locale)
    const csv = payoutCsv(
      { partner: t('adminv2.commerce.partners.sColPartner'), amount: t('adminv2.commerce.partners.sColAmount'), creditNote: t('adminv2.commerce.partners.sColCreditNote') },
      statements.map((s) => {
        const p = byId.get(s.partnerId.toHexString())
        const method = p ? (revealPayout(p.iban).value ?? revealPayout(p.paypalEmail).value ?? '') : ''
        return { name: p ? `${p.firstName} ${p.lastName}`.trim() : '', method, amount: s.total.amount, creditNoteNumber: s.creditNoteNumber ?? '' }
      }),
    )
    await writeAudit(ctx, { action: 'partners.payoutCsv', target: 'commissionStatements:open', details: { rows: statements.length } })
    return new Response(csv, {
      headers: {
        ...noStore,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${payoutCsvFilename(new Date())}"`,
      },
    })
  } catch (error) {
    return errorResponse(error)
  }
}
