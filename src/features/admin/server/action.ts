import 'server-only'
import { unstable_rethrow } from 'next/navigation'
import { z } from 'zod'
import { HttpError } from '@/server/auth/guards'
import type { ActionResult } from '../types'
import { writeAudit } from './audit'
import { requireAdmin, type AdminContext } from './guard'

/** Thrown inside a handler to return a user-facing error code (translated on the client). */
export class AdminError extends Error {
  constructor(
    public code: string,
    public fieldErrors?: Record<string, string[]>,
  ) {
    super(code)
  }
}

export interface ActionContext extends AdminContext {
  /** Sets the audit target / extra details for this call (defaults: none / sanitised input). */
  audit: (target: string | null, details?: unknown) => void
}

interface Options {
  /** Write an adminAudit entry (default true; false for read-only actions). */
  audit?: boolean
  /** MFA verification step itself must run before MFA is verified. */
  allowUnverifiedMfa?: boolean
  /** MFA enrolment itself must run before MFA is enrolled (it is mandatory, see guard.ts). */
  allowUnenrolled?: boolean
}

/**
 * Every admin server action goes through here:
 *   1. requireRole('admin') + MFA check (requireAdmin)
 *   2. zod validation of the input
 *   3. the handler
 *   4. an adminAudit entry (success and failure)
 * Results are plain `{ ok, data } | { ok: false, error }` objects so client code never
 * has to catch.
 *
 *   'use server'
 *   export const saveThing = adminAction('things.save', Schema, async (input, ctx) => { … })
 */
export function adminAction<S extends z.ZodType, R>(
  name: string,
  schema: S,
  handler: (input: z.output<S>, ctx: ActionContext) => Promise<R>,
  options: Options = {},
): (input: z.input<S>) => Promise<ActionResult<R>> {
  return async (raw) => {
    let ctx: AdminContext
    try {
      ctx = await requireAdmin({ allowUnverifiedMfa: options.allowUnverifiedMfa, allowUnenrolled: options.allowUnenrolled })
    } catch (error) {
      unstable_rethrow(error)
      if (error instanceof HttpError) return { ok: false, error: error.message }
      console.error(`[admin:${name}]`, error)
      return { ok: false, error: 'server_error' }
    }
    const parsed = schema.safeParse(raw)
    if (!parsed.success) {
      const flat = z.flattenError(parsed.error)
      return { ok: false, error: 'invalid_input', fieldErrors: flat.fieldErrors as Record<string, string[]> }
    }
    let target: string | null = null
    let details: unknown = parsed.data
    const actionCtx: ActionContext = {
      ...ctx,
      audit: (t, d) => {
        target = t
        if (d !== undefined) details = d
      },
    }
    const shouldAudit = options.audit !== false
    try {
      const data = await handler(parsed.data, actionCtx)
      if (shouldAudit) await writeAudit(ctx, { action: name, target, details })
      return { ok: true, data }
    } catch (error) {
      unstable_rethrow(error)
      const duplicate = (error as { code?: number })?.code === 11000
      const code =
        error instanceof AdminError
          ? error.code
          : error instanceof HttpError
            ? error.message
            : duplicate
              ? 'duplicate'
              : 'server_error'
      if (!(error instanceof AdminError) && !duplicate) console.error(`[admin:${name}]`, error)
      if (shouldAudit) await writeAudit(ctx, { action: name, target, details, ok: false, error: code })
      return {
        ok: false,
        error: code,
        fieldErrors: error instanceof AdminError ? error.fieldErrors : undefined,
      }
    }
  }
}

/** Common zod pieces for admin inputs. */
export const zObjectId = z.string().regex(/^[a-f0-9]{24}$/, 'invalid_id')
