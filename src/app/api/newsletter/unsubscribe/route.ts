/**
 * Unsubscribe from the daily horoscope mail (src/features/newsletter).
 *
 * GET  /api/newsletter/unsubscribe?token=…&lang=… — the link in every mail: unsubscribes at
 *      once and redirects to the horoscope page with ?newsletter=unsubscribed (or =invalid).
 * POST same URL — RFC 8058 one-click (List-Unsubscribe-Post: List-Unsubscribe=One-Click),
 *      sent by the mailbox provider from its servers, so no same-origin check: the secret
 *      token is the authorisation. Answers 200 / 400 without a redirect.
 */
import { getDb } from '@/db/client'
import { LINK_HEADERS, resultLocation, unsubscribe } from '@/features/newsletter/server'

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const result = await unsubscribe(await getDb(), params.get('token'))
  return new Response(null, { status: 303, headers: { ...LINK_HEADERS, Location: resultLocation(result, params.get('lang')) } })
}

export async function POST(request: Request) {
  const result = await unsubscribe(await getDb(), new URL(request.url).searchParams.get('token'))
  const ok = result.status === 'unsubscribed'
  return Response.json({ ok }, { status: ok ? 200 : 400, headers: LINK_HEADERS })
}
