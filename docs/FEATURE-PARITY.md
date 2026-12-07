# Feature parity: v1 → v2

Every feature of the live site (React + Supabase, audited 2026-11-29) must exist in v2 before launch.
Tick an item only when it is built **and** covered by a test or a written manual check.
Phase numbers follow the rebuild plan (0 Foundation, 2 Public pages, 3 Tools/accounts/payments, 4 Admin/partners/jobs, 5 Launch).

Legend: `[ ]` open · `[x]` done · *(gap)* = exists in v1 data but was never finished; decide before launch.

## URLs and SEO (Phase 0 → 2)

- [x] Route registry reproduces all 3,230 v1 URLs (`src/routes/registry.test.ts`)
- [x] Root `/` → `/de/` 301; pre-i18n paths (`/legung`, `/preise` …) 301
- [x] Trailing slash, lowercase and duplicate slashes fixed in one 301 hop; query string kept (`?code=` affiliate links)
- [x] Legacy sign spellings and English sign keys 301 to localised slugs; legacy life-area slugs 301
- [x] Unknown URLs return a real 404 for every user agent
- [x] Staging sends `X-Robots-Tag: noindex` (only `SITE_ENV=production` drops it)
- [x] Security headers: HSTS, nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy
- [x] Content-Security-Policy (`next.config.ts`): strict same-origin policy on `/admin/`; public pages block plugins, `<base>` hijacking, framing, foreign form posts and mixed content. Script sources stay open on public pages because admin-managed ad tags and GTM load arbitrary vendors after consent (nonces would also force every page to render per request).
- [x] Legacy lexicon slug repair (suffix dropped, umlauts, renamed cards, wrong language) → `redirects` collection
- [x] `/xx/admin/*` → `/admin/*` (301; admin at `/admin/` with 2FA)
- [x] Title/description templates from v1 `seoMeta.ts`, `astroSeoMeta.ts`
- [x] Canonical, hreflang × 6 + x-default, only for indexable translations
- [x] OG/Twitter tags; generated OG images per card and sign
- [x] JSON-LD: Organization, WebSite, WebPage, CollectionPage + ItemList, Article (+ author, dates), BreadcrumbList, ImageObject, WebApplication, Product/Offer
- [x] Sitemaps: main, lexicon, astro, articles, images; honest lastmod; only indexable 200 URLs
- [x] robots.txt (admin, partner dashboard, set-password, checkout, `session_id` blocked)
- [x] `llms.txt` (low priority)
- [x] Data-driven index policy (`indexable`, `reviewedAt`) replacing `cardArticleIndex.ts`
- [x] Internal link graph (port `cardLinks.ts`, CardRelatedLinks); crawlable mega-menu
- [x] HTML sitemap page (`seitenuebersicht`)
- [x] IndexNow + Search Console submit on publish; daily URL inspection job
- [x] SEO parity crawler v1 vs v2 (status, canonical, hreflang, title, H1, robots, words, links)

## Public pages (Phase 2), each in 6 languages unless noted

- [x] Home: CMS hero, feature showcase, pricing preview, demo reading modal, sticky trial banner, onboarding tour
- [x] Lexicon hub with search and category filter; 78 lexicon entries (+ long-form Markdown from `content/cards`)
- [x] 7 tarot group hubs (major, minor, 4 suits, court)
- [x] Card article index; 312 card articles (78 × love, career, spirituality, decision); combinations page
- [x] Guide hub + 10 guide articles (+ `content/guides` overrides)
- [x] Horoscope hub; daily × 12; weekly × 12; life area (love, career, finance, health) × 12
- [x] Zodiac overview + 12 sign pages; Chinese zodiac overview + 12 animal pages; Chinese horoscope page
- [x] Moon sign page and calculator
- [x] Landing pages: tarot-legen-online, tarot-legen-online-kostenlos, warum-4mytarot, premium, preise
- [x] FAQ, about, contact (form, rate-limited), imprint, privacy, terms, partner terms, disclaimer, ads disclaimer
- [x] Page explainers from `content/pages` (PageExplainer)
- [x] Rauhnächte (German only): 12 nights, one card and one question each
- [x] Gallery of all 78 cards

