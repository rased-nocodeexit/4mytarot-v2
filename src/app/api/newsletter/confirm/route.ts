/**
 * The link in the confirmation mail (double opt-in), scanner-proof:
 *
 * GET  /api/newsletter/confirm?token=…&lang=… — changes nothing. A valid, unexpired link shows
 *      a small page in the subscriber's language with one "Confirm subscription" button;
 *      an already confirmed link redirects with ?newsletter=confirmed, anything else with
 *      ?newsletter=invalid. Mail security scanners that open links therefore confirm nothing.
 * POST same endpoint, form body token (+ lang) — sent by that button, same origin only.
 *      Only this confirms; it redirects to the subscriber's daily horoscope page.
 */
import { getDb } from '@/db/client'
import { confirmPageHtml } from '@/features/newsletter/confirmPage'
import { checkConfirmation, confirmSubscription, LINK_HEADERS, resultLocation } from '@/features/newsletter/server'
import { getTranslator } from '@/i18n/server'
import { href } from '@/routes/registry'
import { assertSameOrigin } from '@/server/http'

const redirect = (location: string) => new Response(null, { status: 303, headers: { ...LINK_HEADERS, Location: location } })

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const token = params.get('token')
  const check = await checkConfirmation(await getDb(), token)
  if (check.status !== 'pending') return redirect(resultLocation(check, params.get('lang')))
  const { t } = await getTranslator(check.locale)
  const html = confirmPageHtml({
    locale: check.locale,
    signName: t(`zodiac.${check.sign}`),
    token: token as string,
    backHref: href(check.locale, { key: 'dailyHoroscopeSign', sign: check.sign }),
  })
  // same-origin (not no-referrer): the button's POST must carry this site's Origin.
  return new Response(html, { headers: { ...LINK_HEADERS, 'Referrer-Policy': 'same-origin', 'Content-Type': 'text/html; charset=utf-8' } })
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request)
  } catch {
    return Response.json({ ok: false, error: 'forbidden' }, { status: 403, headers: LINK_HEADERS })
  }
  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return Response.json({ ok: false, error: 'invalid' }, { status: 400, headers: LINK_HEADERS })
  }
  const lang = form.get('lang')
  const result = await confirmSubscription(await getDb(), form.get('token'))
  return redirect(resultLocation(result, typeof lang === 'string' ? lang : null))
}
