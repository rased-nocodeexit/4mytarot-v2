/**
 * Logs in as a seeded demo user and screenshots the member dashboard (full page), so product
 * shots for the home showcase can be cut from real UI.
 *   npx tsx scripts/e2e/shot-dashboard.mts [--base=http://localhost:3000] [--width=1280] [--theme=light] [--path=/de/my-account/]
 * Writes .data/shots/dashboard-<width>-<theme>.png and prints the bounding boxes of the
 * dashboard cards (first heading of each <article>/<section>).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const BASE = arg('base', 'http://localhost:3000')
const WIDTH = Number(arg('width', '1280'))
const THEME = arg('theme', 'light')
const PATH = arg('path', '/de/my-account/')
const EMAIL = arg('email', 'premium@4mytarot.test')

const res = await fetch(`${BASE}/api/auth/login/`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: BASE },
  body: JSON.stringify({ email: EMAIL, password: 'Demo-Passwort-2026!' }),
})
const cookie = (res.headers.get('set-cookie') ?? '').match(/4m_session=([^;]+)/)?.[1]
if (!cookie) throw new Error(`login failed: ${res.status} ${await res.text()}`)

mkdirSync('.data/shots', { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
await page.setViewport({ width: WIDTH, height: 900, deviceScaleFactor: 2 })
await page.setCookie({ name: '4m_session', value: cookie, domain: new URL(BASE).hostname, path: '/' })
await page.evaluateOnNewDocument((theme: string) => {
  try {
    localStorage.setItem('4mytarot-theme', theme)
    localStorage.setItem('4mytarot_cookie_consent', JSON.stringify({ essential: true, analytics: false, marketing: false }))
    localStorage.setItem('4mytarot_age_verified', 'true')
    localStorage.setItem('onboarding_tour_dismissed', 'true')
  } catch {}
}, THEME)
await page.goto(BASE + PATH, { waitUntil: 'networkidle0', timeout: 120_000 })
await new Promise((r) => setTimeout(r, 2500))
const boxes = await page.evaluate(() =>
  [...document.querySelectorAll('main article, main section, main [data-card]')].map((el) => {
    const r = el.getBoundingClientRect()
    const h = el.querySelector('h2, h3')?.textContent?.trim().slice(0, 60) ?? ''
    return { h, x: Math.round(r.left), y: Math.round(r.top + window.scrollY), w: Math.round(r.width), hgt: Math.round(r.height) }
  }),
)
const file = `.data/shots/dashboard-${WIDTH}-${THEME}.png`
await page.screenshot({ path: file, fullPage: true })
writeFileSync(`.data/shots/dashboard-${WIDTH}-${THEME}.json`, JSON.stringify(boxes, null, 1))
console.log(file)
for (const b of boxes) console.log(JSON.stringify(b))
await browser.close()