## Reading tools and astrology (Phase 3)

- [x] Main reading (`Legung`): 7 topics × 4–6 subtopics; layouts basic 3 (free), Love Cross 5 (premium), Celtic Cross 5-card variant (premium), Decision Mirror 3 (subscription); 3 time perspectives
- [x] Shuffle animation, card flip, reveal, reversed cards; reduced motion
- [x] Up to 6 pre-written text variants per card field (upright, reversed, advice, love, career, spiritual), random pick; all 6 languages
- [x] Result: astro synergy, Chinese zodiac section, element-harmony badge, suit pie chart, premium teasers, save, PDF
- [x] Age gate before readings (`ageVerified`), entertainment disclaimer
- [x] FreeFlow first card: topic → astro input → reveal → upgrade
- [x] Daily card
- [x] Yes/no tarot draw + yes/no table of 78 cards
- [x] Year card calculator (day + month + year, reduced to ≤ 22; method stated)
- [x] Ascendant, moon sign, moon phases calculators
- [x] Partner quizzes: western, moon sign, Chinese, East-West
- [x] Zodiac comparison, Chinese zodiac comparison, combined compatibility analysis (premium, stored)
- [x] Astro profile
- [x] *(gap, new in v2)* Public share page for astro and compatibility analyses: `/de/astro-profil/<id>/`, `/de/kompatibilitaet-analyse/<id>/` (noindex, 96-bit hex ids created on demand via `POST /api/share`; "Teilen" on the astro chart card, the astro profile and a saved East-West analysis; v1 strings `astroChart.share*` / `eastWest.share*`)
- [x] *(gap, new in v2)* Classic 10-card Celtic Cross (`celticCross10`, premium) alongside the 5-card variant: positions 6–10 nearFuture, self, environment, hopesFears, finalOutcome (new strings in all six languages)

## Accounts and member area (Phase 3)

- [x] Signup (email + password, preferred language), login, logout
- [x] Email verification + resend
- [x] Password reset with the custom email
- [x] Roles user / admin / partner; blocked users cannot sign in
- [x] Existing users sign in with their v1 password (bcrypt → scrypt on first login; `src/server/auth/password.test.ts`)
- [x] Profile: display name, language (switches UI), manual sun/moon/rising, birth date/time/place, 4 email opt-ins, weekly impulse theme
- [x] Delete account (and all personal data)
- [x] Dashboard tabs: overview, payments, readings, settings
- [x] Dashboard cards: annual reading, astro chart, card statistics, daily horoscope, daily tarot-astro, Decision Mirror promo, monthly message + archive, monthly outlook, morning impulse, personal summary, weekly energy, weekly impulse + archive
- [x] Charts: astro chart wheel, annual energy chart, monthly heatmap, weekly energy curve
- [x] New-content badge + mark all read
- [x] Saved readings: list, expand, delete with confirm
- [x] 15 PDF exports (reading, astro chart, compatibility, daily fusion, daily/weekly/life-area horoscope, monthly message, monthly outlook, morning impulse, personal summary, weekly energy, weekly impulse, annual reading, admin variant report)
- [x] *(gap, new in v2)* Google and Apple login (OIDC code flow with state + PKCE/nonce, `src/server/auth/oauth.ts`; links a verified e-mail to an existing account). The buttons appear only when the credentials are set (`GOOGLE_*`, `APPLE_*` in `.env.example`) — **needs the owner's Google / Apple developer credentials before launch**

## AI features (Phase 3)

- [x] Gemini via server-only calls; entitlement checks per feature
- [x] Daily, weekly, life-area horoscopes (personal, premium); public pages keep static texts
- [x] Daily tarot-astro fusion, morning impulse, weekly energy, weekly impulse, monthly message, monthly outlook, annual reading, astro chart analysis, personal summary
- [x] Rate limits per user and IP; replace the preview model with a stable one

