'use client'

import { useI18n } from '@/i18n/client'
import type { Tone } from '../ui/server'

export const PARTNER_TONE: Record<string, Tone> = { pending: 'warning', approved: 'success', paused: 'neutral', rejected: 'danger' }
export const STATEMENT_TONE: Record<string, Tone> = { open: 'warning', paid: 'success' }
export const COMMISSION_TONE: Record<string, Tone> = { pending: 'warning', released: 'info', settled: 'success', reversed: 'danger' }

/** The v1 AdminPartners text table (L.*), now adminv2.commerce.partners.* messages. */
export function usePartnerText() {
  const { t } = useI18n()
  return (key: string, vars?: Record<string, string | number>) => t(`adminv2.commerce.partners.${key}`, vars)
}
