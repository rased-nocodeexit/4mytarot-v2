/**
 * Real-browser check of every page type (public in 6 languages, member area, admin) at
 * phone (360 px) and desktop (1366 px) width, against a running build with the mocks of
 * scripts/e2e/mocks.mjs:
 *   - JavaScript errors (console errors, uncaught exceptions), CSP violations
 *   - failed same-origin requests and HTTP errors
 *   - horizontal scrolling (layout wider than the viewport)
 *   - exactly one <h1>
 * Screenshots go to .data/e2e/screens/. A throwaway premium admin user is created through
 * the real sign-up flow and removed at the end.
 *
 *   CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" npx tsx scripts/e2e/browser.ts --base=http://localhost:4811
 */
import { mkdirSync } from 'node:fs'
import { MongoClient } from 'mongodb'
import puppeteer, { type HTTPRequest, type Page } from 'puppeteer-core'
import Stripe from 'stripe'

const arg = (name: string, fallback: string) =>
  process.argv
    .find((a) => a.startsWith(`--${name}=`))
    ?.split('=')
    .slice(1)
    .join('=') ?? fallback
const BASE = arg('base', 'http://localhost:4811').replace(/\/$/, '')
const INBOX = arg('inbox', 'http://127.0.0.1:4899')
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017'
const MONGODB_DB = process.env.MONGODB_DB ?? '4mytarot'
const SHOTS = '.data/e2e/screens'
/** --only=/admin/visitors runs just the paths that contain the text; --trace lists every request with its duration. */
const ONLY = arg('only', '')
const TRACE = process.argv.includes('--trace')
/** Status, failure and (for slow requests) the Next router headers of a traced request. */
function describe(req: unknown): string {
  const r = req as HTTPRequest
  const h = r.headers()
  const res = r.response()
  return ` → ${res?.status() ?? r.failure()?.errorText ?? '?'}${res?.fromCache() ? ' (cache)' : ''}${h['next-router-segment-prefetch'] ? ` segment=${h['next-router-segment-prefetch']}` : ''}${res?.headers()['x-nextjs-postponed'] ? ' postponed' : ''} ${res?.headers()['cache-control'] ?? ''}`
}
const wanted = (paths: string[]) => (ONLY ? paths.filter((p) => p.includes(ONLY)) : paths)

