/**
 * Partner payout details (IBAN / PayPal) at rest: one format for the whole app, owned by
 * the admin (src/features/admin/commerce/payout.ts: AES-256-GCM "<iv>.<tag>.<data>" with
 * SETTINGS_ENCRYPTION_KEY, the same as the SMTP password). Values migrated from v1 are
 * plain text and keep working. Without a valid key (local development) values are
 * stored as entered, so the public signup still works.
 */
import { hasEncryptionKey } from '@/features/admin/crypto'
import { revealPayout as reveal, sealPayout as seal } from '@/features/admin/commerce/payout'

export function sealPayout(value: string | null): string | null {
  if (!value) return null
  return hasEncryptionKey() ? seal(value) : value
}

/** Plain value, or null when it is encrypted but cannot be read (missing/wrong key). */
export function revealPayout(stored: string | null | undefined): string | null {
  return reveal(stored).value
}

/** "CH93 •••• 2957" for lists. */
export function maskIban(iban: string | null): string | null {
  if (!iban) return null
  const clean = iban.replace(/\s+/g, '')
  return clean.length <= 8 ? clean : `${clean.slice(0, 4)} •••• ${clean.slice(-4)}`
}
