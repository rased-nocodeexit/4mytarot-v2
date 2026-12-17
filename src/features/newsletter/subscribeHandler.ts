/**
 * POST /api/newsletter/subscribe — sign-up for the free daily horoscope by e-mail (double
 * opt-in, src/features/newsletter). Same-origin only, 5 requests per IP and hour. Answers
 * { ok: true } for new, pending and already confirmed addresses alike, and sends the
 * confirmation mail after the response, so the endpoint cannot be used to test addresses.
 */
import 'server-only'
import { after } from 'next/server'
import { getDb } from '@/db/client'
import { sendConfirmation, subscribe, subscribeSchema, SUBSCRIBES_PER_IP_PER_HOUR } from '@/features/newsletter/server'
import { getTranslator } from '@/i18n/server'
import { HttpError } from '@/server/auth/guards'
import { readJson } from '@/server/http'
import { clientIpHash, rateLimit } from '@/server/rateLimit'

const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: HEADERS })

/**
 * The newsletter sign-up request; `checkOrigin` is the website's assertSameOrigin or, for the app route, assertNotCrossSite.
 */
export async function handleSubscribe(request: Request, checkOrigin: (request: Request) => void): Promise<Response> {
  try {
    checkOrigin(request)
  } catch (error) {
    return json({ ok: false, error: error instanceof HttpError ? error.message : 'forbidden' }, 403)
  }

  let body: unknown
  try {
    body = await readJson(request)
  } catch {
    return json({ ok: false, error: 'invalid', fields: [] }, 400)
  }
  const parsed = subscribeSchema.safeParse(body)
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? '')))].filter(Boolean)
    return json({ ok: false, error: 'invalid', fields }, 400)
  }
  const { website, ...input } = parsed.data

  // Honeypot filled → a bot. Answer like a success so it learns nothing.
  if (website.trim() !== '') return json({ ok: true })

  const ipHash = await clientIpHash()
  if (!(await rateLimit(`newsletter:${ipHash}`, SUBSCRIBES_PER_IP_PER_HOUR, 60 * 60))) return json({ ok: false, error: 'rate_limited' }, 429)

  const confirmation = await subscribe(await getDb(), input, ipHash)
  if (confirmation) {
    after(async () => {
      const { t } = await getTranslator(confirmation.locale)
      await sendConfirmation(confirmation, t(`zodiac.${confirmation.sign}`))
    })
  }
  return json({ ok: true })
}
