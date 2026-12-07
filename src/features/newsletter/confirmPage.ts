/**
 * Minimal HTML page behind the confirmation link: one button that POSTs the token to the same
 * endpoint (same origin). Self-contained (inline styles in the Noir & Or palette, light and
 * dark), noindex, works at 360 px, the button is ≥ 44 px high. Every value is escaped.
 */
import type { Locale } from '@/routes/locales'
import { CONFIRM_PAGE_COPY } from './copy'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function confirmPageHtml(opts: { locale: Locale; signName: string; token: string; backHref: string }): string {
  const t = CONFIRM_PAGE_COPY[opts.locale]
  return `<!DOCTYPE html>
<html lang="${opts.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="same-origin"><meta name="color-scheme" content="light dark"><title>${esc(t.title)} · 4mytarot.com</title>
<style>
:root{--bg:#f7f3ea;--card:#fffdf8;--ink:#17140f;--muted:#5a5246;--line:#e3d8c2;--gold:#7a5a12;--btn:#8a6418;--btn-ink:#fffdf8}
@media (prefers-color-scheme:dark){:root{--bg:#0b0a08;--card:#16130e;--ink:#f3ecdc;--muted:#c2b8a3;--line:#3a3122;--gold:#e2c27a;--btn:#e2c27a;--btn-ink:#17140f}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:var(--bg);color:var(--ink);font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
main{width:100%;max-width:30rem;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:32px 24px}
p.brand{margin:0 0 20px;font:italic 1.1rem Georgia,"Times New Roman",serif;color:var(--gold)}
h1{margin:0 0 12px;font:normal 1.75rem/1.2 Georgia,"Times New Roman",serif}
p{margin:0 0 24px;color:var(--muted)}
button{display:inline-flex;align-items:center;justify-content:center;width:100%;min-height:48px;padding:12px 24px;border:0;border-radius:999px;background:var(--btn);color:var(--btn-ink);font-family:inherit;font-size:1rem;font-weight:600;line-height:1.2;cursor:pointer}
button:focus-visible,a:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
a{display:inline-block;margin-top:16px;padding:10px 0;color:var(--gold);text-underline-offset:4px}
</style></head>
<body><main>
<p class="brand">4mytarot.com</p>
<h1>${esc(t.title)}</h1>
<p>${esc(t.text(opts.signName))}</p>
<form method="post" action="/api/newsletter/confirm/">
<input type="hidden" name="token" value="${esc(opts.token)}"><input type="hidden" name="lang" value="${opts.locale}">
<button type="submit">${esc(t.button)}</button>
</form>
<a href="${esc(opts.backHref)}">${esc(t.back)}</a>
</main></body></html>`
}
