import 'server-only'
import { createSign } from 'node:crypto'
import { SITE_URL } from '@/seo/site'
import { sendMail } from '@/server/mailer'

/**
 * Sitemap health check (v1 sitemap-health-check) and the runtime part of v1
 * scripts/search-console.mjs: Search Console sitemap submit and IndexNow pings.
 * URL inspection stays a CI script (it needs ~1 h and a 2 000/day quota).
 */

/** The IndexNow key; its file is served at /<key>.txt from public/. */
export const INDEXNOW_KEY = process.env.INDEXNOW_KEY?.trim() || 'ed91499583f263e763283fe21808392b'
const ALERT_EMAIL = process.env.ALERT_EMAIL?.trim() || 'kontakt@4mytarot.com'
const base = () => (process.env.SITEMAP_HEALTH_BASE_URL?.trim() || SITE_URL).replace(/\/$/, '')

// ── Sitemap health ──────────────────────────────────────────────────────────

export interface SitemapCheck {
  name: string
  status: 'ok' | 'error'
  urlCount: number
  error?: string
  responseTime: number
}

/**
 * Minimum URL counts per file (a sudden drop means a broken data source). The article sitemap
 * lists only the indexable sections (cardArticleIndexShared.ts: 78 German love articles now);
 * v1's 1200 dated from before that policy and raised a false alarm every day.
 */
const MIN_URLS: Record<string, number> = { 'sitemap.xml': 3, 'sitemap-main.xml': 150, 'sitemap-lexikon.xml': 450, 'sitemap-seo-articles.xml': 70 }

async function checkSitemap(url: string, isIndex: boolean): Promise<SitemapCheck> {
  const name = url.split('/').pop() || url
  const started = Date.now()
  try {
    const res = await fetch(url, { headers: { 'User-Agent': '4mytarot-sitemap-health' }, cache: 'no-store', signal: AbortSignal.timeout(30_000) })
    const responseTime = Date.now() - started
    if (!res.ok) return { name, status: 'error', urlCount: 0, error: `HTTP ${res.status}: ${res.statusText}`, responseTime }
    const xml = await res.text()
    const urlCount = (xml.match(isIndex ? /<sitemap>/g : /<url>/g) ?? []).length
    if (!xml.includes('<?xml') || (!xml.includes('</urlset>') && !xml.includes('</sitemapindex>'))) {
      return { name, status: 'error', urlCount, error: 'Ungültige XML-Struktur', responseTime }
    }
    const min = MIN_URLS[name] ?? 1
    if (urlCount < min) return { name, status: 'error', urlCount, error: `Zu wenige URLs (${urlCount} < ${min})`, responseTime }
    return { name, status: 'ok', urlCount, responseTime }
  } catch (error) {
    return { name, status: 'error', urlCount: 0, error: error instanceof Error ? error.message : 'Unbekannter Fehler', responseTime: Date.now() - started }
  }
}

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function alertHtml(report: { timestamp: string; sitemaps: SitemapCheck[]; totalUrls: number; errors: string[] }): string {
  const rows = report.sitemaps
    .map(
      (s) =>
        `<tr><td style="padding:8px;border:1px solid #e5e7eb;">${esc(s.name)}</td><td style="padding:8px;border:1px solid #e5e7eb;text-align:center;color:${s.status === 'ok' ? '#16a34a' : '#dc2626'};font-weight:bold;">${s.status.toUpperCase()}</td><td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">${s.urlCount.toLocaleString('de-DE')}</td><td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">${s.responseTime}ms</td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(s.error || '—')}</td></tr>`,
    )
    .join('')
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
<div style="background:linear-gradient(135deg,#6d4af5 0%,#4a2bc2 100%);padding:20px;border-radius:8px 8px 0 0;"><h1 style="color:#ffffff;margin:0;font-size:20px;">⚠️ Sitemap Health Check Warnung</h1></div>
<div style="background:#fff;padding:20px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
<p style="color:#374151;margin-top:0;">Der tägliche Sitemap-Health-Check hat <strong style="color:#dc2626;">Probleme</strong> erkannt:</p>
<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:12px;margin-bottom:20px;"><h3 style="color:#991b1b;margin:0 0 8px 0;font-size:14px;">Fehler:</h3><ul style="margin:0;padding-left:20px;">${report.errors.map((e) => `<li style="color:#dc2626;">${esc(e)}</li>`).join('')}</ul></div>
<h3 style="color:#374151;margin-bottom:10px;">Sitemap-Status:</h3>
<table style="width:100%;border-collapse:collapse;font-size:13px;"><thead><tr style="background:#f9fafb;"><th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Datei</th><th style="padding:8px;border:1px solid #e5e7eb;">Status</th><th style="padding:8px;border:1px solid #e5e7eb;text-align:right;">URLs</th><th style="padding:8px;border:1px solid #e5e7eb;text-align:right;">Zeit</th><th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Fehler</th></tr></thead><tbody>${rows}</tbody></table>
<div style="margin-top:20px;padding:12px;background:#f3f4f6;border-radius:6px;"><p style="margin:0;font-size:12px;color:#6b7280;"><strong>Zeitstempel:</strong> ${new Date(report.timestamp).toLocaleString('de-DE', { timeZone: 'Europe/Zurich' })}<br><strong>Gesamt-URLs:</strong> ${report.totalUrls.toLocaleString('de-DE')}</p></div>
<p style="margin-top:20px;font-size:13px;color:#6b7280;">Bitte überprüfe die Sitemap-Routen und die Datenbank-Verbindung.</p></div>
<p style="text-align:center;font-size:11px;color:#9ca3af;margin-top:20px;">Automatische Benachrichtigung von 4mytarot.com</p></body></html>`
}

/** Fetches the sitemap index and every part, validates them, mails an alert on errors. */
export async function sitemapHealthCheck(opts: { alert?: boolean } = {}) {
  const indexUrl = `${base()}/sitemap.xml`
  const index = await checkSitemap(indexUrl, true)
  const children: string[] = []
  if (index.status === 'ok' || index.urlCount > 0) {
    try {
      const xml = await (await fetch(indexUrl, { cache: 'no-store', signal: AbortSignal.timeout(30_000) })).text()
      for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
        // Check the parts on the same host the index was fetched from.
        children.push(m[1].replace(/^https?:\/\/[^/]+/, base()))
      }
    } catch {
      /* reported through the index check */
    }
  }
  const parts = await Promise.all(children.map((url) => checkSitemap(url, false)))
  const sitemaps = [index, ...parts]
  const errors = sitemaps.filter((s) => s.status === 'error').map((s) => `${s.name}: ${s.error}`)
  const report = {
    timestamp: new Date().toISOString(),
    overallStatus: errors.length === 0 ? ('ok' as const) : ('error' as const),
    sitemaps,
    totalUrls: sitemaps.reduce((sum, s) => sum + s.urlCount, 0),
    errors,
  }
  if (report.overallStatus === 'error' && opts.alert !== false) {
    await sendMail({
      // v1 sent this outside email_logs; it needs its own type in EMAIL_TYPES (see report).
      type: 'sitemap_health_alert',
      to: ALERT_EMAIL,
      subject: `⚠️ Sitemap Health Check Warnung - ${errors.length} Fehler`,
      html: alertHtml(report),
    }).catch((e) => console.error('[SITEMAP-HEALTH] alert failed', String(e)))
  }
  return report
}

// ── Sitemap URLs (shared by IndexNow) ───────────────────────────────────────

export async function sitemapEntries(): Promise<{ loc: string; lastmod: string | null }[]> {
  const index = await (await fetch(`${base()}/sitemap.xml`, { cache: 'no-store' })).text()
  const children = [...index.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, base()))
  const out = new Map<string, string | null>()
  for (const child of children) {
    const xml = await (await fetch(child, { cache: 'no-store' })).text()
    for (const block of xml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
      const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(block)?.[1]
      if (loc) out.set(loc, /<lastmod>\s*([^<\s]+)\s*<\/lastmod>/.exec(block)?.[1] ?? null)
    }
  }
  return [...out].map(([loc, lastmod]) => ({ loc, lastmod })).sort((a, b) => a.loc.localeCompare(b.loc))
}

// ── IndexNow ────────────────────────────────────────────────────────────────

/**
 * Tells Bing/Yandex/Seznam/Naver (IndexNow) which URLs changed. Only URLs that are in the
 * sitemap (indexable, canonical) are sent. Without `urls`, every sitemap URL whose lastmod
 * is within `sinceHours` (default 26 h) is sent.
 */
export async function submitIndexNow(opts: { urls?: string[]; sinceHours?: number } = {}) {
  const entries = await sitemapEntries()
  const inSitemap = new Set(entries.map((e) => e.loc))
  let urls: string[]
  if (opts.urls?.length) urls = opts.urls.map((u) => u.trim()).filter((u) => inSitemap.has(u))
  else {
    const since = Date.now() - (opts.sinceHours ?? 26) * 3600_000
    urls = entries.filter((e) => e.lastmod && new Date(e.lastmod).getTime() >= since).map((e) => e.loc)
  }
  if (urls.length === 0) return { submitted: 0, message: 'IndexNow: no changed sitemap URLs' }
  const host = new URL(SITE_URL).host
  let submitted = 0
  for (let i = 0; i < urls.length; i += 10_000) {
    const batch = urls.slice(i, i + 10_000)
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: batch }),
    })
    // 200 = accepted, 202 = accepted, key validation pending.
    if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow: ${res.status} ${await res.text()}`)
    submitted += batch.length
  }
  return { submitted }
}

