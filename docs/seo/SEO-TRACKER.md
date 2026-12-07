# 4mytarot SEO tracker

Tracks the SEO recovery of 4mytarot.com: what is done, what is left, and the live numbers
from the audits. The blocks between `<!-- … -->` markers are rewritten by the scripts; edit
everything else by hand.

**Starting point (Search Console, 17 Oct 2026):** 463 of ~4.6K URLs indexed. 2,655
"Discovered – not indexed", 652 "Crawled – not indexed", 255 page with redirect, 229
soft 404, 127 duplicate canonical, 98 noindex, 67 404, 18 redirect errors. Client reports
~0 organic visitors.

## November 2026 pass (branch `seo/2026-11-optimization`, not deployed)

Full results, decisions and deployment order: [SEO-REPORT-2026-11.md](SEO-REPORT-2026-11.md). Done in code and validated locally:

- [x] Build safety: Chromium crash recovery; a missing route fails the build; guard raised to 3,200 pages; `seo-audit` runs before the nightly commit.
- [x] Dated "today" pages and horoscope hubs committed daily, so their date does not go stale.
- [x] Heading skips 744 → 0; images without dimensions 474 → 12; combinations page lazy-loads 759 images.
- [x] Titles: no false "calculate" or "personalised" claims; year in the horoscope hub title follows the build; landing pages differentiated in 5 languages.
- [x] German explainers on the 12 zodiac pages and 3 hubs; Rauhnächte page (German only); image sitemap; Organization details from the imprint.
- [x] Age gate no longer reports "cancelled" after a confirmation.
- [x] Security headers added to the nginx config files.

Next steps, in order:

- [ ] Client reads the 17 new German texts, `horoscopes-overview.md` first.
- [ ] Commit, merge `main`, rebuild instead of resolving `dist/` conflicts, audit, set `CONTENT_UPDATED`, push.
- [ ] Coolify: apply `deploy/coolify-nginx.conf` after `nginx -t` (not tested locally); make the HTTP redirect permanent.
- [ ] Search Console and Bing: submit `image-sitemap.xml`. PageSpeed Insights on 5 page types, because no performance gain is shown yet.
- [ ] Decide what to do with the 72 thin horoscope pages per language, using the index data in the pinned issue.

## How to refresh the numbers

```bash
npm run build                 # dist/ + all snapshots (needs .env)
npm run seo-audit             # site-wide tags, hreflang, links, sitemap ↔ dist
npm run check-links           # broken links, pages with < 3 inbound links
npm run audit-articles        # per-article audit → this file + docs/seo/articles/*.md
npm run validate-sitemap      # every live sitemap URL, one request each
# local build: `npm start` (port 4789) and the sitemap function run locally, then
# npm run validate-sitemap -- --base=http://localhost:4789 --sitemap-dir=<dir>
```

## Per-article audit (1,872 card articles)

Every article is checked against the list in `scripts/audit-articles.ts`. ❌ REGENERATE means
a critical check failed: the text is broken JSON, in the wrong language, too short, cut off,
or a near-copy of the same card in another life area. These are rewritten by
`npm run regenerate-content` (see "Waiting on you" below). ⚠️ WARN means a check worth
improving that does not stop indexing.

<!-- AUDIT:START -->
_Last audit: 2026-12-04 — 1872 articles._

| Language | Articles | ✅ PASS | ⚠️ WARN | ❌ REGENERATE | Details |
|---|---|---|---|---|---|
| de | 312 | 312 | 0 | 0 | [articles/de.md](articles/de.md) |
| en | 312 | 311 | 0 | 1 | [articles/en.md](articles/en.md) |
| es | 312 | 312 | 0 | 0 | [articles/es.md](articles/es.md) |
| it | 312 | 312 | 0 | 0 | [articles/it.md](articles/it.md) |
| fr | 312 | 312 | 0 | 0 | [articles/fr.md](articles/fr.md) |
| tr | 312 | 312 | 0 | 0 | [articles/tr.md](articles/tr.md) |
| **all** | **1872** | **1871** | **0** | **1** | |

Open issues by check (an article can have several):

