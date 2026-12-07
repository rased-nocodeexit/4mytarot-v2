/**
 * Lists layout shifts (with their source elements and rects) on a page under mobile
 * emulation and 4× CPU throttling, plus the final LCP element.
 *   npx tsx scripts/e2e/cls.mts [--base=http://localhost:4811] /de/
 */
import puppeteer, { KnownDevices } from 'puppeteer-core'

const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const BASE = arg('base', 'http://localhost:4811')
const path = process.argv.slice(2).find((a) => a.startsWith('/')) ?? '/de/'

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage()
await page.emulate(KnownDevices['Pixel 5'])
await page.emulateCPUThrottling(4)
await page.evaluateOnNewDocument(() => {
  ;(window as unknown as { __shifts: unknown[]; __lcp: string }).__shifts = []
  new PerformanceObserver((list) => {
    for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean; sources: { node?: Element; previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly }[] }[]) {
      if (e.hadRecentInput) continue
      ;(window as unknown as { __shifts: unknown[] }).__shifts.push({
        value: e.value.toFixed(4),
        sources: e.sources.map((s) => ({
          node: s.node ? `${s.node.nodeName}.${String((s.node as HTMLElement).className ?? '').slice(0, 90)}` : '?',
          prev: [s.previousRect.x, s.previousRect.y, s.previousRect.width, s.previousRect.height].map(Math.round).join(','),
          cur: [s.currentRect.x, s.currentRect.y, s.currentRect.width, s.currentRect.height].map(Math.round).join(','),
        })),
      })
    }
  }).observe({ type: 'layout-shift', buffered: true })
  new PerformanceObserver((list) => {
    const last = list.getEntries().at(-1) as unknown as { element?: Element; startTime: number; size: number }
    ;(window as unknown as { __lcp: string }).__lcp = `${Math.round(last.startTime)}ms size=${last.size} ${last.element?.nodeName}.${String((last.element as HTMLElement)?.className ?? '').slice(0, 80)}`
  }).observe({ type: 'largest-contentful-paint', buffered: true })
})
await page.goto(BASE + path, { waitUntil: 'networkidle0', timeout: 120_000 })
await new Promise((r) => setTimeout(r, 3000))
const out = await page.evaluate(() => ({ shifts: (window as unknown as { __shifts: unknown[] }).__shifts, lcp: (window as unknown as { __lcp: string }).__lcp }))
console.log(JSON.stringify(out, null, 1))
await browser.close()
