import { timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import { getDb } from '@/db/client'
import { applyRevenueCatEvent } from '@/features/billing/revenuecat'
import { noStore, readJson } from '@/server/http'

/** Only what we read; RevenueCat sends many more fields, all kept out of the way. */
const Payload = z.object({
  event: z
    .object({
      id: z.string().min(1).max(200),
      type: z.string().min(1).max(100),
      event_timestamp_ms: z.number().optional(),
      app_user_id: z.string().max(200).nullish(),
      original_app_user_id: z.string().max(200).nullish(),
      aliases: z.array(z.string().max(200)).max(100).nullish(),
      product_id: z.string().max(200).nullish(),
      new_product_id: z.string().max(200).nullish(),
      period_type: z.string().max(40).nullish(),
      purchased_at_ms: z.number().nullish(),
      expiration_at_ms: z.number().nullish(),
      store: z.string().max(40).nullish(),
      environment: z.string().max(40).nullish(),
      original_transaction_id: z.string().max(200).nullish(),
      transaction_id: z.string().max(200).nullish(),
      cancel_reason: z.string().max(60).nullish(),
      transferred_from: z.array(z.string().max(200)).max(100).nullish(),
      transferred_to: z.array(z.string().max(200)).max(100).nullish(),
    })
    .loose(),
})

function authorised(header: string | null, secret: string): boolean {
  const a = Buffer.from(header ?? '')
  const b = Buffer.from(secret)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * POST /api/app/v1/billing/revenuecat — RevenueCat webhook (server to server). Authorised by
 * the Authorization header configured in RevenueCat, equal to REVENUECAT_WEBHOOK_SECRET; the
 * endpoint does not exist (404) while that is unset. Mapping: src/features/billing/revenuecat.ts.
 * 200 for every event taken or deliberately ignored; 5xx makes RevenueCat retry.
 */
export async function POST(request: Request) {
  const secret = process.env.REVENUECAT_WEBHOOK_SECRET?.trim()
  if (!secret) return Response.json({ error: 'not_found' }, { status: 404, headers: noStore })
  if (!authorised(request.headers.get('authorization'), secret)) return Response.json({ error: 'unauthorized' }, { status: 401, headers: noStore })
  let payload: z.infer<typeof Payload>
  try {
    payload = Payload.parse(await readJson(request, 256 * 1024))
  } catch {
    return Response.json({ error: 'invalid_payload' }, { status: 400, headers: noStore })
  }
  try {
    const result = await applyRevenueCatEvent(await getDb(), payload.event)
    if (result.outcome !== 'applied') console.log(`[revenuecat] ${payload.event.type} ${payload.event.id}: ${result.outcome}${result.reason ? ` (${result.reason})` : ''}`)
    return Response.json({ ok: true, ...result }, { headers: noStore })
  } catch (error) {
    console.error('[revenuecat] event failed', payload.event.type, payload.event.id, error)
    return Response.json({ error: 'server_error' }, { status: 500, headers: noStore })
  }
}