| Check | Articles |
|---|---|
| `article-not-json` | 1 |
<!-- AUDIT:END -->

## Sitemap URL validation

Every `<loc>` requested once, as Googlebot: 200 without redirect, self-canonical, indexable,
one h1, correct `<html lang>`.

- **Local build** (new code, new sitemap function):
<!-- SITEMAP:local:START -->
_2026-12-04_ — 2425 URLs on http://localhost:4811: ✅ 2425 OK, ❌ 0 failing ([details](sitemap-validation-local.md))
<!-- SITEMAP:local:END -->
- **Live site** (what Google sees today, before deploy):
<!-- SITEMAP:live:START -->
_2026-10-18_ — 3222 URLs on https://4mytarot.com: ✅ 3222 OK, ❌ 0 failing ([details](sitemap-validation-live.md))
<!-- SITEMAP:live:END -->

## Done in code

- [x] Internal link graph: every page has ≥ 3 inbound links (min 8, median 14); card hub lists all 312 articles per language; HTML sitemap page.
- [x] Each article links to the same card's other 3 life areas, its lexicon entry, 4 cards of its suit, previous/next card.
- [x] Contextual in-text links: card names in the article text link to that card's article in the same life area (`src/utils/articleLinks.ts`); the article's own card links to its lexicon entry.
- [x] Card combinations, reflection questions, "does not mean" and life-situation modules in the pre-rendered HTML, with localized card names (805 non-German articles showed German names).
- [x] 77 of 80 articles stored as raw generator JSON unpacked into real articles (`supabase/functions/common/articleContent.ts`); 3 unrepairable ones noindexed.
- [x] Wrong-language (German text on en/it URLs) and broken articles: noindex, out of the sitemap, out of hreflang.
- [x] Titles/descriptions: localized templates when the database text is short, German or a placeholder (`src/utils/seoMeta.ts`).
- [x] FAQ answers and zodiac tab content present in the pre-rendered HTML (forceMount), UI unchanged.
- [x] Unique h1 on every indexable page; Article + BreadcrumbList JSON-LD in snapshots.
- [x] Sitemap: honest lastmod, only indexable canonical URLs (3,195), new hub pages included.
- [x] Soft-404 fixes (fetch errors no longer render "not found" + noindex), JSON-LD no longer wiped, hreflang on database pages.
- [x] nginx: raw-URI slash redirects, single-hop www → /de/.
- [x] robots.txt rewritten; admin/partner dashboards noindex.
- [x] Build guards: DB prerender fails loudly; < 3,000 snapshots blocks the build/push; DB paging ordered by id.
- [x] Article text repairs at render time: double-escaped line breaks (`\n` stored as text) and JSON tails pasted after the article.
- [x] Pre-rendered article HTML: real lists, bold/italic, h2/h3, in-text links (was plain text with `**` and `- `).
- [x] Generator (`generate-seo-article`): no longer saves raw/cut-off JSON or German placeholder titles; rejects articles under 650 words (TR 450); per-area structure (love: singles / couples / feelings; career: job search / current job / money; decision: yes/no tendency; spirituality: lesson / practice) and quality rules from the audit; `max_tokens` raised.
- [x] `regenerate-content` pages through all 1,872 rows (it silently stopped at 1,000) and also rewrites every ❌ article from `article-audit.json`.
- [x] Every sitemap URL validated by HTTP: live 3,168/3,168 OK, local build 3,195/3,195 OK.
- [x] All 61 ❌ articles rewritten by hand-checked writers (native language, 900–1,200 words, TR 650–900, per-area structure, reversed + yes/no sections, Rider-Waite symbolism, keyword phrasing from autocomplete) in `content/article-fixes/`; served by the build and the app immediately (`src/utils/articleFixes.ts`).
- [x] Keyword-first title tags for all 1,872 articles ("Der Turm Tarot Liebe: Bedeutung aufrecht & umgekehrt"), daily horoscopes ("Horoskop heute Widder"), zodiac hub ("Sternzeichen … mit Daten"), Chinese horoscope with the current year. See `KEYWORDS-AND-BACKLINKS.md`.
- [x] Card-name matching handles ’/' and alternative suit names (Bastos/Varas, Deniers/Pentacles…), so in-text links and checks find them.
- [x] **Guides rewritten (60 pages):** the 10 Ratgeber articles were 240–290 words in every language. Now `content/guides/<lang>/<slug>.md`, 1,100–1,500 words (TR 800–1,100), keyword-first title tag and description from autocomplete research, FAQ section, 6–10 in-text links. Rendered by `RatgeberArtikel.tsx` and the DB snapshot pass (`scripts/lib/longformDisk.ts`).
- [x] **Thin tool/astro pages extended (120 pages):** explainer box below the existing content (`PageExplainer`, existing card style) on Tageskarte, Erste Karte, Über uns, Legung, both comparisons, East-West analysis, Chinese horoscope and the 12 Chinese sign pages, all 6 languages. Text in `content/pages/<lang>/<page>.md`.
- [x] `npm run audit-longform`: length, links resolve to built pages, language, title/description length for all 180 files.
- [x] Page speed (Lighthouse mobile, live, 18 Oct: home LCP 9.2 s / CLS 0.19, article LCP 4.1 s / CLS 0.21): Google Fonts no longer render-blocking; logo 150 KB PNG → 30 KB WebP with dimensions; card image dimensions; loading states reserve the full screen so the footer does not jump.

