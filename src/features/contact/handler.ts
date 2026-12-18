/**
 * Contact form endpoint (v1 supabase/functions/send-email, type "contact").
 * Contract: see src/features/contact/contact.ts. Mail via the shared mailer
 * (logged to emailLogs as type "contact_form"; "skipped" without SMTP).
 */
import 'server-only'
import { readJson } from '@/server/http'
import { CONTACT_LIMIT_PER_HOUR, CONTACT_RECIPIENT, contactEmail, contactRequestSchema } from '@/features/contact/contact'
import { sendMail } from '@/server/mailer'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

/** Contact mails per hour from everyone together (the shared allowance is 80, src/server/mailer.ts). */
const CONTACT_ALL_PER_HOUR = 20
const HEADERS = { 'Cache-Control': 'no-store' }
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: HEADERS })

/**
 * The contact form request; `checkOrigin` is the website's assertSameOrigin or, for the app route, assertNotCrossSite.
 */
export async function handleContact(request: Request, checkOrigin: (request: Request) => void): Promise<Response> {
  let body: unknown
  try {
    // Only the site's own form: other sites cannot make visitors' browsers send mail.
    checkOrigin(request)
    body = await readJson(request)
  } catch {
    return json({ ok: false, error: 'invalid', fields: [] }, 400)
  }

  const parsed = contactRequestSchema.safeParse(body)
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? '')))].filter(Boolean)
    return json({ ok: false, error: 'invalid', fields }, 400)
  }
  const data = parsed.data

  // Honeypot filled → a bot. Answer like a success so it learns nothing.
  if (data.website.trim() !== '') return json({ ok: true })

  const requestIpHash = await clientIpHash()
  if (!(await rateLimit(`contact:${requestIpHash}`, CONTACT_LIMIT_PER_HOUR, 60 * 60))) {
    return json({ ok: false, error: 'rate_limited' }, 429)
  }
  // All contact mails together get a small share of the hourly mail allowance, so a flood
  // from many IPs cannot use up what verification, partner and newsletter mails need.
  if (!(await rateLimit('contact:all', CONTACT_ALL_PER_HOUR, 60 * 60))) {
    return json({ ok: false, error: 'rate_limited' }, 429)
  }

  const mail = contactEmail(data)
  const result = await sendMail({ type: 'contact_form', to: CONTACT_RECIPIENT, requestIpHash, ...mail })

  // v1 answered 500 whenever the mail did not go out (not configured, SMTP error); the
  // shared hourly mail limit answers 429.
  if (result.error === 'rate_limited') return json({ ok: false, error: 'rate_limited' }, 429)
  if (result.status !== 'sent') return json({ ok: false, error: 'send_failed' }, 500)
  return json({ ok: true })
}