/** Blog pages exist only once posts are published (seed them locally to include them): --blog. */
const BLOG = process.argv.includes('--blog') ? ['/de/blog/', '/de/blog/e2e-tarot-im-alltag/', '/de/blog/e2e-mondphasen/', '/en/blog/e2e-tarot-im-alltag/'] : []
const PUBLIC: Record<string, string[]> = {
  de: [
    '/de/',
    '/de/legung/',
    '/de/erste-karte/',
    '/de/tageskarte/',
    '/de/ja-nein-tarot/',
    '/de/tarot-jahreskarte/',
    '/de/tarot-geburtskarte/',
    '/de/liebestarot/',
    '/de/rauhnaechte/',
    '/de/lexikon/',
    '/de/lexikon/der-narr-tarot-lexikon/',
    '/de/tarotkarten/kelche/',
    '/de/ratgeber/',
    '/de/ratgeber/was-ist-tarot/',
    '/de/ratgeber/karten/',
    '/de/ratgeber/karten/der-narr-tarot-liebe/',
    '/de/ratgeber/kombinationen/',
    '/de/galerie/',
    '/de/horoskope/',
    '/de/horoskope/heute/widder/',
    '/de/horoskope/woche/stier/',
    '/de/horoskope/liebe/loewe/',
    '/de/horoskope/2027/',
    '/de/horoskope/2027/skorpion/',
    '/de/sternzeichen/',
    '/de/sternzeichen/skorpion/',
    '/de/chinesisches-horoskop/',
    '/de/chinesische-sternzeichen/drache/',
    '/de/mondzeichen/',
    '/de/sternzeichen-vergleich/',
    '/de/chinesische-sternzeichen-vergleich/',
    '/de/kompatibilitaet-analyse/',
    '/de/preise/',
    '/de/premium/',
    '/de/faq/',
    '/de/ueber-uns/',
    '/de/kontakt/',
    '/de/impressum/',
    '/de/datenschutz/',
    '/de/partner/',
    '/de/seitenuebersicht/',
    '/de/tarot-legen-online/',
    '/de/warum-4mytarot/',
    '/de/anmelden/',
    '/de/mondkalender/',
    '/de/mondkalender/dezember-2026/',
    '/de/mondkalender/2027/',
    '/de/vollmond/',
    '/de/ruecklaeufige-planeten/',
    '/de/ruecklaeufige-planeten/2027/',
    '/de/aszendent-berechnen/',
    '/de/legesysteme/',
    '/de/legesysteme/keltisches-kreuz/',
    '/de/legesysteme/neujahrslegung/',
    ...BLOG,
  ],
  en: [
    '/en/',
    '/en/reading/',
    '/en/lexicon/the-fool-tarot-lexikon/',
    '/en/horoscopes/today/aries/',
    '/en/prices/',
    '/en/moon-calendar/',
    '/en/tarot-spreads/celtic-cross/',
    '/en/tarot-spreads/new-year-spread/',
    '/en/ascendant-calculator/',
  ],
  es: ['/es/', '/es/lectura/', '/es/horoscopos/'],
  it: ['/it/', '/it/lettura/', '/it/oroscopi/'],
  fr: ['/fr/', '/fr/lecture/', '/fr/horoscopes/'],
  tr: ['/tr/', '/tr/yorum/', '/tr/burclar/'],
}
const MEMBER = [
  '/de/mein-bereich/',
  '/de/mein-bereich/?tab=payments',
  '/de/mein-bereich/?tab=readings',
  '/de/mein-bereich/?tab=settings',
  '/de/profil/',
  '/de/meine-legungen/',
  '/de/astro-profil/',
  '/en/my-account/',
]
const ADMIN = [
  '/admin/',
  '/admin/visitors/',
  '/admin/visitors/?period=week',
  '/admin/visitors/?period=all',
  '/admin/pages/',
  '/admin/blog/',
  '/admin/media/',
  '/admin/lexikon/',
  '/admin/guides/',
  '/admin/seo-articles/',
  '/admin/users/',
  '/admin/coupons/',
  '/admin/partners/',
  '/admin/email-test/',
  '/admin/email-preview/',
  '/admin/email-log/',
  '/admin/tarot-matrix/',
  '/admin/variants/',
  '/admin/tarot-variants/',
  '/admin/tarot-debug/',
  '/admin/sitemap/',
  '/admin/social-links/',
  '/admin/ad-tags/',
  '/admin/chatgpt-ads/',
  '/admin/languages/',
  '/admin/url-export/',
  '/admin/audit/',
  '/admin/security/',
]

