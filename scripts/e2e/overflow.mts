/**
 * Debug helper: lists the outermost elements that stick out past the viewport on a page.
 *   npx tsx scripts/e2e/overflow.mts --base=http://localhost:4811 --path=/admin/partners/ --width=1366 --cookie="4m_session=…"
 */
import puppeteer from 'puppeteer-core'

const arg = (name: string, fallback: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback
const BASE = arg('base', 'http://localhost:4811')
const PATH = arg('path', '/')
const WIDTH = Number(arg('width', '1366'))
const COOKIE = arg('cookie', '')

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: WIDTH, height: 900 })
if (COOKIE) {
  const [name, ...rest] = COOKIE.split('=')
  await page.setCookie({ name, value: rest.join('='), domain: 'localhost', path: '/' })
}
await page.goto(BASE + PATH, { waitUntil: 'networkidle2' })
const offenders = await page.evaluate(() => {
  const vw = document.documentElement.clientWidth
  const out: string[] = []
  for (const el of Array.from(document.body.querySelectorAll('*'))) {
    const r = el.getBoundingClientRect()
    if (r.right <= vw + 1 || r.width === 0) continue
    // Only report the outermost offender of each branch.
    const parent = el.parentElement
    if (parent && parent.getBoundingClientRect().right > vw + 1 && parent !== document.body) continue
    const cls = (el.getAttribute('class') ?? '').slice(0, 140)
    out.push(`${el.tagName.toLowerCase()} right=${Math.round(r.right)} width=${Math.round(r.width)} class="${cls}"`)
  }
  // The ancestor chain of the first offender, with widths: shows which box grows.
  const chain: string[] = []
  let node = Array.from(document.body.querySelectorAll('*')).find((el) => el.getBoundingClientRect().right > vw + 1 && el.tagName === 'TABLE') as HTMLElement | undefined
  while (node && node !== document.body) {
    const cs = getComputedStyle(node)
    chain.push(`${node.tagName.toLowerCase()} w=${Math.round(node.getBoundingClientRect().width)} display=${cs.display} overflowX=${cs.overflowX} minW=${cs.minWidth} class="${(node.getAttribute('class') ?? '').slice(0, 90)}"`)
    node = node.parentElement ?? undefined
  }
  return { vw, sw: document.documentElement.scrollWidth, out: out.slice(0, 12), chain }
})
console.log(JSON.stringify(offenders, null, 2))
await browser.close()
