/**
 * Pure helpers of the admin partner page (port of v1 AdminPartners.tsx): the per-partner
 * roll-up, the KPI row, the payout CSV and small formatting helpers. Amounts are integer
 * cents everywhere (v1 used euro floats).
 */

export type PartnerStatus = 'pending' | 'approved' | 'rejected' | 'paused'
export const PARTNER_STATUSES: PartnerStatus[] = ['pending', 'approved', 'paused', 'rejected']

export interface PartnerLite {
  id: string
  status: string
}
export interface CommissionLite {
  partnerId: string
  type: string
  status: string
  /** cents */
  commission: number
}
export interface StatementLite {
  partnerId: string
  status: string
  /** cents */
  total: number
  payoutDate: Date | string | null
}
export interface CouponLite {
  partnerId: string | null
  currentUses: number
}

export interface PartnerAggregate {
  redemptions: number
  newCustomers: number
  trial: number
  monthly: number
  annual: number
  /** cents: unsettled commissions + open statements */
  pendingCommission: number
  /** cents: paid statements */
  paid: number
  lastPayout: string | null
}

const iso = (d: Date | string | null): string | null => (d ? (typeof d === 'string' ? new Date(d) : d).toISOString() : null)

/**
 * v1 partnerRows: open commission = commissions not yet settled ('pending'/'released')
 * + credit notes not yet paid; paid = paid statements; last payout = latest payout date.
 */
export function aggregatePartner(
  partnerId: string,
  data: { commissions: CommissionLite[]; statements: StatementLite[]; coupons: CouponLite[]; referralCounts: Record<string, number> },
): PartnerAggregate {
  const commissions = data.commissions.filter((c) => c.partnerId === partnerId)
  const countType = (type: string) => commissions.filter((c) => c.type === type).length
  const redemptions = data.coupons.filter((c) => c.partnerId === partnerId).reduce((s, c) => s + (c.currentUses || 0), 0)
  const statements = data.statements.filter((s) => s.partnerId === partnerId)
  const unsettled = commissions.filter((c) => c.status === 'pending' || c.status === 'released').reduce((s, c) => s + (c.commission || 0), 0)
  const openStatements = statements.filter((s) => s.status === 'open').reduce((s, st) => s + (st.total || 0), 0)
  const paidStatements = statements.filter((s) => s.status === 'paid')
  const paid = paidStatements.reduce((s, st) => s + (st.total || 0), 0)
  let lastPayout: string | null = null
  for (const s of paidStatements) {
    const d = iso(s.payoutDate)
    if (d && (!lastPayout || d > lastPayout)) lastPayout = d
  }
  return {
    redemptions,
    newCustomers: data.referralCounts[partnerId] ?? 0,
    trial: countType('trial'),
    monthly: countType('monthly'),
    annual: countType('annual'),
    pendingCommission: unsettled + openStatements,
    paid,
    lastPayout,
  }
}

export function partnerStats(partners: PartnerLite[], aggregates: Pick<PartnerAggregate, 'pendingCommission' | 'paid'>[]) {
  return {
    total: partners.length,
    pending: partners.filter((p) => p.status === 'pending').length,
    approved: partners.filter((p) => p.status === 'approved').length,
    pendingCommission: aggregates.reduce((s, a) => s + a.pendingCommission, 0),
    paidOut: aggregates.reduce((s, a) => s + a.paid, 0),
  }
}

/** v1 eur(): "12.50 €". */
export const eurPlain = (cents: number) => `${((cents ?? 0) / 100).toFixed(2)} €`

/** Text cells that a spreadsheet would run as a formula get a leading apostrophe. */
function neutraliseFormula(v: string): string {
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
}

/** v1 csvCell: always quoted, quotes doubled. */
export const csvCell = (v: string) => `"${(v ?? '').replace(/"/g, '""')}"`

export interface PayoutCsvRow {
  name: string
  method: string
  /** cents */
  amount: number
  creditNoteNumber: string
}

/** v1 exportPayoutsCsv: header [Partner, IBAN / PayPal, Betrag, Gutschrift-Nr.], amount with 2 decimals. */
export function payoutCsv(header: { partner: string; amount: string; creditNote: string }, rows: PayoutCsvRow[]): string {
  const lines: string[][] = [[header.partner, 'IBAN / PayPal', header.amount, header.creditNote]]
  for (const r of rows) {
    lines.push([neutraliseFormula(r.name), neutraliseFormula(r.method), (r.amount / 100).toFixed(2), neutraliseFormula(r.creditNoteNumber)])
  }
  return lines.map((row) => row.map((cell) => csvCell(String(cell))).join(',')).join('\n')
}

export const payoutCsvFilename = (now: Date) => `affiliate-payouts-${now.toISOString().split('T')[0]}.csv`

/** Shows the first 4 and last 4 characters of an IBAN / the PayPal domain. */
export function maskPayout(value: string | null): string | null {
  if (!value) return null
  if (value.includes('@')) {
    const [local, domain] = value.split('@')
    return `${local.slice(0, 2)}•••@${domain}`
  }
  const v = value.replace(/\s+/g, '')
  return v.length <= 8 ? '••••' : `${v.slice(0, 4)} •••• ${v.slice(-4)}`
}

/** Commission statuses an admin may set by hand (settled ones belong to a statement). */
export const COMMISSION_MANUAL_STATUSES = ['pending', 'released', 'reversed'] as const
export type CommissionManualStatus = (typeof COMMISSION_MANUAL_STATUSES)[number]

export function canChangeCommissionStatus(c: { status: string; statementId: string | null }): boolean {
  return c.status !== 'settled' && !c.statementId
}
