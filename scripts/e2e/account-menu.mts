/**
 * Account menu with unseen personal content (v1 Header: "Neuer Wochenimpuls" / "Neue
 * Monatsbotschaft"). Creates a throwaway user through the real sign-up flow, stores this
 * week's impulse and this month's message as unseen, opens the header account menu in Chrome
 * and checks both lines and their link; then marks them seen and checks they are gone.
 * Cleans up after itself.
 *
 *   npm run e2e:mocks & npm run e2e:server
 *   CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" npx tsx scripts/e2e/account-menu.mts --base=http://localhost:4811
 */
import { mkdirSync } from 'node:fs'
import { MongoClient, ObjectId } from 'mongodb'
import puppeteer from 'puppeteer-core'
import { isoWeekKey, monthKey } from '../../src/features/personal/period'
import { loadEnvFiles } from '../seed/lib'

loadEnvFiles()
const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback
const BASE = arg('base', 'http://localhost:4811').replace(/\/$/, '')
const INBOX = arg('inbox', 'http://127.0.0.1:4899')
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const SHOTS = '.data/e2e/screens'

async function createUser() {
  const stamp = Date.now()
  const email = `e2e-menu+${stamp}@example.test`
  const password = `Sternlicht-${stamp}-z`
  let cookie = ''
  const post = async (path: string, body: unknown) => {
    const res = await fetch(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: BASE, ...(cookie ? { Cookie: cookie } : {}) },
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
  if (!code) throw new Error('no verification mail (are the e2e mocks running?)')
  await post('/api/auth/verify-code/', { email, code })
  await post('/api/auth/login/', { email, password })
  const me = (await (await fetch(`${BASE}/api/me/`, { headers: { Cookie: cookie } })).json()) as { user: { id: string } }
  return { email, cookie, userId: new ObjectId(me.user.id) }
}

async function main() {
  mkdirSync(SHOTS, { recursive: true })
  const user = await createUser()
  const client = await new MongoClient(process.env.MONGODB_URI!).connect()
  const db = client.db(process.env.MONGODB_DB ?? '4mytarot')
  const now = new Date()
  const base = { userId: user.userId, lang: 'de', sunSign: null, moonSign: null, seenAt: null, model: null, createdAt: now, updatedAt: now }
  await db.collection('personalContent').insertMany([
    { _id: new ObjectId(), ...base, type: 'weeklyImpulse', periodKey: isoWeekKey(now), data: { theme: 'Test' } },
    { _id: new ObjectId(), ...base, type: 'monthlyMessage', periodKey: monthKey(now), data: { theme: 'Test' } },
  ])

  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })
  let failed = 0
  const expect = (ok: boolean, what: string) => {
    console.log(`${ok ? '✓' : '✗'} ${what}`)
    if (!ok) failed++
  }
  try {
    const ctx = await browser.createBrowserContext()
    const [name, value] = user.cookie.split('=')
    await ctx.setCookie({ name, value, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' })
    const page = await ctx.newPage()
    const errors: string[] = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 200)))
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)))
    await page.evaluateOnNewDocument(() => {
      localStorage.setItem('4mytarot_cookie_consent', JSON.stringify({ essential: true, analytics: false, marketing: false, timestamp: new Date().toISOString() }))
      localStorage.setItem('onboarding_tour_completed', 'true')
      localStorage.setItem('4mytarot_age_verified', 'true')
    })
    for (const [vpName, width] of [['desktop', 1366], ['mobile', 390]] as const) {
      await page.setViewport({ width, height: 900 })
      await page.goto(`${BASE}/de/`, { waitUntil: 'networkidle2' })
      const opened = await page.evaluate(() => {
        const trigger = document.querySelector('header button[aria-label="Mein Konto"]')
        ;(trigger as HTMLElement | undefined)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' }))
        return Boolean(trigger)
      })
      expect(opened, `${vpName}: account menu trigger found`)
      await page.waitForSelector('[role=menu]', { timeout: 5000 }).catch(() => {})
      await new Promise((r) => setTimeout(r, 1500))
      const lines = await page.evaluate(() =>
        [...document.querySelectorAll('[role=menu] a')].map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href') })),
      )
      const weekly = lines.find((l) => l.text === 'Neuer Wochenimpuls')
      const monthly = lines.find((l) => l.text === 'Neue Monatsbotschaft')
      expect(Boolean(weekly), `${vpName}: "Neuer Wochenimpuls" in the menu → ${weekly?.href}`)
      expect(Boolean(monthly), `${vpName}: "Neue Monatsbotschaft" in the menu → ${monthly?.href}`)
      await page.screenshot({ path: `${SHOTS}/${vpName}-account-menu-new.png` })
      await page.keyboard.press('Escape')
    }

    await db.collection('personalContent').updateMany({ userId: user.userId }, { $set: { seenAt: new Date() } })
    await page.setViewport({ width: 1366, height: 900 })
    await page.goto(`${BASE}/de/`, { waitUntil: 'networkidle2' })
    await page.evaluate(() => {
      const trigger = document.querySelector('header button[aria-label="Mein Konto"]')
      ;(trigger as HTMLElement | undefined)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' }))
    })
    await page.waitForSelector('[role=menu]', { timeout: 5000 }).catch(() => {})
    await new Promise((r) => setTimeout(r, 1500))
    const after = await page.evaluate(() => [...document.querySelectorAll('[role=menu] a')].map((a) => a.textContent?.trim()))
    expect(!after.includes('Neuer Wochenimpuls') && !after.includes('Neue Monatsbotschaft'), 'after "seen": both lines gone')
    expect(after.length > 0, `menu still has its links (${after.length})`)
    expect(errors.length === 0, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
  } finally {
    await browser.close()
    for (const c of ['personalContent', 'sessions', 'authTokens', 'purchases']) await db.collection(c).deleteMany({ userId: user.userId })
    await db.collection('users').deleteOne({ _id: user.userId })
    await db.collection('emailLogs').deleteMany({ recipient: user.email })
    await client.close()
  }
  console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed')
  process.exit(failed ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
