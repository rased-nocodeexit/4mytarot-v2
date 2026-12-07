# 4mytarot SEO report, November 2026

Status on 2026-11-04: **implemented, validated, merged into `main` and pushed.** Deployment steps 6 to 9 in section 8 are still open. No ranking change is measured yet, and none is guaranteed.

Competitor and keyword evidence: [COMPETITOR-RESEARCH-2026-11.md](COMPETITOR-RESEARCH-2026-11.md). Keyword-to-URL map: [KEYWORDS-AND-BACKLINKS.md](KEYWORDS-AND-BACKLINKS.md). Ongoing status: [SEO-TRACKER.md](SEO-TRACKER.md).

## Summary

The technical foundation was already sound: no duplicate titles, no canonical conflicts, 2 clicks or fewer to every page. Technical fixes alone will not produce traffic. The main limits now are authority (few or no external links), thin horoscope pages and performance.

This pass did three things:

1. Built and tested a large set of uncommitted SEO work that had never been built (year card page, 399 card deep-dives, sitemap and snapshot fixes).
2. Fixed what remained: heading order, image dimensions, titles and a false "personalised" claim, plus new German content (explainers for 16 pages and a Rauhnächte page).
3. Fixed a production risk found on the way: a browser crash during the nightly build could have committed a site with 117 pages missing.

## Decisions needed

| # | Decision | Why it needs you | Default if no answer |
|---|---|---|---|
| 1 | Publish `horoscopes-overview.md` as written? | It says plainly that the free sign texts are fixed per sign and not personal. This is accurate, but it is a business decision for the client | Hold until the client has read it |
| 2 | Publish the other 16 new German texts? | Written with AI help. Google asks for manual fact-checking, and I spot-checked only 4 of the 17 in depth | A person reads them before publishing |
| 3 | Fix the visible issues in "Client decisions" below? | The client asked for no UI changes | Leave as they are |
| 4 | Is GA4 loading twice? | `gtag.js` loads twice, plus GTM: about 480 KB, and possibly double-counted visits. Needs GTM container access to check | Leave analytics untouched |

## Measured results

### Whole-site audit (`dist/`, all pages)

| Check | Before | After |
|---|---|---|
| Pre-rendered pages | 3,222 | 3,229 (year card ×6, Rauhnächte) |
| Pages with skipped heading levels | 744 | **0** |
| Pages with images lacking dimensions | 474 | 12 |
| Unstyled snapshots (cause of late repaint) | 2,401 | **0** |
| Duplicate titles / descriptions | 0 / 0 | 0 / 0 |
| Broken internal links | 0 | 0 |
| Fewest inbound links to a page | 10 | 3 |
| Long-form files passing `audit-longform` | 574 of 579 | **596 of 596** |
| German lexicon, median words in main content | 627 | 1,756 |
| German zodiac pages, text shared between signs | 23% | 7% |
| Pages under 300 words | 549 | 538 (see "Known gaps") |
| Facebook pixel in homepage snapshot before consent | yes | **no** |

The drop in minimum inbound links is probably from the new styled snapshots, which use the real footer instead of the old plain one (not traced link by link). Every page still meets the project's threshold of 3.

### Lighthouse (mobile, automated)

| Page | Build | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| Home | Live | 0.28 | 0.85 | 0.79 | 1.00 |
| Home | New | 0.36 | 0.92 | 1.00 | 1.00 |
| Zodiac sign | Live | 0.57 | 0.87 | 0.79 | 1.00 |
| Zodiac sign | New | 0.49 | 0.93 | 1.00 | 1.00 |
| Lexicon card | Live | 0.62 | 0.86 | 1.00 | 1.00 |
| Lexicon card | New | 0.48 | 0.96 | 1.00 | 1.00 |
| Rauhnächte | New | 0.44 | 0.96 | 1.00 | 1.00 |

**Do not read the performance column as a before/after result.** "New" ran on a local HTTP/1.1 server with gzip, while live uses Brotli and a real network path, and these are single runs. A second run with real network throttling was mixed:

| Page | Metric | Live | New |
|---|---|---|---|
| Lexicon card | LCP | 10.7 s | 7.2 s |
| Lexicon card | TBT | 740 ms | 2,280 ms |
| Article | LCP | 3.0 s | 6.7 s |
| Article | CLS | 0.118 | 0.026 |
| Home | LCP | 4.9 s | 5.4 s |
| Home | CLS | 0.194 | 0.194 |

No performance gain can be claimed yet. The article LCP rise is plausibly the card image now present in the snapshot, but this is not proven. Measure with PageSpeed Insights after deployment. Performance is the weakest area of this pass.

### Validation

| Check | Result |
|---|---|
| TypeScript | Clean |
| Unit tests | 244 of 244 pass (6 new) |
| ESLint | 1,621 errors, 44 warnings: identical to the baseline, none added |
| `seo-audit` against the locally generated sitemap | All pass, 3,229 URLs, on the final build |
| `check-links` | 0 broken, exit 0 |
| Visual comparison with live (8 pages, mobile and desktop) | 0 differences in measured element geometry. Page height changes only on zodiac pages (intended) and slightly on the combinations page |
| Age gate | Confirm draws the card, cancel draws nothing; Legung and Tageskarte still work |
| Browser crash during build (Chromium killed on purpose) | Recovered, 829 of 829 routes |
| `rebuild.yml` commit logic | Correct in 5 simulated scenarios in a throwaway repo; not run on GitHub Actions |
| `deploy/*.conf` with `nginx -t` | **Not run.** The download of nginx was blocked by the permission system |

### Regression check against the live site

Run in a real browser with every Supabase write and every analytics request blocked, so nothing reached production data.

| Check | Result |
|---|---|
| 766 routes opened (441 from `App.tsx`, 325 sampled across page types) | No crash, 5xx, 404 or stuck spinner. Console errors only on `tarot-debug` and `tarot-matrix` before admin login, and `tarot-matrix` logs them on live too |
| 91 pages compared with live | 76 match. Of the other 15: 8 show a heading where live showed none when measured, 3 are the new pages, 4 were link counts taken too early and match when re-measured |
| 21 user flows, run on live and locally | 19 identical, including login form, protected-route redirects, pricing button, daily card, start of a reading, lexicon search and client-side navigation |
| Marketing tags and consent, the 2 intended differences | Live loads the Meta pixel before consent. The new build loads it only after "Alle akzeptieren", and not after "Nur Notwendige". **Meta's reported numbers may drop, because visitors who decline no longer count** |

**Not tested:** anything needing a login or a real transaction: a logged-in account, a completed AI reading, a Stripe payment, the partner dashboard and admin pages behind login. No file for auth, payments, webhooks or migrations changed, but shared code they run on did (the app entry point and the cookie provider), so check them once by hand after deploying.

Same on live, so not caused by this work: the reading page has no H1, and `<html lang>` stays `de` after switching language in the browser.

## 1. Stack and how the site works

Vite 5, React 18, TypeScript, Tailwind and shadcn, React Router 6, self-hosted Supabase, Stripe. `dist/` is committed and served by nginx under Coolify; the deploy does not build. Chromium snapshots about 830 routes and a script templates 2,400 database pages. Six languages. GitHub Actions rebuilds nightly and handles Search Console and IndexNow.

## 2. Issues found