const VIEWPORTS = [
  { name: 'mobile', width: 360, height: 800, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: 'desktop', width: 1366, height: 900, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
]

interface PageResult {
  path: string
  viewport: string
  status: number
  h1: number
  overflowPx: number
  errors: string[]
}

/** Own client address per run, so repeated local runs do not share one sign-up budget. */
const TEST_IP = `198.51.100.${1 + (Date.now() % 250)}`

async function createUser(): Promise<{ email: string; cookie: string; userId: string }> {
  const stamp = Date.now()
  const email = `e2e-browser+${stamp}@example.test`
  const password = `Sternlicht-${stamp}-z`
  let cookie = ''
  const post = async (path: string, body: unknown) => {
    const res = await fetch(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: BASE, 'x-forwarded-for': TEST_IP, ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify(body),
    })
    for (const c of res.headers.getSetCookie()) if (/session=/.test(c)) cookie = c.split(';')[0]
    return res
  }
  await post('/api/auth/register/', { email, password, locale: 'de', ageVerified: true })
  let code: string | undefined
  for (let i = 0; i < 40 && !code; i++) {
    const mails = (await (await fetch(`${INBOX}/__mails`)).json()) as { to: string[]; body: string }[]
    code = mails.find((m) => m.to.includes(email))?.body.match(/\b(\d{6})\b/)?.[1]
    if (!code) await new Promise((r) => setTimeout(r, 250))
  }
  await post('/api/auth/verify-code/', { email, code })
  await post('/api/auth/login/', { email, password })
  const me = (await (await fetch(`${BASE}/api/me/`, { headers: { Cookie: cookie } })).json()) as { user: { id: string } }
  // A premium purchase through a signed webhook, so the premium parts of the member area render.
  const payload = JSON.stringify({
    id: `evt_browser_${stamp}`,
    object: 'event',
    type: 'checkout.session.completed',
    created: Math.floor(stamp / 1000),
    data: {
      object: {
        id: `cs_browser_${stamp}`,
        object: 'checkout.session',
        mode: 'payment',
        payment_status: 'paid',
        customer: `cus_browser_${stamp}`,
        payment_intent: `pi_browser_${stamp}`,
        amount_total: 399,
        currency: 'eur',
        metadata: { user_id: me.user.id, plan_type: 'premium' },
      },
    },
  })
  await fetch(`${BASE}/api/stripe-webhook/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'stripe-signature': Stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET ?? 'whsec_e2e_local' }),
    },
    body: payload,
  })
  return { email, cookie, userId: me.user.id }
}

async function preparePage(page: Page) {
  await page.evaluateOnNewDocument(() => {
    try {
      localStorage.setItem(
        '4mytarot_cookie_consent',
        JSON.stringify({ essential: true, analytics: false, marketing: false, timestamp: new Date().toISOString() }),
      )
      localStorage.setItem('onboarding_tour_completed', 'true')
      localStorage.setItem('4mytarot_age_verified', 'true')
    } catch {}
  })
}

/** A page that did not settle is loaded once more: in a 10-minute run Chrome now and then never reports a finished request. Twice in a row is a finding. */
async function checkPage(page: Page, path: string, viewport: string, shot: boolean): Promise<PageResult> {
  const first = await loadAndCheck(page, path, viewport, shot)
  if (!first.errors.some((e) => e.startsWith('navigation:'))) return first
  process.stderr.write(`  did not settle, once more: ${first.errors.join('; ')}
`)
  return loadAndCheck(page, path, viewport, shot)
}

async function loadAndCheck(page: Page, path: string, viewport: string, shot: boolean): Promise<PageResult> {
  const errors: string[] = []
  const onConsole = (msg: { type: () => string; text: () => string }) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text().slice(0, 200)}`)
  }
  const onPageError = (err: unknown) => errors.push(`exception: ${String((err as Error)?.message ?? err).slice(0, 200)}`)
  const onRequestFailed = (req: { url: () => string; failure: () => { errorText: string } | null }) => {
    const url = req.url()
    // Aborted prefetches during navigation are normal; only same-origin failures count.
    if (url.startsWith(BASE) && !/ERR_ABORTED/.test(req.failure()?.errorText ?? ''))
      errors.push(`request failed: ${url.replace(BASE, '')} ${req.failure()?.errorText}`)
  }
  const onResponse = (res: { url: () => string; status: () => number }) => {
    const url = res.url()
    if (url.startsWith(BASE) && res.status() >= 500) errors.push(`HTTP ${res.status()}: ${url.replace(BASE, '')}`)
  }
  page.on('console', onConsole)
  page.on('pageerror', onPageError)
  page.on('requestfailed', onRequestFailed)
  page.on('response', onResponse)
  const started = new Map<unknown, number>()
  const t0 = Date.now()
  const onRequest = (req: { url: () => string }) => void started.set(req, Date.now())
  const onDone = (req: { url: () => string; method: () => string }) => {
    const at = started.get(req)
    if (TRACE && at) process.stderr.write(`    +${at - t0}ms ${Date.now() - at}ms ${req.method()} ${req.url().replace(BASE, '').slice(0, 140)}${describe(req)}
`)
    started.delete(req)
  }
  page.on('request', onRequest)
  page.on('requestfinished', onDone)
  page.on('requestfailed', onDone)
  let status = 0
  // Progress on stderr: shows which page a stuck run is on.
  process.stderr.write(`… [${viewport}] ${path}\n`)
  try {
    const res = await page.goto(BASE + path, { waitUntil: 'load', timeout: 45_000 })
    status = res?.status() ?? 0
    // Quiet = nothing the page itself needs is still loading. Link prefetches do not count:
    // on a repeat visit Chrome answers them from its cache and revalidates in the background
    // at idle priority (stale-while-revalidate), which can take half a minute and says
    // nothing about the page. (That made 'networkidle2' time out on some admin pages.)
    const busy = () => [...started.keys()].some((req) => !(req as HTTPRequest).headers()['next-router-prefetch'])
    let quietSince = Date.now()
    while (Date.now() - quietSince < 600) {
      if (Date.now() - t0 > 45_000) throw new Error('page requests still running after 45 s')
      if (busy()) quietSince = Date.now()
      await new Promise((r) => setTimeout(r, 100))
    }
  } catch (error) {
    errors.push(`navigation: ${(error as Error).message.slice(0, 160)}`)
    for (const [req] of started) {
      const r = req as HTTPRequest
      if (r.headers()['next-router-prefetch']) continue
      // What the page itself says about the request: a finished entry in its own timeline
      // means Chrome had the file and only the DevTools "finished" event went missing.
      const seen = await page
        .evaluate((url) => {
          const e = performance.getEntriesByName(url).pop() as PerformanceResourceTiming | undefined
          return e ? `loaded by the page in ${Math.round(e.duration)} ms (${e.transferSize === 0 ? 'cache' : 'network'})` : 'not loaded by the page'
        }, r.url())
        .catch(() => 'page gone')
      errors.push(`still open: ${r.url().replace(BASE, '').slice(0, 160)} [${r.resourceType()}, ${seen}]`)
    }
  }
  const { h1, overflowPx } = await page.evaluate(() => ({
    h1: document.querySelectorAll('h1').length,
    overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
  }))
  if (shot) {
    const name = `${viewport}-${path.replace(/[/?=&]+/g, '_').replace(/^_|_$/g, '') || 'root'}.png`
    await page.screenshot({ path: `${SHOTS}/${name}`, fullPage: false })
  }
  page.off('console', onConsole)
  page.off('pageerror', onPageError)
  page.off('requestfailed', onRequestFailed)
  page.off('response', onResponse)
  page.off('request', onRequest)
  page.off('requestfinished', onDone)
  page.off('requestfailed', onDone)
  return { path, viewport, status, h1, overflowPx, errors }
}