## Payments (Phase 3)

- [x] Stripe Checkout: trial €1.99 for 7 days then monthly; monthly €9.90; yearly €74.90; single reading €3.99 (+ legacy €9.90 single)
- [x] Product → tier map (single source, tested)
- [x] Coupons (percent or amount), validation, redemption ledger, atomic use count
- [x] Customer portal
- [x] Webhook at the same path `/api/stripe-webhook`; Klarna/Sofort events
- [x] Verify-checkout fallback dialog
- [x] Trial auto-conversion job; payment-failed dunning emails
- [x] Checkout success page; payment history; unused purchase credits

## Affiliate programme (Phase 4)

- [x] `?code=` attribution stored client-side (v1 key `affiliate_code`), 20% customer discount
- [x] Commission = gross × 0.95 × 0.5, one-time; 20-day release; settlement on the 25th
- [x] Credit-note PDFs with sequential numbers; storage bucket `commission-notes`
- [x] Public partner signup; set-password flow
- [x] Partner portal: dashboard, referrals, commissions, statements, promote (share kit, copy fields), account

## Admin CMS (Phase 4)

- [x] Admin login (2FA), single `/admin/`, noindex, role guard on every route and action
- [x] Dashboard stats (users, purchases, subscriptions, readings, coupons, languages)
- [x] Pages: per-language CMS texts (home hero, prices, FAQ intro, about, contact, legal)
- [x] Blog list + editor with translations (TipTap); public blog `/<lang>/blog/` and `/<lang>/blog/<slug>/` (new in v2: index only in languages with posts, 404 otherwise; BlogPosting JSON-LD, hreflang per translation, sitemap-main, HTML site map, footer link; admin “view” now opens the post)
- [x] Media library
- [x] Users: block/ban, grant purchase or subscription, roles, trigger trial conversion
- [x] Coupons
- [x] Partners: approve, reject, pause, change code, commissions, statements, CSV payout, credit notes
- [x] Languages on/off
- [x] Lexicon: AI generate + edit; SEO articles: generate, edit, publish, SEO modules
- [x] Tarot variants generator, tarot debug, tarot matrix, variants overview
- [x] Email test, preview, log; SMTP settings + test
- [x] Sitemap statistics; URL export
- [x] Social links (footer + structured data)
- [x] Ad-tag injector (consent-gated)
- [x] New: revision history per content document; "mark as reviewed"

## Emails and jobs (Phase 4)

- [x] SMTP sending with logging (contact, password reset, verification, weekly impulse, monthly message, new moon, annual reading, payment failed, trial conversion, partner approval/received)
- [x] Jobs: weekly impulse emails (Mondays), monthly message emails (1st), trial conversion (05:10), payment-failed emails, new-moon emails, commission release (06:20), affiliate settlement (25th 07:00)
- [x] Sitemap health check alert

## Site-wide small features (Phase 2–3)

- [x] Cookie consent (analytics, marketing) with Consent Mode v2, choice asked again after 365 days (v1 `CONSENT_EXPIRY_DAYS`); GA4 + GTM always load once the page is idle with consent defaults "denied" (v1 index.html behaviour: cookieless pings, GTM tags follow consent mode), `consent_update` data-layer event on every choice, GTM noscript iframe
- [x] GTM events: reading started/drawn/completed/saved, PDF download, checkout, purchase, signup, login, astro profile, gallery, demo, impulse/message views, errors, checkout fallback
- [x] Dark/light theme toggle (dark default)
- [x] Language switcher keeping the equivalent page
- [x] Astrology mega-menu (links in HTML)
- [x] Breadcrumbs, related content, card related links
- [x] Onboarding tour; scroll-to-top button; scroll restore on navigation
- [x] Toasts; copy-to-clipboard; error boundary
- [x] Non-production hosts never indexed, and on production every other host (www., server name, old domains) gets one 301 to `SITE_URL` (v1 DomainRedirect; `src/proxy.ts`)
- [x] PWA manifest and icons

