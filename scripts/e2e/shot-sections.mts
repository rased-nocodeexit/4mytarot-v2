/**
 * Viewport screenshots of the home while scrolling (full-page captures miss the scroll-reveal
 * animation).  npx tsx scripts/e2e/shot-sections.mts [--width=1366] [--height=900] [--theme=dark] [--base=http://localhost:3000]
 * Writes .data/shots/sec-<width>-<theme>-<n>.png.
 */
import puppeteer from 'puppeteer-core'
const arg = (n: string, f: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=').slice(1).join('=') ?? f
const W = Number(arg('width', '1366')), H = Number(arg('height', '900')), THEME = arg('theme', 'light'), BASE = arg('base', 'http://localhost:3000')
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] })
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('pageerror', String(e)))
await page.setViewport({ width: W, height: H })
await page.evaluateOnNewDocument((theme: string) => { try { localStorage.setItem('4mytarot-theme', theme); localStorage.setItem('onboarding_tour_dismissed', 'true'); localStorage.setItem('4mytarot_age_verified', 'true'); localStorage.setItem('4mytarot_cookie_consent', JSON.stringify({ essential: true, analytics: false, marketing: false })) } catch {} }, THEME)
await page.goto(`${BASE}/de/`, { waitUntil: 'networkidle0', timeout: 90000 })
const total = await page.evaluate(() => document.documentElement.scrollHeight)
let i = 0
for (let y = 0; y < total; y += H - 80, i++) {
  await page.evaluate((y) => window.scrollTo(0, y), y)
  await new Promise((r) => setTimeout(r, 900))
  const f = `.data/shots/sec-${W}-${THEME}-${i}.png`
  await page.screenshot({ path: f })
  console.log(f)
}
console.log('height', total)
await browser.close()