| Severity | Issue | Status |
|---|---|---|
| **Critical** | A browser crash made the build exit 0 with 117 pages missing, and the nightly job would have committed it | Fixed in code; takes effect once merged |
| **High** | About 3,300 changed files, including 399 card deep-dives and the year card, had never been built or validated | Built and validated |
| **High** | Dated "today" pages could stay stale for up to 6 days once the snapshot noise fix lands, and the live pages already showed yesterday's date | Fixed in `rebuild.yml` |
| **High** | Facebook pixel in snapshots ran before cookie consent | Fixed by the existing uncommitted work |
| **High** | 72 horoscope pages per language are thin, with 32-51% shared text | **Open**, needs a decision |
| **Medium** | Live has no security headers | Added to config, not deployed |
| **Medium** | 744 pages skipped heading levels | Fixed |
| **Medium** | The free horoscope hub called fixed texts "personalised" (6 languages) | Fixed |
| **Medium** | "Calculate moon sign" titles on a page with no calculator (6 languages) | Fixed |
| **Medium** | Landing page titles in 5 languages competed for the same query | Fixed |
| **Medium** | German zodiac pages and hubs were thin | Fixed for German |
| **Medium** | Age gate reported "cancelled" after a confirmation, so a draw gated on click was lost | Fixed |
| **Medium** | `/de/ratgeber/kombinationen/` loaded 759 images eagerly | Lazy-loaded |
| **Low** | `http://` takes a 302 and two hops to reach `/de/` | Coolify setting, see section 8 |
| **Low** | Unknown URLs return 200 to non-crawler visitors. Googlebot gets a real 404 | Left as is |

## 3. What changed

Compare with `refs/seo-baseline/2026-11-04`, a local ref holding the working tree before this pass: 92 files plus this report and the tracker and keyword updates.

| Change | Files | Why | Validated by |
|---|---|---|---|
| Browser crash recovery; missing routes fail the build | `scripts/prerender.ts` | A partial site must never ship | Killed Chromium mid-build |
| Page guard raised from 3,000 to 3,200 | `scripts/build.mjs`, `.githooks/pre-push` | 3,111 pages passed the old guard | Build output |
| SEO audit before the nightly commit | `.github/workflows/rebuild.yml` | Broken output stops the commit | Audit command run locally |
| Dated pages committed daily, others on Monday | `.github/workflows/rebuild.yml` | Title and heading carry today's date | 5 simulated scenarios |
| Heading levels corrected, same classes | 12 pages, `Footer.tsx`, `EastWestCompatibilityQuiz.tsx`, `card.tsx` (new `as` prop) | Accessibility, document outline | 0 skips, 0 geometry differences |
| Image width and height; lazy loading on combinations page | 10 components | Reserves space, reduces layout shift | CLS improved on 3 of 4 pages |
| Organization schema: legal name, address, email | `StructuredData.tsx` | Entity clarity; same facts as the imprint | Present in snapshot |
| Image sitemap (468 pages) | `scripts/prerender-db-pages.ts`, `public/robots.txt` | Lets search engines find card images | Generated, valid structure |
| Title and description changes | 6 translation files, 2 pages | Accuracy, less overlap | Audit: 0 duplicates |
| Rauhnächte page (German only) | `src/pages/Rauhnaechte.tsx`, `src/utils/rauhnaechte.ts`, test, content | Seasonal; deadline end of November | Browser test of the whole flow |
| 16 German explainers | `content/pages/de/zodiac-*.md`, 3 hub files | Thin pages | `audit-longform`; 4 read in depth |
| Security headers | `deploy/coolify-nginx.conf`, `deploy/nginx.conf` | Trust, clickjacking, MIME sniffing | **Not tested with nginx** |
| Year card links in `tageskarte` and `legung`, partner terms link in `ueber-uns` | 18 content files | Had only 2 inbound links | `check-links` |
| Age gate fix | `src/components/AgeGate.tsx` | Confirmed draws were lost | Browser test of 3 flows |
| 5 over-long card titles and descriptions | `content/cards/fr`, `content/cards/tr` | Failed `audit-longform` | Audit passes |
| Tab names for screen readers | `ZodiacSignPage.tsx` | Icon-only on mobile | Accessibility 0.88 to 0.93 |

The only changes a visitor can see are: the explainer boxes on German zodiac and hub pages, the new Rauhnächte page (linked from the site map and two explainers), one added sentence at the end of some explainers, and the reworded horoscope subtitle.

## 4. Competitors and keywords

Evidence and limits are in the research file. **No real Google results were available, and search volume, difficulty, CPC, backlinks and rankings are all unavailable**, so priorities are judgement rather than measured demand. Competitors seen: soultarot.de (also Swiss-operated), astrolantis.de, astrowoche.de, tarot-secret.com, wahrheitskugel.de, tarot-treff.de, kartenlegen-sofort.de, tarot.de, astrolymp.de, desired.de.