## Behaviour audit (2026-12-01): v1 code read side by side with v2

A line-by-line comparison of v1 (pages, hooks, edge functions, SQL defaults, workflows) with
v2 found these differences; all are fixed to behave like v1:

- [x] New accounts are opted in to the weekly impulse, monthly message and annual reading mails (v1 `profiles` DEFAULT true; lunar events stay off) — v2 had created every account with all mails off (`DEFAULT_EMAIL_OPT_INS`, `src/db/schemas/users.ts`)
- [x] Sign-up requires the 18+ confirmation (v1 Auth.tsx `ageVerified`); stored as `ageVerified` on the account; the API refuses sign-ups without it
- [x] Sign-up with an existing, unconfirmed address sends a fresh confirmation mail (v1 Supabase behaviour) instead of "user exists"
- [x] One-time credits: a "single" credit is used before a "premium" one (premium also unlocks the astro analysis — v1 TarotResult)
- [x] Subscription re-check: when the mirrored period has run out, `/api/me` syncs from Stripe at once (v1 re-read Stripe on every page load), so a missed renewal webhook never locks out a payer (`src/features/billing/refresh.ts`)
- [x] Shared limit of 80 mails per hour across contact, batch, partner and test mails (v1 `EMAILS_PER_HOUR`); over the limit a mail is logged "skipped/rate_limited", not counted as a failure
- [x] SMTP settings: the admin-saved settings first, the environment only as fallback (v1 order); the admin notice says so
- [x] Contact form answers 500 when the mail did not go out (v1), 429 at the mail limit
- [x] GA4 + GTM loading, `consent_update` event, consent expiry after a year (see "Site-wide")
- [x] GTM `sign_up` / `login` events from the auth form (v1 `trackSignUp` / `trackLogin`)
- [x] Gemini model per function like v1: `gemini-3-flash-preview` for the weekly horoscope, monthly message, annual reading, astro chart and the admin content generators, `gemini-2.5-flash` elsewhere (`GEMINI_MODEL` still overrides all)
- [x] Weekly impulse / monthly message mails link to the e-mail settings to turn them off (v1 `#settings` link)
- [x] Account deletion works for accounts without a password (Google/Apple, passwordless v1 accounts): confirmation in the dialog only
- [x] Daily Search Console URL inspection again as a CI job (`.github/workflows/search-console.yml` + `scripts/search-console.mjs`, as in v1); IndexNow + sitemap submit after each deploy as the Coolify post-deployment command (docs/OPERATIONS.md)
- [x] Cron schedules documented in UTC like v1's pg_cron (were documented as Europe/Zurich, which would have run every job 1–2 h early)
- [x] Migration: v1 `subscription_type: 'regular'` mapped to v2's trial/monthly/yearly (the first reconciler run would have reported every migrated subscription as "converted"); sign values in `zodiac.aries` form or as translated names are normalised

Kept on purpose (v2 is stricter or saves cost; same result for the user): personal summary
cached per day instead of a new AI call per click; server-side limits on question length (500),
saves (60/h) and AI generations (20/h, 60/day); contact form limited per IP on the server with a
honeypot; "new" badges stored per account (all devices); after a password reset the user is signed
in instead of being sent to the login page; partner set-password links that v1 mailed before
cutover don't carry over (the admin "resend link" action replaces them).

## Content audit (2026-12-03): every v1 text shown in v2

A second comparison, this time by text. Content files (`content/`, 666 files), the data files and all 4,219 translation keys × 6 languages are identical in v1 and v2. Of the 3,538 keys the v1 screens use, 144 were not shown anywhere in v2. They are now on the page, in the v2 design:

