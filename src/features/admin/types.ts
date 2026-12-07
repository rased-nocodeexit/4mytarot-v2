/**
 * Documents of the admin-only collections (not in src/db/collections.ts; see the
 * admin workstream report for the indexes they need).
 */
import type { ObjectId } from 'mongodb'

/** adminAudit — one document per admin mutation. */
export interface AdminAuditDoc {
  _id: ObjectId
  at: Date
  actorId: ObjectId
  actorEmail: string
  /** "users.block", "lexicon.save" … */
  action: string
  /** Affected document / entity, free form ("user:6650…", "lexicon:de:der-narr"). */
  target: string | null
  ok: boolean
  error: string | null
  /** Input summary with secrets removed. */
  details: Record<string, unknown> | null
  ipHash: string | null
}

/** adminMfa — keyed by the admin's user id. */
export interface AdminMfaDoc {
  _id: ObjectId
  /** TOTP secret, AES-256-GCM (crypto.ts). */
  secretEncrypted: string
  /** null while enrollment is pending (secret generated, not yet confirmed). */
  enabledAt: Date | null
  /** Last accepted TOTP counter (replay protection). */
  lastCounter: number | null
  /** SHA-256 hashes of unused one-time recovery codes. */
  recoveryCodeHashes: string[]
  createdAt: Date
  updatedAt: Date
}

/** The shared `sessions` document with the admin's MFA mark. */
export interface AdminSessionDoc {
  _id: string
  userId: ObjectId
  createdAt: Date
  expiresAt: Date
  userAgent: string | null
  mfaVerifiedAt?: Date | null
}

export const REVISION_KINDS = ['lexicon', 'cardArticle', 'guide', 'blog', 'pageContent'] as const
export type RevisionKind = (typeof REVISION_KINDS)[number]

/** contentRevisions — the previous version of a document, written before every save. */
export interface ContentRevisionDoc {
  _id: ObjectId
  kind: RevisionKind
  collection: string
  docId: ObjectId
  /** Full document as it was before the save. */
  snapshot: Record<string, unknown>
  /** What triggered the save ("save", "ai-generate", "restore", "review" …). */
  reason: string
  savedAt: Date
  savedBy: ObjectId
  savedByEmail: string
}

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> }
