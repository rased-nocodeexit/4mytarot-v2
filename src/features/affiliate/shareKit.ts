/**
 * Copy-and-paste assets of the partner Promote page (port of v1 components/partner/shareKit.ts):
 * self-contained HTML for a partner's own site and ready-to-post captions. The embeds carry
 * only inline styles, no <script>, and rel="sponsored noopener" (required for affiliate links).
 */
function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** `{code}`-style placeholders; unknown placeholders stay untouched. */
export function fillTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? vars[key] : match))
}

export interface ShareCopy {
  cta: string
  bannerHeadline: string
  bannerSub: string
  bannerCode: string
  postShort: string
  postLong: string
  postBio: string
}

export interface ShareContext {
  link: string
  code: string
  /** Ready-made phrase such as "20% off" — never a bare number. */
  discount: string
  copy: ShareCopy
}

export interface ShareEmbeds {
  textLink: string
  button: string
  banner: string
}

const LINK_ATTRS = (link: string) => `href="${escapeHtml(link)}" target="_blank" rel="sponsored noopener"`
const FONT = "system-ui,-apple-system,'Segoe UI',sans-serif"

export function buildEmbeds({ link, code, discount, copy }: ShareContext): ShareEmbeds {
  const vars = { code, link, discount }
  const cta = escapeHtml(fillTemplate(copy.cta, vars))
  const headline = escapeHtml(fillTemplate(copy.bannerHeadline, vars))
  const sub = escapeHtml(fillTemplate(copy.bannerSub, vars))
  const codeLine = escapeHtml(fillTemplate(copy.bannerCode, vars))

  const textLink = `<a ${LINK_ATTRS(link)}>${cta}</a>`
  const button =
    `<a ${LINK_ATTRS(link)}\n` +
    `   style="display:inline-block;padding:12px 26px;border-radius:9999px;` +
    `background:#c8a24a;color:#1a1420;font:600 15px/1.2 ${FONT};text-decoration:none;">` +
    `${cta}</a>`
  // Literal colours: this markup renders on somebody else's site without our tokens.
  const banner =
    `<a ${LINK_ATTRS(link)}\n` +
    `   style="display:block;box-sizing:border-box;max-width:420px;padding:22px 24px;` +
    `border-radius:16px;background:linear-gradient(135deg,#1a1420,#2b2039);` +
    `border:1px solid rgba(200,162,74,0.35);text-decoration:none;font:400 15px/1.5 ${FONT};">\n` +
    `  <span style="display:block;font-size:19px;font-weight:700;color:#e8c87d;">${headline}</span>\n` +
    `  <span style="display:block;margin-top:6px;color:#efe8dc;">${sub}</span>\n` +
    `  <span style="display:block;margin-top:10px;font-size:13px;letter-spacing:0.12em;color:#b9a98f;">${codeLine}</span>\n` +
    `  <span style="display:inline-block;margin-top:16px;padding:9px 20px;border-radius:9999px;` +
    `background:#c8a24a;color:#1a1420;font-weight:600;font-size:14px;">${cta}</span>\n` +
    `</a>`
  return { textLink, button, banner }
}

export interface SharePosts {
  short: string
  long: string
  bio: string
}

export function buildPosts({ link, code, discount, copy }: ShareContext): SharePosts {
  const vars = { code, link, discount }
  return { short: fillTemplate(copy.postShort, vars), long: fillTemplate(copy.postLong, vars), bio: fillTemplate(copy.postBio, vars) }
}

/** "20% Rabatt" / "5,00 € Rabatt" / the generic phrase (v1 PartnerPromote discountPhrase). */
export function discountPhrase(
  t: { discountWith: string; discountGeneric: string },
  coupon: { percent: number | null; amountEur: number | null },
  formatEur: (eur: number) => string,
): string {
  if (coupon.percent) return fillTemplate(t.discountWith, { value: `${coupon.percent}%` })
  if (coupon.amountEur) return fillTemplate(t.discountWith, { value: formatEur(coupon.amountEur) })
  return t.discountGeneric
}