- [x] Home, "Alles ist verbunden" (v1 ConnectionsSection): three pillars, three examples that light up the marks they connect, five-elements cycle, "Ost trifft West", three feature lines (`src/features/home/more.tsx`, `ConnectionsDiagram.client.tsx`)
- [x] Home, "Mehr als nur Kartenlegen" (v1 ValueProposition): the full five-row comparison, simple tarot sites against 4mytarot
- [x] Home, "So sieht dein Ergebnis aus" (v1 ReadingPreviewSection): example profile, the Fool with reading and keywords, summary, the two premium parts, personal summary
- [x] Home, personal summary (v1 PersonalSummaryTeaser): three features, preview card with focus points and reflection question
- [x] Home, digital personal analysis (v1 DigitalAnalysisSection): tarot and astrology lists, quote, topics, disclaimer, tags
- [x] Home, decision mirror (v1 DecisionMirrorHighlight): three positions with their questions, three example questions; the button opens the reading tool with the layout preselected
- [x] Home, existing scenes completed: the "result" list and button of the reading process, all three trust reasons with their sentences, all six expectations, the three east-west features, the second intro paragraph
- [x] Header account menu: "Neuer Wochenimpuls" / "Neue Monatsbotschaft" lines when that content is unseen (v1 Header)
- [x] Theme menu with light, dark and system, and a confirmation of the change (v1 ThemeToggle); the admin keeps the plain toggle
- [x] 404 page in the language of the URL (v1 NotFound, `notFound.*`), with the title following it
- [x] "Warum 4mytarot": the description line under each of the four figures (`whyUs.stats.*.desc`)
- [x] v1 documents copied: `docs/seo/`, `docs/AFFILIATE_SYSTEM.md` (both referenced from v2 code comments), `docs/v1/` (issue log, responsive report)

The remaining 27 keys (second round, 2026-12-04):

- [x] Page titles of about, contact, imprint and privacy: already used (built as `${prefix}.meta.title`), confirmed in the served `<title>`
- [x] Beginner guide: v1's five extra FAQ pairs follow the long-form FAQ in the same rows and are in the FAQPage schema (v1 had them in the schema only)
- [x] 404: the numeral from `notFound.title`; a missing card article shows v1's sentence (`cardArticle.notFound`) with the way back to the guide (global 404 and `guide/cards/[slug]/not-found.tsx`)
- [x] Home: the closing line under the premium showcase (`featureShowcase.comparison`), the Fool's alt text in the result preview, the hero scene named for screen readers (`alt.heroBackground`)
- [x] Lexicon entry: "Zur Übersicht" link under the entry
- [x] FAQ page: "Q:" before every question
- [x] Breadcrumb landmark named in the page's language (`a11y.breadcrumb`)
- [x] My readings: "Lade Legungen…" announced while the list loads
- [x] Partner dashboard: the series name in the earnings chart; statements: "Download fehlgeschlagen." when a PDF cannot be fetched
- [x] Admin blog list: the article image has an alt text (`alt.blogImage`)
- `a11y.more` stays unused: v1's `BreadcrumbEllipsis` was never rendered on any v1 page.

v1 maintenance scripts, rewritten for MongoDB (`scripts/maintenance/`, see docs/OPERATIONS.md): `audit-longform`, `audit-articles`, `check-links`, `validate-sitemap`, `generate-sitemaps`, `apply-article-fixes`, `regenerate-content`, `restore-lexicon-rows`, plus the `revalidate-content` job they call. Not ported, because Next.js does their work: `build.mjs`, `serve.mjs`, `prerender.ts`, `prerender-db-pages.ts`, `lib/adminLogin.ts` (Supabase login). `seo-audit.ts` and `search-console.mjs` already had v2 versions (`seo:deep`, `scripts/search-console.mjs`).

Checked (first round): tsc 0 errors, eslint 0 errors in `src`, vitest 60 files / 587 tests, and the home page in real Chrome at 1366 px and 390 px (13 scenes, one h1, no console errors, no sideways scroll).

