/**
 * The paid part of a reading result is decided by the server (POST /api/readings/unlock).
 * Walks the real reading flow in Chrome twice with throwaway accounts:
 *   1. free account, three-card reading: the result shows, the paid sections are locked
 *      placeholders, and no paid text reaches the browser (page nor any response);
 *   2. account with one premium credit, Celtic Cross: summary, closing impulse and the
 *      server-made 3-month perspective show, and the credit is used exactly once.
 * Cleans up after itself.
 *
 *   npm run e2e:mocks & npm run e2e:server
 *   npx tsx scripts/e2e/reading-unlock.mts --base=http://localhost:4811
 */
import { mkdirSync } from 'node:fs'
import { MongoClient, ObjectId } from 'mongodb'
import puppeteer, { type Page } from 'puppeteer-core'
import { de } from '../../src/core/i18n/translations/de'
import { loadEnvFiles } from '../seed/lib'

loadEnvFiles()
const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback
const BASE = arg('base', 'http://localhost:4811').replace(/\/$/, '')
const INBOX = arg('inbox', 'http://127.0.0.1:4899')
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const SHOTS = '.data/e2e/screens'
const PREMIUM_PRODUCT = 'prod_TuUrJjc5yQ78HT'
const table = de as Record<string, string | readonly string[]>

/** Distinctive paid sentences (first variants of the closing and moon impulses). */
const PAID_SAMPLES = ['legung.result.closingImpulse.general', 'legung.result.closingImpulse.love', 'legung.result.moonImpulse.pisces', 'legung.result.summaryEnd']
  .flatMap((k) => (Array.isArray(table[k]) ? (table[k] as string[]) : [String(table[k] ?? '')]))
  .map((s) => s.slice(0, 40))
  .filter((s) => s.length >= 20)

let failed = 0
const expect = (ok: boolean, what: string, detail?: unknown) => {
  console.log(`${ok ? '✓' : '✗'} ${what}${ok || detail === undefined ? '' : `  → ${JSON.stringify(detail).slice(0, 300)}`}`)
  if (!ok) failed++
}

async function createUser(tag: string) {
  const stamp = Date.now()
  const email = `e2e-unlock-${tag}+${stamp}@example.test`
  const password = `Sternlicht-${stamp}-z`
  let cookie = ''
  const send = async (method: string, path: string, body: unknown) => {
    const res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', Origin: BASE, ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify(body),
    })
    for (const c of res.headers.getSetCookie()) if (/session=/.test(c)) cookie = c.split(';')[0]
    return res
  }
  await send('POST', '/api/auth/register/', { email, password, locale: 'de', ageVerified: true })
  let code: string | undefined
  for (let i = 0; i < 40 && !code; i++) {
    const mails = (await (await fetch(`${INBOX}/__mails`)).json()) as { to: string[]; body: string }[]
    code = mails.find((m) => m.to.includes(email))?.body.match(/\b(\d{6})\b/)?.[1]
    if (!code) await new Promise((r) => setTimeout(r, 250))
  }
  if (!code) throw new Error('no verification mail (are the e2e mocks running?)')
  await send('POST', '/api/auth/verify-code/', { email, code })
  await send('POST', '/api/auth/login/', { email, password })
  await send('PATCH', '/api/me/profile/', { signs: { sun: 'leo', moon: 'pisces' } })
  const me = (await (await fetch(`${BASE}/api/me/`, { headers: { Cookie: cookie } })).json()) as { user: { id: string } }
  return { email, cookie, userId: new ObjectId(me.user.id) }
}

const clickButton = async (page: Page, text: string) => {
  await page.waitForFunction(
    (t) => [...document.querySelectorAll('button')].some((b) => !b.disabled && b.textContent?.includes(t)),
    { timeout: 20_000 },
    text,
  )
  await page.evaluate((t) => {
    const button = [...document.querySelectorAll('button')].find((b) => !b.disabled && b.textContent?.includes(t))
    button?.click()
  }, text)
}

/** Steps 1-8 of the reading tool; `layoutIndex` is the spread's position in the layout step. */
async function drawReading(page: Page, layoutIndex: number) {
  await page.goto(`${BASE}/de/legung/`, { waitUntil: 'networkidle2' })
  const firstChoice = async () => {
    await page.waitForSelector('section[aria-labelledby="step-title"] button', { timeout: 20_000 })
    await page.evaluate(() => (document.querySelector('section[aria-labelledby="step-title"] button') as HTMLButtonElement).click())
  }
  await firstChoice() // topic → step 2
  await page.waitForFunction(() => document.querySelector('section[aria-labelledby="step-title"] button[aria-pressed]'))
  await page.evaluate(() => (document.querySelector('section[aria-labelledby="step-title"] button[aria-pressed]') as HTMLButtonElement).click())
  await page.waitForSelector('textarea')
  await page.type('textarea', 'Wohin führt mich mein nächster Schritt in diesem Jahr?')
  await clickButton(page, 'Weiter') // → 4 (birth data)
  await clickButton(page, 'Weiter') // → 5 (perspective)
  await clickButton(page, 'Weiter') // → 6 (layout)
  await page.waitForFunction(() => document.querySelectorAll('section[aria-labelledby="step-title"] button[aria-pressed]').length >= 5)
  await page.evaluate((i) => (document.querySelectorAll('section[aria-labelledby="step-title"] button[aria-pressed]')[i] as HTMLButtonElement).click(), layoutIndex)
  await clickButton(page, 'Weiter') // → 7
  await clickButton(page, String(table['reading.drawCards']))
  const reveal = String(table['reading.clickToReveal'])
  for (let i = 0; i < 12; i++) {
    const clicked = await page
      .waitForFunction((r) => [...document.querySelectorAll<HTMLElement>('[aria-label]')].find((e) => e.getAttribute('aria-label')?.endsWith(r)), { timeout: 8_000 }, reveal)
      .then(() => page.evaluate((r) => {
        const el = [...document.querySelectorAll<HTMLElement>('[aria-label]')].find((e) => e.getAttribute('aria-label')?.endsWith(r))
        el?.click()
        return Boolean(el)
      }, reveal))
      .catch(() => false)
    if (!clicked) break
    await new Promise((r) => setTimeout(r, 700))
  }
  await clickButton(page, String(table['reading.showInterpretation']))
  await page.waitForSelector('#result-title', { timeout: 30_000 })
  // The unlock answer and the paid sections.
  await page.waitForFunction(() => !document.querySelector('.animate-pulse[aria-hidden]'), { timeout: 20_000 }).catch(() => undefined)
  await new Promise((r) => setTimeout(r, 800))
}