async function main() {
  mkdirSync(SHOTS, { recursive: true })
  await fetch(`${INBOX}/__mails`, { method: 'DELETE' })
  const user = await createUser()
  const client = await new MongoClient(MONGODB_URI).connect()
  const db = client.db(MONGODB_DB)
  const { ObjectId } = await import('mongodb')
  await db.collection('users').updateOne({ _id: new ObjectId(user.userId) }, { $set: { roles: ['user', 'admin'] } })

  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
  const results: PageResult[] = []
  try {
    for (const vp of VIEWPORTS) {
      const anon = await browser.createBrowserContext()
      const page = await anon.newPage()
      await page.setViewport(vp)
      await preparePage(page)
      for (const [, paths] of Object.entries(PUBLIC)) for (const p of wanted(paths)) results.push(await checkPage(page, p, vp.name, true))
      await anon.close()

      const authed = await browser.createBrowserContext()
      const apage = await authed.newPage()
      await apage.setViewport(vp)
      await preparePage(apage)
      const [name, value] = user.cookie.split('=')
      await authed.setCookie({ name, value, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' })
      for (const p of wanted([...MEMBER, ...ADMIN])) results.push(await checkPage(apage, p, vp.name, true))
      await authed.close()
    }
  } finally {
    await browser.close()
    const id = new ObjectId(user.userId)
    for (const c of ['purchases', 'sessions', 'personalContent', 'savedReadings', 'astroCharts', 'authTokens'])
      await db.collection(c).deleteMany({ userId: id })
    await db.collection('users').deleteOne({ _id: id })
    await db.collection('emailLogs').deleteMany({ recipient: user.email })
    await db.collection('adminAudit').deleteMany({ actorId: id })
    await client.close()
  }

  let bad = 0
  for (const r of results) {
    const issues = [...r.errors]
    if (r.status !== 200 && r.status !== 304) issues.push(`status ${r.status}`)
    if (r.h1 !== 1) issues.push(`${r.h1} h1`)
    if (r.overflowPx > 1) issues.push(`horizontal overflow ${r.overflowPx}px`)
    if (issues.length) {
      bad++
      console.log(`✗ [${r.viewport}] ${r.path}\n    ${issues.join('\n    ')}`)
    }
  }
  console.log(
    `\n${results.length - bad}/${results.length} page views clean (${results.length / VIEWPORTS.length} pages × ${VIEWPORTS.length} viewports). Screenshots: ${SHOTS}`,
  )
  process.exitCode = bad ? 1 : 0
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
