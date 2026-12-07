#!/usr/bin/env node
/**
 * Search Console + IndexNow automation, run by .github/workflows/search-console.yml (daily
 * inspection) and search-console-deploy.yml (after a deploy).
 * Plain Node (>= 20, built-in fetch and crypto): no npm install needed in CI.
 *
 *   node scripts/search-console.mjs submit-sitemap
 *       Resubmits https://4mytarot.com/sitemap.xml through the Search Console API.
 *   node scripts/search-console.mjs indexnow <url-list-file>
 *       Tells Bing/Yandex/Seznam/Naver (IndexNow) which URLs changed.
 *   node scripts/search-console.mjs inspect [--limit=1900] [--minutes=50]
 *       URL Inspection API over a rotating slice of the sitemap (Google allows 2,000
 *       inspections per property per day), so the whole site is checked every two days.
 *       Writes index-status.csv and a Markdown summary (GitHub job summary). Stops after
 *       --minutes and reports what it has, so a slow day still produces a report. Exits with
 *       an error when Google answered none of the inspections.
 *
 * What is NOT here, on purpose: Google's "Request indexing". It has no API for normal
 * pages — the Indexing API is limited to job postings and livestream pages, and using it
 * for anything else breaks Google's terms. A good sitemap with honest <lastmod> plus
 * internal links is what gets pages crawled.
 *
 * Env:
 *   GSC_CREDENTIALS  service-account JSON key (the whole file content)
 *   GSC_SITE         Search Console property: "sc-domain:4mytarot.com" or "https://4mytarot.com/"
 *   INDEXNOW_KEY     key whose file is served at https://4mytarot.com/<key>.txt
 */
import { createSign } from 'node:crypto'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'

const BASE = 'https://4mytarot.com'
const SITEMAP = `${BASE}/sitemap.xml`

function fail(msg) {
  console.error(`::error::${msg}`)
  process.exit(1)
}

// ── Google auth: service-account JWT → access token ─────────────────────────
async function googleToken() {
  const raw = process.env.GSC_CREDENTIALS
  if (!raw) fail('GSC_CREDENTIALS is not set (service-account JSON key)')
  let sa
  try {
    sa = JSON.parse(raw)
  } catch {
    fail('GSC_CREDENTIALS is not valid JSON — paste the whole key file')
  }
  const now = Math.floor(Date.now() / 1000)
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`
  const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key).toString('base64url')
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${sig}`,
    }),
  })
  const body = await res.json()
  if (!res.ok) fail(`Google token request failed: ${JSON.stringify(body)}`)
  return { token: body.access_token, email: sa.client_email }
}

function site() {
  // Trimmed: a secret pasted with a trailing newline was sent as "sc-domain:…\n" (400).
  const s = process.env.GSC_SITE?.trim()
  if (!s) fail('GSC_SITE is not set (e.g. sc-domain:4mytarot.com)')
  return s
}

const hint = (email) =>
  `Add ${email} as a user with "Full" permission in Search Console → Settings → Users and permissions.`

// ── Sitemap ─────────────────────────────────────────────────────────────────
async function sitemapUrls() {
  const index = await (await fetch(SITEMAP)).text()
  const children = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  const urls = []
  for (const child of children) {
    const xml = await (await fetch(child)).text()
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1])
  }
  return [...new Set(urls)].sort()
}