async function main() {
  mkdirSync(SHOTS, { recursive: true })
  if (PAID_SAMPLES.length < 3) throw new Error('paid sample texts not found')
  const client = await new MongoClient(process.env.MONGODB_URI!).connect()
  const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
  const users: ObjectId[] = []
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
  try {
    // 1. Free account, three cards.
    {
      const user = await createUser('free')
      users.push(user.userId)
      const ctx = await browser.createBrowserContext()
      const [name, value] = user.cookie.split('=')
      await ctx.setCookie({ name, value, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' })
      const page = await ctx.newPage()
      await page.setViewport({ width: 1280, height: 900 })
      const bodies: string[] = []
      page.on('response', async (res) => {
        if (res.request().resourceType() === 'image') return
        bodies.push(await res.text().catch(() => ''))
      })
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(String(e)))
      await drawReading(page, 0)
      await page.screenshot({ path: `${SHOTS}/reading-free.png`, fullPage: true })
      const html = await page.content()
      const text = await page.evaluate(() => document.body.innerText)
      expect(text.includes(String(table['reading.premiumTeaser.locked'])), 'free reading: paid sections show the lock')
      const leaked = PAID_SAMPLES.filter((s) => html.includes(s) || bodies.some((b) => b.includes(s)))
      expect(leaked.length === 0, 'free reading: no paid text in the page or in any response', leaked)
      expect(errors.length === 0, 'free reading: no page errors', errors)
      await ctx.close()
    }

    // 2. One premium credit, Celtic Cross.
    {
      const user = await createUser('paid')
      users.push(user.userId)
      const now = new Date()
      await db.collection('purchases').insertOne({
        _id: new ObjectId(), userId: user.userId, price: { amount: 399, currency: 'eur' }, status: 'completed',
        stripeCheckoutSessionId: `cs_e2e_unlock_${Date.now()}`, stripePaymentIntentId: null, stripePriceId: 'price_e2e', stripeProductId: PREMIUM_PRODUCT,
        usedAt: null, createdAt: now, updatedAt: now,
      })
      const ctx = await browser.createBrowserContext()
      const [name, value] = user.cookie.split('=')
      await ctx.setCookie({ name, value, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' })
      const page = await ctx.newPage()
      await page.setViewport({ width: 1280, height: 900 })
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(String(e)))
      await drawReading(page, 2)
      await page.screenshot({ path: `${SHOTS}/reading-paid.png`, fullPage: true })
      const text = await page.evaluate(() => document.body.innerText)
      expect(!text.includes(String(table['reading.premiumTeaser.locked'])), 'credit: nothing locked')
      expect(text.includes(String(table['legung.result.timePerspective.title'])) && (await page.$('#time-perspective')) !== null, 'credit: server-made 3-month perspective shown')
      const months = await page.$$eval('#time-perspective ~ ol li p, section[aria-labelledby="time-perspective"] li p', (ps) => ps.map((p) => p.textContent?.trim() ?? ''))
      expect(months.length === 3 && months.every((m) => m.length > 30), '…with three filled months', months)
      expect(text.toLowerCase().includes(String(table['legung.result.closingImpulse.title']).toLowerCase()), 'credit: closing impulse shown')
      const used = await db.collection('purchases').countDocuments({ userId: user.userId, usedAt: { $ne: null } })
      expect(used === 1, 'credit used exactly once', used)
      expect(errors.length === 0, 'credit reading: no page errors', errors)
      await ctx.close()
    }
  } finally {
    await browser.close()
    for (const c of ['sessions', 'authTokens', 'purchases', 'readingUnlocks', 'readingSessions']) await db.collection(c).deleteMany({ userId: { $in: users } })
    await db.collection('users').deleteMany({ _id: { $in: users } })
    await db.collection('emailLogs').deleteMany({ recipient: { $regex: /^e2e-unlock-/ } })
    await client.close()
  }
  console.log(failed ? `\n${failed} check(s) failed` : '\nall reading unlock checks passed')
  process.exit(failed ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
