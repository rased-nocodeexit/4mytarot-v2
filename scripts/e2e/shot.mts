/**
 * Screenshots for design work: full-page PNGs of the given paths at phone and desktop width.
 * Scrolls through each page first, so lazily loaded images are in the capture.
 *   npx tsx scripts/e2e/shot.mts --base=http://localhost:3000 [--theme=dark] [--full] [--cookie="4m_session=…"] /de/ /de/legung/
 * Writes .data/shots/<width>-<theme>-<path>.png and prints the file names. Console errors
 * and page exceptions are printed too. On Git Bash set MSYS_NO_PATHCONV=1.
 */
import { mkdirSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const BASE = arg('base', 'http://localhost:3000')
const THEME = arg('theme', 'light')
const COOKIE = arg('cookie', '')
const FULL = process.argv.includes('--full')
const WIDTHS = arg('widths', '390,1366').split(',').map(Number)
const paths = process.argv.slice(2).filter((a) => a.startsWith('/'))

mkdirSync('.data/shots', { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
for (const path of paths) {
  for (const width of WIDTHS) {
    const page = await browser.newPage()
    await page.setViewport({ width, height: width < 600 ? 844 : 900, deviceScaleFactor: 1 })
    const host = new URL(BASE).hostname
    if (COOKIE) {
      const [name, ...rest] = COOKIE.split('=')
      await page.setCookie({ name, value: rest.join('='), domain: host, path: '/' })
    }
    await page.evaluateOnNewDocument((theme: string) => {
      try {
        localStorage.setItem('4mytarot-theme', theme)
        localStorage.setItem('4mytarot_cookie_consent', JSON.stringify({ essential: true, analytics: false, marketing: false }))
        localStorage.setItem('4mytarot_age_verified', 'true')
        localStorage.setItem('onboarding_tour_dismissed', 'true')
      } catch {}
    }, THEME)
    page.on('console', (m) => m.type() === 'error' && console.log(`  console.error ${path}: ${m.text().slice(0, 200)}`))
    page.on('pageerror', (e) => console.log(`  pageerror ${path}: ${String(e).slice(0, 200)}`))
    await page.goto(BASE + path, { waitUntil: 'networkidle2', timeout: 120_000 })
    try {
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) {
          window.scrollTo(0, y)
          await new Promise((r) => setTimeout(r, 120))
        }
        window.scrollTo(0, 0)
      })
    } catch {
      await new Promise((r) => setTimeout(r, 3000))
    }
    await new Promise((r) => setTimeout(r, 1500))
    const file = `.data/shots/${width}-${THEME}-${path.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'root'}.png`
    await page.screenshot({ path: file as `${string}.png`, fullPage: FULL })
    console.log(file)
    await page.close()
  }
}
await browser.close()