Checked (second round, 2026-12-04, production build `next build` + `e2e:server`): tsc and eslint clean, vitest 587/587, `e2e:smoke` 65/65, `e2e:browser` 204/204 page views, `account-menu.mts` (signed-in menu lines at 1366 and 390 px) all passed; `validate-sitemap` 2,425/2,425 URLs, `check-links` 0 broken links / 0 weakly linked pages / 0 German-reading pages, `audit-longform` 596/596 files, `audit-articles` 1,871 of 1,872 PASS. The one ❌ is `en/nine-of-swords-tarot-love`: a second generator answer starts in the middle of the stored text ("…hangHer{"title": …"). v1 serves the same text today; it needs `npm run regenerate-content` with a Gemini key or a rewrite in `content/article-fixes/en/`.

## New in v2 (from the competitor analysis, 2026-12-01)

Features v1 never had. Competitors cover these and they rank for them. All are in 6 languages, Noir & Or design, in the XML and HTML sitemaps with hreflang, and covered by unit tests and the e2e browser run.

- [x] Moon calendar: an index page plus one page per month for 2024–2035 (`/de/mondkalender/dezember-2026/`). Shows main phases with exact Swiss times, the Moon's sign day by day, and sign changes and void-of-course periods. Computed with `astronomy-engine` on the server and checked against published dates (`src/features/calendar/`).
- [x] Retrograde planets: an index page plus one page per year for 2024–2035 (`/de/ruecklaeufige-planeten/2027/`), covering Mercury to Pluto with station dates and the sign.
- [x] Ascendant calculator (`/de/aszendent-berechnen/`): takes birth date, time and place, handles time zones and daylight saving, and returns the ascendant with the Sun and Moon signs and a short interpretation. Free, no account (`src/features/ascendant/`).
- [x] Tarot spreads library (`/de/legesysteme/` plus 5 spread pages): one page per layout of the reading tool, with a position diagram and the meaning of each position. "Start this spread" opens the reading tool with that layout preselected (`?layout=`), and premium layouts are marked.
- [x] Tarot journal in the member area:
  - notes on saved readings
  - a daily-card streak
  - a monthly mirror (most frequent cards and suits; full detail for premium)
  - API: `/api/journal/*`
- [x] Daily horoscope newsletter by sign:
  - Sign-up form on the horoscope pages, with double opt-in. The confirmation link opens a page, and only clicking the button there confirms, so mail scanners can't confirm by fetching the link.
  - One-click unsubscribe (List-Unsubscribe headers).
  - Unconfirmed sign-ups are deleted after expiry.
  - The daily job shares the 80 mails/hour limit, so about 70 recipients per hour.
- [x] Admin visitor statistics (`/admin/visitors/`, src/features/visitors):
  - Period filter: daily / weekly / monthly / yearly / all time.
  - Cards: unique visitors (by IP), new visitors, visits (30-minute gap) and page views, each compared with the previous period.
  - History chart and table: 30 days, 12 weeks, 12 months or every year. The total row counts each visitor once.
  - Top pages and referring sites.
  - Counted by `VisitTracker` → `POST /api/visit/`. No cookie and no stored IP: only an HMAC key with `RATE_LIMIT_SALT` is kept.
  - Not counted: bots, headless browsers, 404s and admin pages.
  - Tests: unit tests plus MongoDB tests (`src/features/visitors/*.test.ts`), smoke and browser e2e.
- [x] Calendar years: the XML and HTML sitemaps list every year (all pages are linked from year lists and previous/next month). Build time prerenders only the current and the next year; other years render on their first request and are then cached.

Open: the privacy policy needs a paragraph on the newsletter and one on the cookieless visitor statistics (hashed IP, legitimate interest; content text for the owner). Monthly and yearly horoscopes and numerology pages are the next candidates from the same analysis.

## Verification run (2026-11-30, local production build `next start`)

