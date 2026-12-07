/**
 * Admin two-factor sign-in, end to end in Chrome, against a server that enforces it
 * (start it with ADMIN_MFA_OPTIONAL=0). A throwaway admin:
 *   1. signs in without 2FA → only the security page opens ("2FA ist Pflicht"); the page
 *      shows the client IP the reverse proxy reported, never a client-sent cf-connecting-ip;
 *   2. sets 2FA up: wrong code refused, the right code enables it and shows 8 recovery codes;
 *   3. a new sign-in stops at the code step: panel pages and admin APIs stay closed, a wrong
 *      code and the already used code are refused, a recovery code opens the admin once;
 *   4. the next sign-in works with a fresh authenticator code, not with the used recovery code;
 *   5. `npm run admin:2fa-reset` (lost phone and codes) removes the setup and signs out.
 * Cleans up after itself.
 *
 *   npm run e2e:mocks
 *   ADMIN_MFA_OPTIONAL=0 node scripts/e2e/start-server.mjs 4812
 *   npx tsx scripts/e2e/admin-2fa.mts --base=http://localhost:4812
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { MongoClient, ObjectId } from 'mongodb'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'
import { generateTotp, totpCounter } from '../../src/features/admin/totp'
import { loadEnvFiles } from '../seed/lib'

loadEnvFiles()
const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback
const BASE = arg('base', 'http://localhost:4812').replace(/\/$/, '')
const INBOX = arg('inbox', 'http://127.0.0.1:4899')
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const SHOTS = '.data/e2e/screens'
const PROXY_IP = '203.0.113.50'
const FORGED_IP = '6.6.6.6'

let failed = 0
const expect = (ok: boolean, what: string, detail?: unknown) => {
  console.log(`${ok ? '✓' : '✗'} ${what}${ok || detail === undefined ? '' : `  → ${JSON.stringify(detail).slice(0, 300)}`}`)
  if (!ok) failed++
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function createAdmin(db: import('mongodb').Db) {
  const stamp = Date.now()
  const email = `e2e-2fa+${stamp}@example.test`
  const password = `Sternlicht-${stamp}-z`
  const post = (path: string, body: unknown) =>
    fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE, 'x-forwarded-for': '203.0.113.51' }, body: JSON.stringify(body) })
  await post('/api/auth/register/', { email, password, locale: 'de', ageVerified: true })
  let code: string | undefined
  for (let i = 0; i < 40 && !code; i++) {
    const mails = (await (await fetch(`${INBOX}/__mails`)).json()) as { to: string[]; body: string }[]
    code = mails.find((m) => m.to.includes(email))?.body.match(/\b(\d{6})\b/)?.[1]
    if (!code) await sleep(250)
  }
  if (!code) throw new Error('no verification mail (are the e2e mocks running?)')
  await post('/api/auth/verify-code/', { email, code })
  const user = await db.collection('users').findOneAndUpdate({ email }, { $set: { roles: ['user', 'admin'] } }, { returnDocument: 'after' })
  if (!user) throw new Error('user not created')
  return { email, password, userId: user._id as ObjectId }
}

async function newPage(browser: Browser) {
  const ctx = await browser.createBrowserContext()
  const page = await ctx.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  // What the reverse proxy would send, plus a header a client might forge.
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': `9.9.9.9, ${PROXY_IP}`, 'cf-connecting-ip': FORGED_IP })
  return { ctx, page }
}

const fill = async (page: Page, selector: string, value: string) => {
  await page.waitForSelector(selector, { timeout: 15_000 })
  await page.click(selector, { clickCount: 3 })
  await page.keyboard.press('Backspace')
  await page.type(selector, value)
}
const clickText = async (page: Page, text: string) => {
  await page.waitForFunction((t) => [...document.querySelectorAll('button')].some((b) => !b.disabled && b.textContent?.trim().includes(t)), { timeout: 15_000 }, text)
  await page.evaluate((t) => [...document.querySelectorAll('button')].find((b) => !b.disabled && b.textContent?.trim().includes(t))?.click(), text)
}
const waitPath = (page: Page, path: string) => page.waitForFunction((p) => location.pathname === p, { timeout: 20_000 }, path).then(() => true, () => false)
const bodyText = (page: Page) => page.evaluate(() => document.body.innerText)

async function signIn(page: Page, email: string, password: string) {
  await page.goto(`${BASE}/admin/login/`, { waitUntil: 'networkidle2' })
  await fill(page, 'input[type="email"]', email)
  await fill(page, 'input[type="password"]', password)
  await page.click('button[type="submit"]')
}

const OTP = 'input[autocomplete="one-time-code"]'

async function main() {
  mkdirSync(SHOTS, { recursive: true })
  const client = await new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017').connect()
  const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
  const admin = await createAdmin(db)
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
  try {
    // ---- 1. Without 2FA only the security page opens -------------------------------------
    const first = await newPage(browser)
    await signIn(first.page, admin.email, admin.password)
    expect(await waitPath(first.page, '/admin/security/'), 'admin without 2FA lands on the security page', first.page.url())
    const ipShown = await first.page.waitForSelector('[data-testid="client-ip"]', { timeout: 20_000 }).then(() => true, () => false)
    if (!ipShown) console.log('    page text:', (await bodyText(first.page)).slice(0, 400).split('\n').join(' | '))
    expect((await bodyText(first.page)).includes('2FA ist Pflicht'), '…which says that 2FA is required')
    const shownIp = await first.page.$eval('[data-testid="client-ip"]', (e) => e.textContent?.trim())
    expect(shownIp === PROXY_IP, 'the server uses the address the proxy reported, not a forged header', shownIp)
    await first.page.goto(`${BASE}/admin/users/`, { waitUntil: 'networkidle2' })
    expect(await waitPath(first.page, '/admin/security/'), '…other admin pages send back to the security page', first.page.url())

    // ---- 2. Enrolment --------------------------------------------------------------------
    await clickText(first.page, '2FA einrichten')
    await first.page.waitForSelector('code.break-all', { timeout: 15_000 })
    const secret = (await first.page.$eval('code.break-all', (e) => e.textContent ?? '')).replace(/\s/g, '')
    expect(/^[A-Z2-7]{32}$/.test(secret), 'enrolment shows a QR code and the key', secret.length)
    expect((await first.page.$('[role="img"] svg')) !== null, '…with the QR code drawn')
    await fill(first.page, OTP, '000000')
    await clickText(first.page, 'Aktivieren')
    await sleep(1500)
    expect((await db.collection('adminMfa').findOne({ _id: admin.userId }))?.enabledAt == null, 'a wrong code does not enable 2FA')
    const enrolCode = generateTotp(secret)
    const enrolCounter = totpCounter(Date.now())
    await fill(first.page, OTP, enrolCode)
    await clickText(first.page, 'Aktivieren')
    await first.page.waitForSelector('ul[aria-label="Wiederherstellungscodes"] li', { timeout: 15_000 }).catch(() => undefined)
    const recovery = await first.page.$$eval('ul[aria-label="Wiederherstellungscodes"] li', (items) => items.map((li) => li.textContent?.trim() ?? ''))
    expect(recovery.length === 8 && recovery.every((c) => /^[0-9a-f]{4}-[0-9a-f]{4}$/.test(c)), 'the right code enables 2FA and shows 8 recovery codes', recovery.length)
    await first.page.screenshot({ path: `${SHOTS}/admin-2fa-enrolled.png` })
    const stored = await db.collection('adminMfa').findOne({ _id: admin.userId })
    expect(Boolean(stored?.enabledAt) && typeof stored?.secretEncrypted === 'string' && !String(stored.secretEncrypted).includes(secret), '…the key is stored encrypted, the recovery codes only as hashes', {
      enabled: Boolean(stored?.enabledAt),
      plainCodes: (stored?.recoveryCodeHashes as string[] | undefined)?.some((h) => recovery.includes(h)),
    })
    await first.page.goto(`${BASE}/admin/users/`, { waitUntil: 'networkidle2' })
    expect(new URL(first.page.url()).pathname === '/admin/users/', 'the admin opens in the session that enrolled', first.page.url())
    await first.ctx.close()

    // ---- 3. A new sign-in stops at the code step ------------------------------------------
    const second = await newPage(browser)
    await signIn(second.page, admin.email, admin.password)
    expect(await waitPath(second.page, '/admin/mfa/'), 'a new sign-in asks for the code', second.page.url())
    await second.page.goto(`${BASE}/admin/users/`, { waitUntil: 'networkidle2' })
    expect(await waitPath(second.page, '/admin/mfa/'), '…admin pages stay closed until then', second.page.url())
    const api = await second.page.evaluate(async () => {
      const res = await fetch('/api/admin/partners/payouts-csv')
      return { status: res.status, text: (await res.text()).slice(0, 80) }
    })
    expect(api.status === 403 && /mfa_required/.test(api.text), '…and admin APIs answer 403 mfa_required', api)
    await fill(second.page, OTP, '123456')
    await clickText(second.page, 'Bestätigen')
    await second.page.waitForFunction(() => document.body.innerText.includes('ungültig oder abgelaufen'), { timeout: 15_000 }).catch(() => undefined)
    expect(new URL(second.page.url()).pathname === '/admin/mfa/' && (await bodyText(second.page)).includes('ungültig oder abgelaufen'), 'a wrong code is refused')
    await fill(second.page, OTP, enrolCode)
    await clickText(second.page, 'Bestätigen')
    await sleep(1500)
    expect(new URL(second.page.url()).pathname === '/admin/mfa/', 'the code already used for enrolment is refused (no replay)')
    await clickText(second.page, 'Wiederherstellungscode verwenden')
    await fill(second.page, OTP, recovery[0])
    await clickText(second.page, 'Bestätigen')
    expect(await waitPath(second.page, '/admin/'), 'a recovery code opens the admin', second.page.url())
    expect((await db.collection('adminMfa').findOne({ _id: admin.userId }))?.recoveryCodeHashes?.length === 7, '…and is used up (7 left)')
    await second.ctx.close()

    // ---- 4. Next sign-in: fresh authenticator code, not the used recovery code -----------
    const third = await newPage(browser)
    await signIn(third.page, admin.email, admin.password)
    await waitPath(third.page, '/admin/mfa/')
    await clickText(third.page, 'Wiederherstellungscode verwenden')
    await fill(third.page, OTP, recovery[0])
    await clickText(third.page, 'Bestätigen')
    await sleep(1500)
    expect(new URL(third.page.url()).pathname === '/admin/mfa/', 'a used recovery code does not work again')
    await clickText(third.page, 'Code aus der App verwenden')
    // An authenticator shows a new code every 30 s; codes up to the enrolment step are spent.
    while (totpCounter(Date.now()) <= enrolCounter) await sleep(1000)
    await fill(third.page, OTP, generateTotp(secret))
    await clickText(third.page, 'Bestätigen')
    expect(await waitPath(third.page, '/admin/'), 'a fresh authenticator code opens the admin', third.page.url())
    await third.page.goto(`${BASE}/admin/security/`, { waitUntil: 'networkidle2' })
    expect((await bodyText(third.page)).includes('2FA ist aktiv'), '…and the security page shows 2FA as active')

    // ---- 5. Lost phone and codes: reset from the server shell -----------------------------
    const dry = execFileSync(process.execPath, ['scripts/ops/admin-2fa-reset.mjs', `--email=${admin.email}`], { encoding: 'utf8' })
    expect(/Nothing changed/.test(dry) && Boolean((await db.collection('adminMfa').findOne({ _id: admin.userId }))?.enabledAt), 'reset script without --yes changes nothing')
    const done = execFileSync(process.execPath, ['scripts/ops/admin-2fa-reset.mjs', `--email=${admin.email}`, '--yes'], { encoding: 'utf8' })
    expect(/2FA setup removed/.test(done) && (await db.collection('adminMfa').findOne({ _id: admin.userId })) === null, 'reset script removes the 2FA setup', done.trim().split('\n').pop())
    await third.page.goto(`${BASE}/admin/users/`, { waitUntil: 'networkidle2' })
    expect(await waitPath(third.page, '/admin/login/'), '…and signs the account out everywhere', third.page.url())
    await signIn(third.page, admin.email, admin.password)
    expect(await waitPath(third.page, '/admin/security/'), '…the next sign-in has to set 2FA up again', third.page.url())
    await third.ctx.close()
  } finally {
    await browser.close()
    for (const c of ['sessions', 'authTokens']) await db.collection(c).deleteMany({ userId: admin.userId })
    await db.collection('adminMfa').deleteOne({ _id: admin.userId })
    await db.collection('adminAudit').deleteMany({ actorId: admin.userId })
    await db.collection('users').deleteOne({ _id: admin.userId })
    await db.collection('emailLogs').deleteMany({ recipient: admin.email })
    await client.close()
  }
  console.log(failed ? `\n${failed} check(s) failed` : '\nall admin 2FA checks passed')
  process.exit(failed ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