Main points:

- **Real gaps:** Rauhnächte (built), Jahreshoroskop 2027, Tarot-Geburtskarte, Legesysteme with Keltisches Kreuz, Mondkalender 2027.
- **Differentiator:** named authors and stated methods are rare in this niche, so honest method statements stand out cheaply.
- **Traps:** "jahreskarte 2027" alone means theme parks and transit passes, and "keltisches kreuz" alone means jewellery.
- **Google's guidance (2026):** separate pages for query variations, commodity content and unreviewed AI text are the risks. So new content here is German only, with no new page matrices.

## 5. Structured data, international, GEO and AEO

- **Schema:** Organization, WebSite, Article, BreadcrumbList and CollectionPage are in place and valid. FAQ rich results ended in May 2026, so the FAQ markup is harmless but shows nothing. No reviews or ratings were added.
- **International:** hreflang is complete and reciprocal with 0 errors. Rauhnächte has no hreflang, correctly, because it exists only in German.
- **GEO and AEO:** there are no special requirements for AI Overviews. The real work is crawlable text, clear answers and stated methods. `llms.txt` is included but Google Search does not use it, so expect no ranking benefit. AI crawlers are not blocked.

## 6. Security

- No secrets found in tracked files or in `dist/`. No mixed content on the homepage.
- **`npm audit`: 27 production vulnerabilities (1 critical, 22 high)**, including jspdf, react-router and dompurify. Not changed here, because upgrades can break checkout and PDF features. Handle them as a separate, tested task, starting with the critical one.
- No Content-Security-Policy added: GTM, Stripe and admin-defined ad tags need a report-only trial first.

## 7. Client decisions (visible changes, not made)

| Issue | Evidence | Suggested fix |
|---|---|---|
| 681 of 759 images on the combinations page are visibly stretched, also live | 48×112 px for a 3:4 image | `self-start` on the images |
| Moon sign tooltip says "based on birth month", but the code uses the birth date | `moonCalculator.ts` | Reword (2 strings per language, near legal text) |
| Weak visible H1s: "Bevor wir beginnen:", "Wähle dein Thema", "Wähle deinen Weg", "Widder" | Page text | Topic H1s, e.g. "Sternzeichen Widder" |
| `/de/tarot-legen-online-kostenlos/` copy repeats its keyword heavily | Page text | Rewrite naturally |
| Gold text and links fail contrast and link-distinction checks | Lighthouse | Underline links; adjust the gold shade |
| Some card art has garbled lettering ("THE LAGIAR" on Der Magier) | Screenshot | Replace the artwork |
| Home CLS 0.19 (limit 0.1) | Mostly the hero container, partly the web font swap | Investigate; may need a font fallback change |

## 8. Deployment steps (needs your approval)

1. Read the new texts and get the client's answer on decision 1.
2. If `origin/main` has moved, merge it. The nightly job commits `dist/` there, so expect `dist/` conflicts: **do not resolve them by hand, rebuild instead.**
3. Run `npm run build`, `npx tsx scripts/seo-audit.ts --offline` and `npm run check-links`.
4. Set `CONTENT_UPDATED` in `supabase/functions/sitemap/index.ts` to the deploy date.
5. Push. Coolify serves `dist/` and `deploy-supabase.yml` deploys the functions. These must go out together: the sitemap lists the new pages.
6. In Coolify, apply `deploy/coolify-nginx.conf` and **run `nginx -t` before reloading**. An earlier bad nginx regex caused a 503.
7. Set Coolify's HTTP-to-HTTPS redirect to permanent.
8. Run `npm run validate-sitemap`, PageSpeed Insights on the 5 page types, and check the headers with `curl -I`.
9. In Search Console, submit `image-sitemap.xml`, then watch the Pages report. Do this in Bing Webmaster Tools too.

Rollback: revert the merge commit and re-apply `deploy/backup-nginx.conf`, or the previous config.

