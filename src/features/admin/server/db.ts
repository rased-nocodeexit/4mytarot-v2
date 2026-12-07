import 'server-only'
import { getDb } from '@/db/client'
import type { AdminAuditDoc, AdminMfaDoc, AdminSessionDoc, ContentRevisionDoc } from '../types'

/** Admin-only collections (typed here, not in the shared collection map). */
export async function adminCollections() {
  const db = await getDb()
  return {
    db,
    audit: db.collection<AdminAuditDoc>('adminAudit'),
    mfa: db.collection<AdminMfaDoc>('adminMfa'),
    sessions: db.collection<AdminSessionDoc>('sessions'),
    revisions: db.collection<ContentRevisionDoc>('contentRevisions'),
  }
}