- `next build`: clean (0 errors, 0 warnings), 143 routes; `tsc` 0 errors; eslint 0 errors; vitest 46 files / 454 tests pass.
- `scripts/seo-parity.ts --v2-only` over all 3,230 v1 URLs: 3,200 pass every check (200, self canonical, one h1, title ≤ 65, description, JSON-LD, ≥ 150 words). The 30 others: `/` (redirects to `/de/`, expected) and 29 legal/contact/partner-signup pages under 150 words — the v1 pages are equally short (compared: 0 differences).
- v1 (live) vs v2 over all 3,230 URLs: 18 differences, all `h1`, all explained:
  - home (6 locales): v2 renders the CMS hero title in the HTML; v1's snapshot had the translation fallback and swapped in the same CMS title after loading.
  - reading / first card (6 locales): v1's h1 was a tool step heading ("Wähle dein Thema", "Bevor wir beginnen:"); v2 has a descriptive keyword h1 and the step headings below it.
  - status, final URL, canonical, hreflang, robots, title, word count and internal links: identical on every URL.
- Lighthouse mobile (local, simulated throttling): home 85, lexicon entry 83, card article 86, reading 84, daily horoscope 84; accessibility 96–100, best practices 100, CLS 0. SEO 69 locally only because staging sends `noindex` (the one failing audit is "is-crawlable"). Live v1 home for comparison: performance 40, LCP 6.8 s, CLS 0.194.
- End to end without real keys (`scripts/e2e`, local SMTP capture, Gemini mock, signed Stripe test webhooks): API flow 60/60 checks; real Chrome over 89 pages (public in 6 languages, member area, all admin pages) × 360 px and 1366 px = 178/178 page views without console errors, exceptions, CSP violations, failed requests, horizontal scrolling or a missing/duplicate h1. Found and fixed on the way: partner signup rejected every application with an empty optional field (form sent `null`, API accepted only text); admin tables widened the page on small screens.
- Not exercised with real credentials: Stripe (checkout, webhook), Gemini generation, SMTP delivery, Search Console — only the "not configured" paths and the pure logic are tested.

### SEO round (2026-11-30, `SITE_ENV=production` build, `ALLOW_LOCAL_PRODUCTION_BUILD=1`)

