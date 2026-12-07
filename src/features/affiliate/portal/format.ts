/** Formatting and label keys of the partner portal (v1 usePartnerData + partnerLabels). */
import { STATUS_PILL } from '@/features/member/ui'
import type { Locale } from '@/routes/locales'

const TAGS: Record<Locale, string> = {
  de: 'de-DE',
  en: 'en-GB',
  es: 'es-ES',
  it: 'it-IT',
  fr: 'fr-FR',
  tr: 'tr-TR',
}
export const localeTag = (locale: Locale) => TAGS[locale] ?? 'de-DE'

/** Cents → "4,70 €" in the page language. */
export function formatEur(cents: number, locale: Locale): string {
  return new Intl.NumberFormat(localeTag(locale), {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)
}

export function formatDate(value: Date | string | null | undefined, locale: Locale): string {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString(localeTag(locale), { timeZone: 'Europe/Zurich' })
}

export function formatMonth(month: string, locale: Locale): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(localeTag(locale), {
    month: 'short',
    timeZone: 'UTC',
  })
}

export const COMMISSION_TYPE_KEYS: Record<string, string> = {
  trial: 'partner.commissions.typeTrial',
  monthly: 'partner.commissions.typeMonthly',
  annual: 'partner.commissions.typeAnnual',
  upgrade: 'partner.commissions.typeUpgrade',
  refund_adjustment: 'partner.commissions.typeAdjustment',
}

/** v2 stores v1 "cancelled" as "reversed". */
export const COMMISSION_STATUS_KEYS: Record<string, string> = {
  pending: 'partner.commissions.statusPending',
  released: 'partner.commissions.statusReleased',
  settled: 'partner.commissions.statusSettled',
  reversed: 'partner.commissions.statusCancelled',
}

export function commissionStatusClass(status: string): string {
  switch (status) {
    case 'released':
      return STATUS_PILL.success
    case 'settled':
      return STATUS_PILL.info
    case 'reversed':
      return STATUS_PILL.danger
    default:
      return STATUS_PILL.warning
  }
}

export const PARTNER_STATUS_KEYS: Record<string, string> = {
  pending: 'partner.status.pending',
  approved: 'partner.status.approved',
  rejected: 'partner.status.rejected',
  paused: 'partner.status.paused',
}

export function partnerStatusClass(status: string): string {
  switch (status) {
    case 'approved':
      return STATUS_PILL.success
    case 'rejected':
      return STATUS_PILL.danger
    case 'paused':
      return STATUS_PILL.warning
    default:
      return STATUS_PILL.neutral
  }
}

export type GateReason = 'pending' | 'rejected' | 'noCode'

/** v1 partnerGateReason: why the portal cannot show numbers yet (paused is a banner, not a wall). */
export function partnerGateReason(partner: { status: string; discountCode: string | null } | null): GateReason | null {
  if (!partner || partner.status === 'pending') return 'pending'
  if (partner.status === 'rejected') return 'rejected'
  if (!partner.discountCode) return 'noCode'
  return null
}
