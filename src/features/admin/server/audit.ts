import 'server-only'
import { ObjectId } from 'mongodb'
import { clientIpHash } from '@/server/rateLimit'
import type { AdminContext } from './guard'
import { sanitizeDetails } from '../sanitize'
import { adminCollections } from './db'

export async function writeAudit(
  ctx: Pick<AdminContext, 'user'>,
  entry: { action: string; target?: string | null; ok?: boolean; error?: string | null; details?: unknown },
): Promise<void> {
  try {
    const { audit } = await adminCollections()
    let ipHash: string | null = null
    try {
      ipHash = await clientIpHash()
    } catch {
      ipHash = null
    }
    await audit.insertOne({
      _id: new ObjectId(),
      at: new Date(),
      actorId: ctx.user._id,
      actorEmail: ctx.user.email,
      action: entry.action,
      target: entry.target ?? null,
      ok: entry.ok ?? true,
      error: entry.error ?? null,
      details: (sanitizeDetails(entry.details ?? null) as Record<string, unknown> | null) ?? null,
      ipHash,
    })
  } catch (error) {
    // Never fail the admin action because the audit insert failed; log loudly instead.
    console.error('[admin-audit] write failed', error)
  }
}