- New deep audit `scripts/seo-audit.mts` (`npm run seo:deep -- --production`), starting from robots.txt and the sitemap index like Googlebot: 1,435 sitemap URLs (1,440 with two test blog posts) + 1,806 further internal link targets + an image-sitemap sample → **0 errors, 0 warnings**. Checked: status 200 without redirect, no noindex (meta or header), self canonical, `<html lang>`, title/description present and within length, exactly one h1, hreflang self + x-default + reciprocity + targets 200, JSON-LD parses and has the required fields per type, Open Graph/Twitter tags, images with alt, sitemap URLs not blocked by robots.txt, no broken or redirecting internal links, no indexable self-canonical page missing from the sitemap, no duplicate titles/descriptions.
- Found and fixed: the 144 western/Chinese sign profiles had Article JSON-LD without `datePublished`/`dateModified` (and no sitemap lastmod) → `SIGN_PROFILES_PUBLISHED`/`SIGN_PROFILES_MODIFIED` in `src/features/astro/shared.ts`.
- Lighthouse mobile on the production-mode build: **SEO 100, accessibility 100, best practices 100** on home, lexicon entry, card article, reading, daily horoscope and blog post; performance 84–87, CLS 0–0.006 (LCP 4.0–4.4 s is Lighthouse's simulated slow 4G against a local `next start`; the CDN deployment decides the field values).
- Tried and reverted: `experimental.inlineCss` (HTML 34 KB → 92 KB because the CSS is in the `<style>` and the RSC payload, no LCP gain). Kept: Inter not preloaded (metric-matched fallback, CLS unchanged), icons recompressed (icon-192 42 → 12 KB, apple-touch-icon 47 → 12 KB at Apple's 180 px).
- `next.config.ts` refuses a `SITE_ENV=production` build whose `SITE_URL` is not a public https origin (it is baked into every canonical, hreflang, sitemap and JSON-LD URL).
- Redesign round (Lumen, 2026-11-30, local production build, `SITE_ENV` not production → noindex, so Lighthouse SEO shows only `is-crawlable`): smoke 60/60, browser 178/178, `seo:deep` 1,451 sitemap URLs + 1,806 link targets → 0 errors / 0 warnings, vitest 466/466, tsc 0, eslint 0 errors. Lighthouse mobile: home perf 77 (LCP h1 5.5 s simulated, CLS 0), prices 88, daily card 88; accessibility and best practices 100. Fixes found on the way: the cookie notice was the LCP on every first visit and only rendered after hydration → now server-rendered and shown by CSS via `html[data-consent=none]` (set by an inline head script); Fraunces SOFT axis dropped (preloaded font 120 → 67 KB); Manrope preloaded; hero decoration sized inside its box on phones (font-swap CLS 0.12 → 0).
- Public blog: e2e browser 186/186 page views with two seeded test posts (`scripts/e2e/seed-blog.mjs`; draft translation hidden, editor `<h1>` → `<h2>`, `<script>` stripped, 404 in languages without posts); test posts removed afterwards.

## Data migration (Phase 5)

- [x] MongoDB schemas and indexes for all collections (`src/db`), tested against a real mongod
- [x] Migration scripts per domain, idempotent by `legacyId`
- [ ] Auth users with bcrypt hashes; email-verified state — `scripts/migrate/accounts.ts` written (`--dry-run`), not yet run against the v1 database
- [ ] Storage buckets → object storage (copied by `accounts.ts`, not yet run). Old file URLs live on supabase.co, so no 301 is possible; no exported content (page contents, lexicon, card articles) references them
- [ ] Two full rehearsals; counts, money sums and 50 random records per collection match — tooling done and proven locally (below). No database access is needed: the owner makes a `pg_dump` + storage copy on the v1 server and runs `npm run migrate:from-dump` (docs/OPERATIONS.md, "Account migration runbook")
- [x] Migration from a dump file (`scripts/migrate/from-dump.mts` + `v1-dump.mts`, schema snapshot `scripts/migrate/v1/schema.sql`): loads a real pg_dump (COPY or INSERT format, psql `\restrict` lines, GoTrue columns the snapshot lacks, foreign tables skipped, triggers off while loading) into PGlite and runs the same `accounts.ts` + `verify.ts`; storage from a copy of the self-hosted storage folder (`V1_STORAGE_DIR`, versioned and plain layouts). Covered by `scripts/migrate/v1-dump.test.ts` and the rehearsal (both paths pass, storage files 3/3)
- [x] Local rehearsal without production data (`npm run migrate:rehearse`, `scripts/migrate/rehearsal/`): all 64 v1 migrations applied unchanged to PGlite (Postgres in WASM, Supabase auth/storage/cron stubbed), invented data for every migrated table, the real `accounts.ts` run twice into a throwaway MongoDB, then `scripts/migrate/verify.ts` (usable against the real databases: `npm run migrate:verify`) — counts per table, money sums in cents, 50 random rows per table incl. every reference, every document parsed with its v2 Zod schema — and a login with a migrated bcrypt hash. Result 2026-12-01: **passed** (idempotent, 0 differences). Bugs it found and fixed in `accounts.ts`: Postgres `date` columns arrived as JS Dates (`String(date).slice(0, 10)` gave "Mon Dec 01" — broke birth dates, every daily/monthly period key and the compatibility birth dates); weekly content keyed by the v1 Monday instead of v2's ISO week (v2 would never have found migrated weekly horoscopes/energy/impulses and regenerated them); timestamps lost their milliseconds; data of soft-deleted v1 users migrated as orphans (now skipped, optional references → null); `legacyId` schema rejected the composite keys of personal content and coupon redemptions; unknown e-mail log types would fail the schema (now skipped with a warning); e-mail addresses differing only in case now stop the run with a list instead of failing half-way. Storage copying is not rehearsed (needs the Supabase storage API)
