/**
 * Screenshots of the home showcase band for design review: initial state, after clicking a
 * feature, and after an auto-advance.
 *   npx tsx scripts/e2e/shot-showcase.mts [--base=http://localhost:3000] [--theme=dark] [--width=1366]
 * Writes .data/shots/showcase-<width>-<theme>-<n>.png.
 */
import { mkdirSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const BASE = arg('base', 'http://localhost:3000')
const THEME = arg('theme', 'light')
const WIDTH = Number(arg('width', '1366'))
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

mkdirSync('.data/shots', { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('pageerror', String(e)))
page.on('console', (msg) => msg.type() === 'error' && console.log('console.error', msg.text().slice(0, 300)))
await page.setViewport({ width: WIDTH, height: WIDTH < 600 ? 844 : Number(arg('height', '1000')), deviceScaleFactor: 1 })
await page.evaluateOnNewDocument((theme: string) => {
  try {
    localStorage.setItem('4mytarot-theme', theme)
    localStorage.setItem('onboarding_tour_dismissed', 'true')
    localStorage.setItem('4mytarot_cookie_consent', JSON.stringify({ essential: true, analytics: false, marketing: false }))
  } catch {}
}, THEME)
await page.goto(`${BASE}/de/`, { waitUntil: 'networkidle0', timeout: 90_000 })
const shot = async (n: string) => {
  const file = `.data/shots/showcase-${WIDTH}-${THEME}-${n}.png`
  await page.screenshot({ path: file })
  console.log(file)
}
const toBand = () => page.evaluate(() => {
  const el = document.querySelector('section[aria-labelledby="showcase-heading"]')
  window.scrollTo(0, (el?.getBoundingClientRect().top ?? 0) + window.scrollY - 70)
})
await toBand()
await wait(1500)
await shot('0')
const buttons = await page.$$('section[aria-labelledby="showcase-heading"] h3 button')
console.log('tabs', buttons.length)
await buttons[6]?.click()
await page.mouse.move(WIDTH - 300, 500)
await toBand()
await wait(1200)
await shot('1')
await buttons[3]?.click()
await toBand()
await wait(1200)
await shot('2')
await browser.close()
