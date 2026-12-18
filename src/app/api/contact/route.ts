/**
 * Contact form endpoint (v1 supabase/functions/send-email, type "contact").
 * Contract: see src/features/contact/contact.ts. Mail via the shared mailer
 * (logged to emailLogs as type "contact_form"; "skipped" without SMTP).
 */
import { handleContact } from '@/features/contact/handler'
import { assertSameOrigin } from '@/server/http'

export function POST(request: Request) {
  return handleContact(request, assertSameOrigin)
}
