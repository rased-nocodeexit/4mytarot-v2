/**
 * End-to-end API flow against a running production build, with the mocks of
 * scripts/e2e/mocks.mjs standing in for SMTP, Gemini and Stripe (signed test webhooks).
 *
 *   npx tsx scripts/e2e/smoke.ts --base=http://localhost:4811
 *
 * Covers: sign-up → verification mail + code → login → profile → saved readings →
 * premium gate → Stripe webhook (signed, replayed) → entitlements → AI generation →
 * credit consumption → subscription webhook → contact mail → password reset by mail →
 * checkout without Stripe key → cron auth → partner signup → CSRF → account deletion.
 * Leaves no data behind (the test user, partner and their logs are removed at the end).
 */
import { MongoClient } from 'mongodb'
import Stripe from 'stripe'
import { firstSentence } from './ai-answers.mjs'

const arg = (name: string, fallback: string) =>
  process.argv
    .find((a) => a.startsWith(`--${name}=`))
    ?.split('=')
    .slice(1)
    .join('=') ?? fallback
const BASE = arg('base', 'http://localhost:4811').replace(/\/$/, '')
const INBOX = arg('inbox', 'http://127.0.0.1:4899')
const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? 'whsec_e2e_local'
const CRON_SECRET = process.env.CRON_SECRET ?? 'e2e-cron-secret'
const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017'
const MONGODB_DB = process.env.MONGODB_DB ?? '4mytarot'

const stamp = Date.now()
const EMAIL = `e2e+${stamp}@example.test`
const PARTNER_EMAIL = `e2e-partner+${stamp}@example.test`
const PASSWORD = `Mondlicht-${stamp}-x`
const NEW_PASSWORD = `Sonnenlicht-${stamp}-y`

let cookie = ''
const results: { step: string; ok: boolean; detail?: string }[] = []

async function call(method: string, path: string, body?: unknown, opts: { origin?: boolean; headers?: Record<string, string> } = {}) {
  const headers: Record<string, string> = { ...(opts.headers ?? {}) }
  if (body !== undefined && !headers['Content-Type']) headers['Content-Type'] = 'application/json'
  if (opts.origin !== false) headers.Origin = BASE
  if (cookie) headers.Cookie = cookie
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    redirect: 'manual',
  })
  const setCookie = res.headers.getSetCookie?.() ?? []
  for (const c of setCookie) {
    const [pair] = c.split(';')
    if (/session=/.test(pair)) cookie = /=\s*$/.test(pair) || /Max-Age=0|expires=Thu, 01 Jan 1970/i.test(c) ? '' : pair
  }
  const text = await res.text()
  let json: unknown = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = text
  }
  return { status: res.status, json: json as Record<string, any> } // eslint-disable-line @typescript-eslint/no-explicit-any
}

function check(step: string, ok: boolean, detail?: unknown) {
  results.push({ step, ok, detail: ok ? undefined : typeof detail === 'string' ? detail : JSON.stringify(detail)?.slice(0, 300) })
  console.log(`${ok ? '✓' : '✗'} ${step}${ok ? '' : `  → ${typeof detail === 'string' ? detail : JSON.stringify(detail)?.slice(0, 300)}`}`)
}

async function mailsTo(address: string) {
  const all = (await (await fetch(`${INBOX}/__mails`)).json()) as { to: string[]; subject: string; body: string; headers: Record<string, string> }[]
  return all.filter((m) => m.to.includes(address))
}

async function waitForMail(address: string, count: number) {
  for (let i = 0; i < 40; i++) {
    const list = await mailsTo(address)
    if (list.length >= count) return list
    await new Promise((r) => setTimeout(r, 250))
  }
  return mailsTo(address)
}

function signedWebhook(event: object) {
  const payload = JSON.stringify(event)
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: WEBHOOK_SECRET })
  return call('POST', '/api/stripe-webhook/', payload, { origin: false, headers: { 'stripe-signature': header, 'Content-Type': 'application/json' } })
}