async function submitSitemap() {
  const { token, email } = await googleToken()
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site())}/sitemaps/${encodeURIComponent(SITEMAP)}`
  const res = await fetch(url, { method: 'PUT', headers: { Authorization: `Bearer ${token}` } })
  if (res.status === 403) fail(`Search Console refused the sitemap submit (403). ${hint(email)}`)
  if (!res.ok) fail(`Sitemap submit failed: ${res.status} ${await res.text()}`)
  console.log(`✅ Submitted ${SITEMAP} to ${site()}`)
}

// ── IndexNow ────────────────────────────────────────────────────────────────
async function indexNow(file) {
  const key = process.env.INDEXNOW_KEY
  if (!key) fail('INDEXNOW_KEY is not set')
  // Only URLs that are in the sitemap: indexable, canonical pages (no noindex snapshots).
  const inSitemap = new Set(await sitemapUrls())
  const urls = readFileSync(file, 'utf-8')
    .split(/\r?\n/)
    .map((u) => u.trim())
    .filter((u) => inSitemap.has(u))
  if (!urls.length) return console.log('IndexNow: no changed sitemap URLs')
  // The protocol takes up to 10,000 URLs per request.
  for (let i = 0; i < urls.length; i += 10000) {
    const batch = urls.slice(i, i + 10000)
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: '4mytarot.com', key, keyLocation: `${BASE}/${key}.txt`, urlList: batch }),
    })
    // 200 = accepted, 202 = accepted, key validation pending.
    if (res.status !== 200 && res.status !== 202) fail(`IndexNow: ${res.status} ${await res.text()}`)
    console.log(`✅ IndexNow: ${batch.length} URL(s) submitted (HTTP ${res.status})`)
  }
}

// ── URL Inspection ──────────────────────────────────────────────────────────
async function inspect(limit, minutes) {
  const deadline = Date.now() + minutes * 60000
  const { token, email } = await googleToken()
  const all = await sitemapUrls()
  if (!all.length) fail('sitemap returned no URLs')
  // Deterministic rotation: day N inspects slice N, so no state has to be stored.
  const day = Math.floor(Date.now() / 86400000)
  const start = (day * limit) % all.length
  const slice = [...all.slice(start), ...all.slice(0, start)].slice(0, Math.min(limit, all.length))

  const rows = []
  let outOfTime = false
  let answered = 0
  let lastError = ''
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  for (const [i, url] of slice.entries()) {
    if (Date.now() >= deadline) {
      outOfTime = true
      console.log(`Time limit of ${minutes} minutes reached after ${i} inspections — stopping for today.`)
      break
    }
    let res = null
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        res = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ inspectionUrl: url, siteUrl: site() }),
        })
        if (res.status !== 429 && res.status < 500) break
      } catch (err) {
        res = null
        console.log(`  network error on ${url}: ${err.message}`)
      }
      await sleep(15000 * (attempt + 1))
    }
    if (res?.status === 403) fail(`URL Inspection refused (403). ${hint(email)}`)
    if (res?.status === 429) {
      console.log(`Quota reached after ${i} inspections — stopping for today.`)
      break
    }
    const body = res ? await res.json().catch(() => ({})) : {}
    const r = body.inspectionResult?.indexStatusResult
    const status = `HTTP ${res?.status ?? 'network error'}`
    if (r) answered++
    else lastError = `${status} ${body.error?.message || ''}`.trim()
    rows.push({
      url,
      verdict: r?.verdict || status,
      coverage: r?.coverageState || body.error?.message || '',
      lastCrawl: r?.lastCrawlTime || '',
      googleCanonical: r?.googleCanonical || '',
      userCanonical: r?.userCanonical || '',
    })
    if ((i + 1) % 100 === 0) console.log(`  ${i + 1}/${slice.length}`)
    await sleep(110) // stays under 600 requests/minute
  }

  const esc = (s) => `"${String(s).replace(/"/g, '""')}"`
  writeFileSync(
    'index-status.csv',
    'url,verdict,coverage,last_crawl,google_canonical,user_canonical\n' +
      rows.map((r) => [r.url, r.verdict, r.coverage, r.lastCrawl, r.googleCanonical, r.userCanonical].map(esc).join(',')).join('\n')
  )

  const byState = {}
  for (const r of rows) byState[r.coverage || r.verdict] = (byState[r.coverage || r.verdict] || 0) + 1
  const indexed = rows.filter((r) => r.verdict === 'PASS').length
  const canonicalMismatch = rows.filter((r) => r.googleCanonical && r.userCanonical && r.googleCanonical !== r.userCanonical)
  const notIndexed = rows.filter((r) => r.verdict !== 'PASS')

  let md = `## Google index status — ${new Date().toISOString().slice(0, 10)}\n\n`
  md += `Inspected **${rows.length}** of ${all.length} sitemap URLs (today's slice; the whole sitemap every ${Math.ceil(all.length / limit)} days).\n\n`
  if (outOfTime) md += `Stopped at the ${minutes}-minute limit, so this is less than a full slice.\n\n`
  md += `**Indexed: ${indexed} / ${rows.length} (${rows.length ? Math.round((indexed / rows.length) * 100) : 0}%)**\n\n`
  md += `| Coverage state | URLs |\n|---|---|\n`
  for (const [k, v] of Object.entries(byState).sort((a, b) => b[1] - a[1])) md += `| ${k} | ${v} |\n`
  if (canonicalMismatch.length) {
    md += `\n### Google chose a different canonical (${canonicalMismatch.length})\n\n`
    for (const r of canonicalMismatch.slice(0, 50)) md += `- ${r.url} → Google: ${r.googleCanonical}\n`
  }
  if (notIndexed.length) {
    md += `\n### Not indexed (first 100 of ${notIndexed.length}; full list in the index-status artifact)\n\n`
    for (const r of notIndexed.slice(0, 100)) md += `- ${r.url} — ${r.coverage}${r.lastCrawl ? ` (crawled ${r.lastCrawl.slice(0, 10)})` : ''}\n`
  }
  writeFileSync('index-status.md', md)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md)
  console.log(md)
  // A run where every request failed would otherwise look green.
  if (!answered) fail(`Google answered none of the ${rows.length} inspections. Last error: ${lastError || 'none, the daily quota was already used'}`)
}

// ── CLI ─────────────────────────────────────────────────────────────────────
const [cmd, arg] = process.argv.slice(2)
const option = (name, fallback) =>
  Number(process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] || fallback)
if (cmd === 'submit-sitemap') await submitSitemap()
else if (cmd === 'indexnow') await indexNow(arg || fail('usage: indexnow <url-list-file>'))
else if (cmd === 'inspect') await inspect(option('limit', 1900), option('minutes', 50))
else fail('usage: search-console.mjs submit-sitemap | indexnow <file> | inspect [--limit=N] [--minutes=N]')
