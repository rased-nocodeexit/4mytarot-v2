/**
 * Screenshots of the site shell for design review: the desktop mega menus (hovered), the
 * footer, and the opened mobile menu.
 *   npx tsx scripts/e2e/shot-shell.mts [--base=http://localhost:3000] [--theme=dark] [/de/preise/]
 * Writes .data/shots/shell-*.png.
 */
import { mkdirSync } from 'node:fs'
import puppeteer, { type Page } from 'puppeteer-core'

const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const BASE = arg('base', 'http://localhost:3000')
const THEME = arg('theme', 'light')
const PATH = process.argv.slice(2).find((a) => a.startsWith('/')) ?? '/de/preise/'

mkdirSync('.data/shots', { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})

async function open(width: number, height: number): Promise<Page> {
  const page = await browser.newPage()
  await page.setViewport({ width, height, deviceScaleFactor: 1 })
  await page.evaluateOnNewDocument((theme: string) => {
    try {
      localStorage.setItem('4mytarot-theme', theme)
      localStorage.setItem('4mytarot_cookie_consent', JSON.stringify({ necessary: true, analytics: false, marketing: false, timestamp: Date.now() }))
    } catch {}
  }, THEME)
  await page.goto(BASE + PATH, { waitUntil: 'networkidle0', timeout: 90_000 })
  return page
}

const out = (name: string) => `.data/shots/shell-${THEME}-${name}.png`

const desk = await open(1366, 900)
const buttons = await desk.$$('nav[aria-label="Main"] > div > button')
for (const [i, b] of buttons.entries()) {
  await b.hover()
  await new Promise((r) => setTimeout(r, 450))
  await desk.screenshot({ path: out(`menu${i}`) })
  console.log(out(`menu${i}`))
}
await desk.mouse.move(5, 600)
await desk.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
await new Promise((r) => setTimeout(r, 600))
await desk.screenshot({ path: out('footer-desk') })
console.log(out('footer-desk'))
await desk.evaluate(() => window.scrollTo(0, 400))
await new Promise((r) => setTimeout(r, 400))
await desk.screenshot({ path: out('scrolled-desk') })
console.log(out('scrolled-desk'))

const phone = await open(390, 844)
const footer = await phone.$('footer')
await footer?.screenshot({ path: out('footer-phone') })
console.log(out('footer-phone'))
await phone.evaluate(() => window.scrollTo(0, 0))
await phone.click('header button[aria-label][class*="lg:hidden"]')
await new Promise((r) => setTimeout(r, 600))
await phone.screenshot({ path: out('mobile-menu') })
console.log(out('mobile-menu'))

await browser.close()