async function main() {
  await fetch(`${INBOX}/__mails`, { method: 'DELETE' })

  // ---- Health and protections ---------------------------------------------------------
  check('health', (await call('GET', '/api/health/')).status === 200)
  const noOrigin = await call('POST', '/api/auth/login/', { email: EMAIL, password: PASSWORD }, { origin: false })
  check('CSRF: POST without Origin is refused (403)', noOrigin.status === 403, noOrigin)

  // ---- Sign-up and e-mail verification ------------------------------------------------
  const noAge = await call('POST', '/api/auth/register/', { email: EMAIL, password: PASSWORD, locale: 'de' })
  check('register without the 18+ confirmation is refused (400)', noAge.status === 400, noAge)
  const reg = await call('POST', '/api/auth/register/', { email: EMAIL, password: PASSWORD, locale: 'de', ageVerified: true })
  check('register', reg.status === 200 || reg.status === 201, reg)
  const [verifyMail] = await waitForMail(EMAIL, 1)
  check('verification mail delivered over SMTP', Boolean(verifyMail), 'no mail captured')
  const code = verifyMail?.body.match(/\b(\d{6})\b/)?.[1]
  check(
    'verification mail carries a 6-digit code and a link',
    Boolean(code) && /\/api\/auth\/verify\/\?token=/.test(verifyMail?.body ?? ''),
    verifyMail?.body.slice(0, 200),
  )
  const early = await call('POST', '/api/auth/login/', { email: EMAIL, password: PASSWORD })
  check('login before verification is refused (403 email_not_verified)', early.status === 403 && early.json?.error === 'email_not_verified', early)
  const wrong = await call('POST', '/api/auth/verify-code/', { email: EMAIL, code: code === '000000' ? '111111' : '000000' })
  check('wrong verification code is refused', wrong.status >= 400, wrong)
  const verified = await call('POST', '/api/auth/verify-code/', { email: EMAIL, code })
  check('verify with code', verified.status === 200, verified)
  const again = await call('POST', '/api/auth/register/', { email: EMAIL, password: PASSWORD, locale: 'de', ageVerified: true })
  check('register again with a verified address is refused (409)', again.status === 409 && again.json?.error === 'user_exists', again)

  // ---- Login and account --------------------------------------------------------------
  cookie = ''
  const anonUnlock = await call('POST', '/api/readings/unlock/', {})
  check('reading unlock needs an account (401)', anonUnlock.status === 401, anonUnlock)
  const login = await call('POST', '/api/auth/login/', { email: EMAIL, password: PASSWORD })
  check('login sets the session cookie', login.status === 200 && Boolean(cookie), { status: login.status, cookie })
  const me = await call('GET', '/api/me/')
  check('GET /api/me → authenticated, no entitlements', me.json?.status === 'authenticated' && me.json?.entitlements?.premium === false, me.json)
  const userId: string = me.json?.user?.id
  const basic = { key: `smoke-free-${stamp}-xxxxxx`, locale: 'de', layout: 'basic', sun: null, perspective: 'current', seed: 7,
    cards: ['past', 'present', 'future'].map((position, i) => ({ id: i, reversed: false, position })) }
  const freeUnlock = await call('POST', '/api/readings/unlock/', basic)
  check('free account: the reading stays locked, no paid texts sent', freeUnlock.status === 200 && freeUnlock.json?.unlocked === false && freeUnlock.json?.messages === null, freeUnlock.json)
  const profile = await call('PATCH', '/api/me/profile/', { displayName: 'E2E Tester', signs: { sun: 'leo', moon: 'pisces' } })
  check('profile update (name, sun and moon sign)', profile.status === 200, profile)
  const me2 = await call('GET', '/api/me/')
  check('profile change visible in /api/me', me2.json?.user?.displayName === 'E2E Tester' && me2.json?.user?.signs?.sun === 'leo', me2.json?.user)

  // ---- Readings -----------------------------------------------------------------------
  const saved = await call('POST', '/api/readings/', {
    topic: 'love',
    subtopic: null,
    question: 'Wie entwickelt sich meine Beziehung?',
    layout: 'basic',
    cards: [
      { cardId: 0, reversed: false, position: 'past' },
      { cardId: 6, reversed: true, position: 'present' },
      { cardId: 17, reversed: false, position: 'future' },
    ],
    sunSign: 'leo',
    moonSign: 'pisces',
  })
  check('save a reading', saved.status === 201 && Boolean(saved.json?.id), saved)
  const list = await call('GET', '/api/readings/')
  check(
    'saved reading is listed',
    (list.json?.readings ?? []).some((r: { id: string }) => r.id === saved.json?.id),
    list.json,
  )
  const del = await call('DELETE', `/api/readings/${saved.json?.id}/`)
  check('delete the reading', del.status === 200, del)
  const session = await call('POST', '/api/reading-sessions/', { topic: 'love', subtopic: null, layout: 'basic', cardCount: 3, isPremium: false })
  check('reading-session statistics', session.status === 200, session)

  // ---- Premium gate, then a purchase via Stripe webhook -------------------------------
  const gated = await call('POST', '/api/personal/morning-impulse/', { locale: 'de' })
  check('premium AI feature is locked without a purchase (403)', gated.status === 403, gated)
  const checkout = await call('POST', '/api/checkout/', { product: 'single', locale: 'de', coupon: null, cancelPath: '/de/preise/' })
  check('checkout without a Stripe key answers 503 (not a crash)', checkout.status === 503, checkout)

  const sessionId = `cs_test_e2e_${stamp}`
  const completed = {
    id: `evt_e2e_${stamp}_1`,
    object: 'event',
    type: 'checkout.session.completed',
    api_version: '2025-01-27.acacia',
    created: Math.floor(stamp / 1000),
    data: {
      object: {
        id: sessionId,
        object: 'checkout.session',
        mode: 'payment',
        payment_status: 'paid',
        customer: `cus_e2e_${stamp}`,
        payment_intent: `pi_e2e_${stamp}`,
        amount_total: 399,
        currency: 'eur',
        metadata: { user_id: userId, plan_type: 'premium' },
      },
    },
  }
  const bad = await call('POST', '/api/stripe-webhook/', JSON.stringify(completed), {
    origin: false,
    headers: { 'stripe-signature': 't=1,v1=forged', 'Content-Type': 'application/json' },
  })
  check('webhook with a forged signature is refused (400)', bad.status === 400, bad)
  const wh1 = await signedWebhook(completed)
  check('signed checkout.session.completed accepted', wh1.status === 200, wh1)
  const wh2 = await signedWebhook(completed)
  check('same event replayed is acknowledged (idempotent)', wh2.status === 200, wh2)
  const me3 = await call('GET', '/api/me/')
  const e3 = me3.json?.entitlements
  check('purchase → premium with exactly 1 credit (no double booking)', e3?.premium === true && e3?.singleReadings === 1 && e3?.premiumReadings === 1, e3)

  // ---- AI generation through the Gemini mock ------------------------------------------
  const ai = await call('POST', '/api/personal/morning-impulse/', { locale: 'de' })
  check(
    'AI morning impulse generated and parsed',
    ai.status === 200 && String(ai.json?.content?.message ?? '').startsWith(firstSentence('de')) && ai.json?.isNew === true,
    ai.json,
  )
  const aiAgain = await call('POST', '/api/personal/morning-impulse/', { locale: 'de' })
  check('second request returns the stored text (no second AI call)', aiAgain.status === 200 && aiAgain.json?.isNew === false, aiAgain.json)

  // ---- Unlocking a reading uses the credit (server-side, once per reading) ------------
  const celtic = (key: string, first = 10) => ({
    key,
    locale: 'de',
    layout: 'celticCross',
    cards: ['situation', 'obstacle', 'foundation', 'recentPast', 'potential'].map((position, i) => ({ id: first + i, reversed: i === 1, position })),
    sun: 'leo',
    perspective: 'nextWeeks',
    seed: 1234,
  })
  const keyA = `smoke-a-${stamp}-xxxxxxxx`
  const un1 = await call('POST', '/api/readings/unlock/', celtic(keyA))
  check(
    'unlock with a premium credit: paid texts and server-made 3-month perspective',
    un1.status === 200 && un1.json?.unlocked === true && un1.json?.access?.astroAnalysis === true &&
      typeof un1.json?.messages?.['legung.result.closingImpulse.general'] !== 'undefined' && typeof un1.json?.premium?.timePerspective?.month1 === 'string',
    { status: un1.status, unlocked: un1.json?.unlocked, access: un1.json?.access },
  )
  const meUsed = await call('GET', '/api/me/')
  check('…the credit is used', meUsed.json?.entitlements?.singleReadings === 0, meUsed.json?.entitlements)
  const un2 = await call('POST', '/api/readings/unlock/', celtic(keyA))
  check('…asking again for the same reading keeps it open (no second credit needed)', un2.json?.unlocked === true && un2.json?.premium?.timePerspective?.month1 === un1.json?.premium?.timePerspective?.month1, un2.json?.access)
  const un3 = await call('POST', '/api/readings/unlock/', celtic(keyA, 30))
  check('…the same key with other cards is refused (409)', un3.status === 409 && un3.json?.error === 'reading_changed', un3)
  const un4 = await call('POST', '/api/readings/unlock/', celtic(`smoke-b-${stamp}-xxxxxxxx`, 30))
  check('…a new reading without credit stays locked, without paid texts', un4.status === 200 && un4.json?.unlocked === false && un4.json?.messages === null && un4.json?.premium === null, un4.json)

  // ---- Subscription via webhook -------------------------------------------------------
  const periodEnd = Math.floor(stamp / 1000) + 30 * 86400
  const sub = {
    id: `evt_e2e_${stamp}_2`,
    object: 'event',
    type: 'customer.subscription.created',
    api_version: '2025-01-27.acacia',
    created: Math.floor(stamp / 1000),
    data: {
      object: {
        id: `sub_e2e_${stamp}`,
        object: 'subscription',
        customer: `cus_e2e_${stamp}`,
        status: 'active',
        cancel_at_period_end: false,
        metadata: { user_id: userId },
        current_period_start: Math.floor(stamp / 1000),
        current_period_end: periodEnd,
        items: {
          data: [
            {
              current_period_start: Math.floor(stamp / 1000),
              current_period_end: periodEnd,
              price: { id: 'price_1UBFYUPPgZkPKQSHfGrl5UHw', product: 'prod_TuUs7HW5h3N3b0' },
            },
          ],
        },
      },
    },
  }
  const wh3 = await signedWebhook(sub)
  check('signed customer.subscription.created accepted', wh3.status === 200, wh3)
  const me4 = await call('GET', '/api/me/')
  check(
    'subscription active → monthly',
    me4.json?.entitlements?.subscription === true && me4.json?.entitlements?.subscriptionType === 'monthly',
    me4.json?.entitlements,
  )
  const payments = await call('GET', '/api/me/payments/')
  check('payment history lists the purchase', payments.status === 200 && (payments.json?.payments ?? []).length >= 1, payments.json)

  // ---- Astrology APIs, with the exact bodies the astrology pages send ------------------
  const astro = await call('PATCH', '/api/me/astro/', {
    birth: { date: '1990-08-10', time: '14:30', place: 'Bern, Schweiz' },
    signs: { sun: 'leo', moon: 'pisces', rising: null },
  })
  check('astro profile save (PATCH /api/me/astro)', astro.status === 200 && astro.json?.ok === true, astro)
  const me5 = await call('GET', '/api/me/')
  check(
    'astro profile visible in /api/me',
    me5.json?.user?.birth?.date === '1990-08-10' && me5.json?.user?.birth?.place === 'Bern, Schweiz',
    me5.json?.user?.birth,
  )
  const person = (name: string, birthDate: string, sunSign: string, chineseSign: string) => ({
    name,
    birthDate,
    birthTime: null,
    sunSign,
    moonSign: null,
    chineseSign,
  })
  const compat = await call('POST', '/api/compatibility-analyses/', {
    person1: person('A', '1990-08-10', 'leo', 'horse'),
    person2: person('B', '1992-03-01', 'pisces', 'monkey'),
    westernScore: 72,
    moonScore: null,
    chineseScore: 64,
    combinedScore: 69,
    analysisData: { westernDynamics: 'Feuer trifft Wasser.', chineseDynamics: 'Pferd und Affe.', moonDynamics: null },
  })
  check('save a compatibility analysis', (compat.status === 200 || compat.status === 201) && Boolean(compat.json?.id), compat)
  const shareReq = { kind: 'compatibility', id: compat.json?.id, lang: 'de' }
  const shared = await call('POST', '/api/share/', shareReq)
  const sharedPath = shared.json?.url ? new URL(shared.json.url).pathname : ''
  const pageText = async (path: string) => (path ? await (await fetch(BASE + path)).text() : '')
  const sharedPage = await pageText(sharedPath)
  check('share link of the analysis opens', shared.status === 200 && sharedPage.includes('Feuer trifft Wasser'), { share: shared.status, path: sharedPath })
  const unshared = await call('DELETE', '/api/share/', shareReq)
  const deadPage = await pageText(sharedPath)
  check('…withdrawn, the old link no longer shows the analysis', unshared.status === 200 && Boolean(sharedPath) && !deadPage.includes('Feuer trifft Wasser'), { unshared: unshared.status })
  const reshared = await call('POST', '/api/share/', shareReq)
  check('…sharing again makes a new link', reshared.status === 200 && reshared.json?.url !== shared.json?.url, reshared.json)
  const compatDel = await call('DELETE', `/api/compatibility-analyses/${compat.json?.id}/`)
  check('delete the compatibility analysis', compatDel.status === 200, compatDel)
  const daily = await call('GET', '/api/personal/daily-horoscope/?sign=leo&locale=de')
  check('personal daily horoscope (premium)', daily.status === 200 && 'horoscope' in (daily.json ?? {}), daily)
  const weekly = await call('GET', '/api/personal/weekly-horoscope/?sign=leo&locale=de')
  check('personal weekly horoscope (premium)', weekly.status === 200 && 'horoscope' in (weekly.json ?? {}), weekly)
  const area = await call('GET', '/api/personal/life-area-horoscope/?area=love&sign=leo&locale=de')
  check('personal life-area horoscope (premium)', area.status === 200 && 'horoscope' in (area.json ?? {}), area)
  const badArea = await call('GET', '/api/personal/life-area-horoscope/?area=nonsense&sign=leo&locale=de')
  check('unknown life area → 400', badArea.status === 400, badArea)
  const chartGet = await call('GET', '/api/personal/astro-chart/?sun=leo&moon=pisces&rising=&lang=de')
  check('astro chart cache lookup', chartGet.status === 200 && 'analysis' in (chartGet.json ?? {}), chartGet)
  const chartPost = await call('POST', '/api/personal/astro-chart/', { sunSign: 'leo', moonSign: 'pisces', risingSign: '', language: 'de' })
  check(
    'astro chart analysis generated, parsed and cached',
    chartPost.status === 200 && String(chartPost.json?.personalityAnalysis ?? '').startsWith(firstSentence('de')),
    chartPost,
  )
  const chartCached = await call('GET', '/api/personal/astro-chart/?sun=leo&moon=pisces&rising=&lang=de')
  check('astro chart is served from the cache afterwards', String(chartCached.json?.analysis?.personalityAnalysis ?? '').startsWith(firstSentence('de')), chartCached.json)

  // ---- Pricing helpers ----------------------------------------------------------------
  const coupon = await call('POST', '/api/coupons/validate/', { code: 'NO-SUCH-CODE' })
  check('unknown coupon → valid:false', coupon.json?.valid === false, coupon)
  const portal = await call('POST', '/api/billing/portal/', { locale: 'de' })
  check('billing portal without a Stripe key answers 503', portal.status === 503, portal)

  // ---- Contact form -------------------------------------------------------------------
  const contact = await call('POST', '/api/contact/', {
    name: 'E2E',
    email: EMAIL,
    subject: 'Test',
    message: 'Eine Testnachricht über das Kontaktformular.',
    language: 'de',
    website: '',
  })
  check('contact form', contact.status === 200, contact)
  const contactMails = await waitForMail('kontakt@4mytarot.com', 1)
  check(
    'contact mail reaches kontakt@4mytarot.com with Reply-To',
    contactMails.some((m) => m.headers['reply-to']?.includes(EMAIL)),
    contactMails.map((m) => m.subject),
  )

  // ---- Visitor statistics (cookieless page views) -------------------------------------
  const browserUa = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' }
  const visit = await call('POST', '/api/visit/', { path: '/de/mondkalender/', referrer: 'https://www.google.com/' }, { headers: browserUa })
  check('page view counted (204)', visit.status === 204, visit)
  const visitCrossSite = await call('POST', '/api/visit/', { path: '/de/' }, { origin: false, headers: browserUa })
  check('page view without own Origin refused (403)', visitCrossSite.status === 403, visitCrossSite)
  const visitForeign = await call('POST', '/api/visit/', { path: 'https://example.com/de/' }, { headers: browserUa })
  check('page view with a foreign path refused (400)', visitForeign.status === 400, visitForeign)

  // ---- Password reset by mail ---------------------------------------------------------
  const forgot = await call('POST', '/api/auth/forgot/', { email: EMAIL, locale: 'de' })
  check('forgot password', forgot.status === 200, forgot)
  const all = await waitForMail(EMAIL, 2)
  const token = all
    .map((m) => m.body.match(/token=([A-Za-z0-9_-]{20,})/)?.[1])
    .filter(Boolean)
    .pop()
  check(
    'reset mail carries a token link',
    Boolean(token),
    all.map((m) => m.subject),
  )
  const reset = await call('POST', '/api/auth/reset/', { token, password: NEW_PASSWORD })
  check('reset password', reset.status === 200, reset)
  cookie = ''
  const oldLogin = await call('POST', '/api/auth/login/', { email: EMAIL, password: PASSWORD })
  check('old password no longer works', oldLogin.status === 401 || oldLogin.status === 400, oldLogin)
  const newLogin = await call('POST', '/api/auth/login/', { email: EMAIL, password: NEW_PASSWORD })
  check('new password works', newLogin.status === 200 && Boolean(cookie), newLogin)

  // ---- Cron auth ----------------------------------------------------------------------
  const cronNo = await call('POST', '/api/cron/release-affiliate-commissions/', {}, { origin: false })
  check('cron job without secret is refused', cronNo.status === 401 || cronNo.status === 403, cronNo)
  const cronYes = await call('POST', '/api/cron/release-affiliate-commissions/', {}, { origin: false, headers: { Authorization: `Bearer ${CRON_SECRET}` } })
  check('cron job with secret runs', cronYes.status === 200, cronYes)

  // ---- Partner signup -----------------------------------------------------------------
  const partnerBody = {
    firstName: 'Luna',
    lastName: 'Test',
    company: null,
    address: 'Teststrasse 1, 4500 Solothurn',
    country: 'CH',
    email: PARTNER_EMAIL,
    iban: 'CH9300762011623852957',
    paypalEmail: null,
    socialMediaLink: null,
    termsAccepted: true,
    taxConfirmed: true,
    locale: 'de',
  }
  const savedCookie = cookie
  cookie = ''
  const p1 = await call('POST', '/api/partners/register/', partnerBody)
  check('partner signup', p1.status === 200 && p1.json?.success === true, p1)
  const p2 = await call('POST', '/api/partners/register/', partnerBody)
  check('duplicate partner signup → 409', p2.status === 409, p2)
  const pBad = await call('POST', '/api/partners/register/', { ...partnerBody, email: `x${PARTNER_EMAIL}`, iban: null, paypalEmail: null })
  check('partner signup without payout method → 400', pBad.status === 400, pBad)
  cookie = savedCookie

  // ---- Member pages need a session ----------------------------------------------------
  const anon = await fetch(`${BASE}/de/mein-bereich/`, { redirect: 'manual' })
  check('member page without session → 307 to login', anon.status === 307 && (anon.headers.get('location') ?? '').includes('/de/anmelden/'), anon.status)
  const member = await fetch(`${BASE}/de/mein-bereich/`, { headers: { Cookie: cookie }, redirect: 'manual' })
  const memberHtml = await member.text()
  check('member page with session renders (200, noindex)', member.status === 200 && /noindex/.test(memberHtml), member.status)

  // ---- Account deletion ---------------------------------------------------------------
  const delWrong = await call('DELETE', '/api/me/', { password: 'wrong-password' })
  check('account deletion with a wrong password is refused', delWrong.status === 400, delWrong)
  const delOk = await call('DELETE', '/api/me/', { password: NEW_PASSWORD })
  check('account deletion', delOk.status === 200, delOk)
  cookie = ''
  const gone = await call('POST', '/api/auth/login/', { email: EMAIL, password: NEW_PASSWORD })
  check('deleted account cannot log in', gone.status === 401 || gone.status === 400, gone)

  // ---- Cleanup (nothing of the run stays in the database) -----------------------------
  const client = await new MongoClient(MONGODB_URI).connect()
  const db = client.db(MONGODB_DB)
  const users = await db
    .collection('users')
    .find({ email: { $in: [EMAIL, PARTNER_EMAIL] } })
    .project({ _id: 1 })
    .toArray()
  const ids = users.map((u) => u._id)
  const left = await db.collection('purchases').countDocuments({ stripeCheckoutSessionId: sessionId })
  check('account deletion removed the purchases too', left === 0, `${left} purchase rows left`)
  await db.collection('partners').deleteMany({ email: { $in: [PARTNER_EMAIL, `x${PARTNER_EMAIL}`] } })
  await db.collection('emailLogs').deleteMany({ recipient: { $in: [EMAIL, PARTNER_EMAIL, 'kontakt@4mytarot.com'] } })
  await db.collection('stripeEvents').deleteMany({ _id: { $in: [`evt_e2e_${stamp}_1`, `evt_e2e_${stamp}_2`] } } as never)
  await db.collection('subscriptions').deleteMany({ stripeSubscriptionId: `sub_e2e_${stamp}` })
  await db.collection('compatibilityAnalyses').deleteMany({ userId: { $in: ids } })
  await db.collection('personalContent').deleteMany({ userId: { $in: ids } })
  await db.collection('astroCharts').deleteMany({ userId: { $in: ids } })
  await db.collection('readingSessions').deleteMany({ userId: null, createdAt: { $gte: new Date(stamp) } })
  if (ids.length) await db.collection('users').deleteMany({ _id: { $in: ids } })
  await db.collection('rateLimits').deleteMany({})
  await client.close()

  const failed = results.filter((r) => !r.ok)
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
  process.exitCode = failed.length ? 1 : 0
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