// ── Search Console ──────────────────────────────────────────────────────────

/** Service-account JWT → access token (GSC_CREDENTIALS = the whole JSON key). */
export async function googleToken(): Promise<{ token: string; email: string }> {
  const raw = process.env.GSC_CREDENTIALS
  if (!raw) throw new Error('GSC_CREDENTIALS is not set (service-account JSON key)')
  const sa = JSON.parse(raw) as { client_email: string; private_key: string }
  const now = Math.floor(Date.now() / 1000)
  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/webmasters', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`
  const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key).toString('base64url')
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
  })
  const body = (await res.json()) as { access_token?: string }
  if (!res.ok || !body.access_token) throw new Error(`Google token request failed: ${JSON.stringify(body)}`)
  return { token: body.access_token, email: sa.client_email }
}

/** Resubmits /sitemap.xml to Search Console (GSC_SITE, e.g. sc-domain:4mytarot.com). */
export async function submitSitemapToSearchConsole() {
  const site = process.env.GSC_SITE?.trim()
  if (!site) throw new Error('GSC_SITE is not set (e.g. sc-domain:4mytarot.com)')
  const sitemap = `${SITE_URL}/sitemap.xml`
  const { token, email } = await googleToken()
  const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/sitemaps/${encodeURIComponent(sitemap)}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
  })
  if (res.status === 403) throw new Error(`Search Console refused the sitemap submit (403). Add ${email} as a user with "Full" permission in Search Console.`)
  if (!res.ok) throw new Error(`Sitemap submit failed: ${res.status} ${await res.text()}`)
  return { submitted: sitemap, site }
}
