import { AscendantQuery, appAscendant } from '@/features/app/ascendant'

/**
 * GET /api/app/v1/astro/ascendant?date=YYYY-MM-DD&time=HH:MM&tz=Europe/Berlin&lat=52.52&lon=13.405[&lang=de]
 * → ascendant, sun and moon sign (src/features/app/ascendant.ts). Public, no session; the
 * answer depends only on the query, so it may be cached anywhere.
 */
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams)
  const parsed = AscendantQuery.safeParse(params)
  if (!parsed.success) return Response.json({ error: 'invalid_input', issues: parsed.error.issues }, { status: 400 })
  const chart = appAscendant(parsed.data)
  if (!chart) return Response.json({ error: 'not_computable' }, { status: 422 })
  return Response.json(chart, { headers: { 'Cache-Control': 'public, max-age=86400', 'X-Robots-Tag': 'noindex' } })
}