**Side effect to accept:** committing 78 dated pages daily grows the repository. Weekly and life-area pages still wait for Monday.

## 9. Roadmap

Priorities are judgement, not measured demand. Add Keyword Planner or a paid tool before committing to larger items.

### Next 30 days

- Deploy, and measure real performance after deployment.
- Rauhnächte live by the end of November, with a link from the homepage if the client agrees.
- Export the roughly 1,400 URLs Search Console knows that are outside the sitemaps.
- Review the 72 thin horoscope pages per language with real index data from the pinned GitHub issue. Options: improve them, merge them, or noindex the life-area pages. Do not decide without that data.
- Backlinks: Google Business Profile, KGV Solothurn, Gemeinde Selzach directory, local.ch, search.ch.
- Find a real editor for an author and method page. Do not invent credentials.

### 31 to 60 days

- Tarot-Geburtskarte calculator (shares the year card logic).
- Legesysteme hub with Keltisches Kreuz and 3-Karten pages.
- Jahreshoroskop 2027 hub and 12 signs, German only, only with transits checked against a real ephemeris.
- Performance: WebP cards, a measured 26% smaller at 512 px width (9.8 MB to 7.3 MB across 78 cards). Resolve the analytics duplication.
- `npm audit`: fix critical and high items with testing.

### 61 to 90 days

- Mondkalender 2027 Schweiz, printable, as a linkable asset.
- Use Search Console data to decide which German pages merit translation, and which pages to refresh or merge.
- Digital PR using the calculators and the calendar. No paid link schemes.

### Backlink rules

List only; no outreach was done, and no third party was contacted. Evaluate topical relevance and editorial quality first. Never buy links or use PBNs, link farms, expired domains (esoterikportal.de now redirects to a sale page) or automated comments.

## 10. Scorecard

No numeric score is given unless a tool produced it.

| Area | Rating | Basis | Type |
|---|---|---|---|
| Technical SEO | Strong | All audits pass | Automated |
| On-page | Strong, H1s limited by UI rule | Audit plus review | Mixed |
| Content | Mixed | German improved; horoscopes thin; 17 new files need human review | Manual |
| Semantic and topical | Adequate | Hubs and tarot links stronger | Manual |
| Keyword coverage | Unverified | No demand data available | Unverified estimate |
| Internal linking | Strong | Depth ≤ 2, minimum 3 inbound | Automated |
| Structured data | Strong | Valid JSON-LD, 0 errors; Google's Rich Results Test not run | Automated |
| International | Strong | Hreflang 0 errors; translation quality not reviewed | Automated |
| Mobile | Adequate | Layout unchanged; cookie banner covers much of a phone screen | Manual |
| Performance | **Weak** | Lighthouse 0.28-0.62 live; no gain shown yet | Automated |
| Accessibility | Good | 0.92-0.96; contrast items need client approval | Automated |
| Security | Mixed | No secrets; headers not deployed; 27 dependency issues | Mixed |
| GEO and AEO | Adequate | Crawlable, clear answers; no citation data | Manual |
| Indexing readiness | Strong | Sitemap validated locally; live index data not read here | Mixed |
| Off-page | **Weak** | No link data; outreach not started | Outside the code |

## 11. Known gaps and limits

- **Not verified:** nginx config, real Google rankings or demand, live index status (`gh` is not installed here, so the pinned issue was not read), and anything after deployment.
- **Thin pages remain:** 538 pages under 300 words: horoscopes, non-German zodiac pages and legal pages.
- **Non-German zodiac and hub pages were deliberately not expanded**, following Google's scaled-content guidance. Decide using Search Console data.
- **New text used AI.** Decan cards and some history in the zodiac files came from the writer's memory, without a web check. The Rauhnächte facts come from German Wikipedia.

## 12. Required credentials and access

- GTM container access, for the analytics question.
- Coolify access, for nginx and the redirect.
- GitHub CLI or the web UI, for the pinned index-status issue.
- Search Console and Bing Webmaster Tools, for sitemaps and export.
- A keyword tool or Keyword Planner, for real demand data.
