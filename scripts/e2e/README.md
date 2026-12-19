# End-to-end checks

Run the whole site against a production build without any real key or external service.
Local stand-ins replace SMTP, Gemini and Stripe; MongoDB is the local dev database
(`npm run db:local`, seeded with `npx tsx scripts/migrate/content.ts --offline`).

```bash
npx next build
npm run e2e:mocks      # terminal 1: SMTP capture :2525 + Gemini mock + inbox on :4899
npm run e2e:server     # terminal 2: next start on :4811, wired to the mocks
npm run e2e:smoke      # API flow, 60 checks
CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" npm run e2e:browser   # 89 pages × 2 widths
```

| Script | What it proves |
|---|---|
| `smoke.ts` | Sign-up → verification mail (code + link) → login → profile → saved readings → premium gate → signed Stripe webhook (forged signature refused, replay idempotent) → entitlements → AI generation and caching → credit consumption → subscription webhook → astrology APIs with the exact bodies the pages send → coupon and portal without Stripe → contact mail → password reset by mail → cron auth → partner signup → CSRF → member 307 → account deletion. Cleans up after itself. |
| `browser.ts` | Real Chrome, 360 px and 1366 px: no console errors, uncaught exceptions, CSP violations, failed same-origin requests or HTTP 5xx; exactly one `<h1>`; no horizontal scrolling. Public pages in all 6 languages, member area and all admin pages (a throwaway premium admin user). Screenshots in `.data/e2e/screens/`. |
| `browser.ts --only=admin --trace` | Only the paths that contain the text (no leading slash in Git Bash, it rewrites `/…` arguments); `--trace` lists every request with duration, status and cache use. The whole run takes about 10 minutes. |
| `browser.ts --blog` | Also the blog index and posts. The blog exists only with published posts: insert two local test posts with `node --env-file=.env.local scripts/e2e/seed-blog.mjs`, rebuild, test, then `… seed-blog.mjs --remove` and rebuild. |
| `../seo-audit.mts` (`npm run seo:deep`) | Deep SEO audit from robots.txt + sitemap index: every sitemap URL (status, canonical, hreflang reciprocity, html lang, title/description, h1, JSON-LD required fields, Open Graph), every internal link target (broken, redirecting, indexable but missing from the sitemap), image-sitemap sample. Add `--production` against a `SITE_ENV=production` build to fail on a noindex header. |
| `account-menu.mts` | Header account menu of a signed-in member at 1366 px and 390 px: "Neuer Wochenimpuls" / "Neue Monatsbotschaft" lines while that content is unseen (v1 Header), gone once seen. Throwaway user, cleans up after itself. |
| `security.mts` | Sign-up race, verification link (no sign-in on another browser), reset link via cookie, login lockout, partner payout password + notice, oversized bodies, cron 404; `--mfa-base=` (a second server with `ADMIN_MFA_OPTIONAL=0`) adds admin 2FA enforcement. Throwaway users, cleans up. |
| `reading-unlock.mts` | Reading flow in Chrome: a free three-card reading shows locked placeholders and no paid text reaches the browser; with one premium credit a Celtic Cross shows the paid sections and the server-made 3-month perspective, and the credit is used exactly once. Throwaway users, cleans up. |
| `admin-2fa.mts` | Admin two-factor sign-in in Chrome against a server started with `ADMIN_MFA_OPTIONAL=0`: only the security page opens without 2FA, enrolment (wrong code refused, recovery codes shown, key stored encrypted), a new sign-in needs a code (pages and admin APIs closed, no replay, recovery code works once), `admin:2fa-reset`. Also checks that the server uses the proxy's `x-forwarded-for` and not a forged `cf-connecting-ip`. Throwaway admin, cleans up. |
| `overflow.mts` | Debug helper: which element makes a page wider than the viewport. |
| `mocks.mjs` | The stand-ins. `GET :4899/__mails` lists captured mails, `GET :4899/__ai` the AI requests. |
| `ai-answers.mjs` | What the AI stand-in answers: for every prompt of the personal texts, the astro profile analysis, the synthesis and the reading interpretation, an answer in the parser's format and in the language the prompt asks for (several sentences and paragraphs, so pages show generated text, not fallbacks). `ai-answers.test.ts` (vitest) feeds the real prompt builders through it into the real parsers in all six languages. Not covered: the cron's fresh horoscopes and the admin generators (they get a neutral JSON object and use their own fallbacks). |

On Git Bash, set `MSYS_NO_PATHCONV=1` before passing paths like `--path=/admin/`.

Not covered here (needs the real accounts): a real Stripe Checkout payment and portal session,
real Gemini output quality, delivery through the production SMTP server, Search Console.