## Waiting on you (cannot be done from the repo)

- [ ] Commit + push (dist/ included) so Coolify serves the new build.
- [ ] `supabase functions deploy sitemap prerender generate-lexicon-entry generate-seo-article`
- [ ] Coolify: replace the nginx config with `deploy/coolify-nginx.conf`, run `nginx -t`, reload.
- [ ] `ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run apply-article-fixes` — copies the reviewed rewrites in `content/article-fixes/` (61 failed + 7 improved articles) into the database. The site already shows them; this makes the sitemap list them too (until then `seo-audit` reports them as "built page not in sitemap").
- [ ] `ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run regenerate-content -- --dry-run`, then without `--dry-run`: rewrites the 227 German lexicon rows (articles: 0 left). Then `npm run build` and push again.
- [ ] Search Console: resubmit `https://4mytarot.com/sitemap.xml`; "Validate fix" on each error bucket; URL inspection → "Request indexing" for the home page, the card hub, the lexicon, the 7 suit hubs and the yes/no tarot.
- [ ] Re-run `npm run validate-sitemap` against the live site after deploy: target 100% OK.

## Next improvements (proposals, need a decision)

- Author/editor page + visible byline and "reviewed" date on articles (E-E-A-T; Google calls out fake authors, so it must be a real person or a transparent "Redaktion" note).
- Still thin (< 350 words without header/footer): the 72 daily/weekly/life-area horoscope pages per language (250–330 words + the rotating moon/card panel), ~36 English and 10 Turkish lexicon entries (fixed by `regenerate-content`), legal pages (fine to leave).
- Erste Karte's h1 is "Bevor wir beginnen:" (a step label, not a topic); a keyword h1 would need the client's OK because it is visible text.
- Performance next: home hero image as responsive WebP, the 181 KB CSS, GTM + gtag + Facebook pixel (~400 KB third-party JS).
- Off-site: Swiss directories (local.ch, search.ch), PR/guest posts; journalplus ad links are sponsored and pass no ranking value.
- Performance: WebP card thumbnails (current images 80–200 KB shown at 80 px).

## Research notes (Oct 2026)

- Google indexes fewer pages of a site it is "not convinced about overall"; the fix is site quality, not resubmitting URLs. Helpful-content signals are part of core ranking and are site-wide.
- Scaled content abuse (spam policy, updated 28 Aug 2026) targets many pages "without adding value"; 78 cards × 4 areas × 6 languages is that pattern unless each page is specific. Hence the near-copy check and regeneration.
- Links in the text with descriptive anchors are what Google's link guidance asks for; plain link blocks are allowed but weaker.
- FAQ rich results were retired in 2026; FAQ markup is harmless but shows nothing. Article, BreadcrumbList, Organization still count.
- Hreflang: only indexable, canonical URLs belong in a cluster; missing languages are fine.
