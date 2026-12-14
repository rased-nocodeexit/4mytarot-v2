# Technical and on-page SEO audit, live site (14 Dec 2026)

Scope: https://4mytarot.com, all six languages, one week after the v2 launch (7 Dec 2026). The audit was read-only: no code or production changes. All numbers below come from my own requests on 14 Dec 2026 (concurrency 4, about 10,500 requests in total).

Sources and method:

| Check | How | Size |
|---|---|---|
| v1 → v2 migration | Every URL in `fixtures/v1-urls.txt` (the 3,230 pages v1 prerendered), redirects followed by hand | 3,230 URLs |
| URL variants | 146 v1 URLs × 8 variants (no slash, uppercase, http, www, http+www, query string, `index.html`, `//`), plus 48 legacy/guessed URLs | 1,216 requests |
| Crawl | BFS from the six home pages, internal `<a href>` only, robots.txt respected, no redirects followed silently | 4,484 HTML pages, all 200 |
| On-page | Title, description, robots, canonical, hreflang, H1–H6, `<main>` word count, images, Open Graph, JSON-LD (parsed), headers, TTFB, HTML size, 5-word-shingle similarity | every crawled page |
| Rendering | Headless Chrome vs raw HTML on 17 templates | links, H1, robots |
| Cold vs warm | 24 templates: unique query string (nginx MISS) vs repeat (HIT), ETag → 304 | 96 requests |

Page types come from the repo's own registry (`resolvePath` in `src/routes/registry.ts`). Scripts and raw output: `C:\Users\khrasedul\AppData\Local\Temp\claude\s\836470350045\scratchpad\tech-audit\` (`crawl.mjs`, `migrate.mjs`, `analyze.mjs`, `render.mjs`, `ttfb.mjs`, `pages.jsonl`, `analysis.txt`).

Limits: I had no Search Console or analytics data. "Expected traffic impact" is my judgement from the crawl and from the October baseline in `docs/seo/SEO-TRACKER.md`: 463 URLs indexed, 2,655 "Discovered – not indexed" and 652 "Crawled – not indexed". Every finding that would remove or merge a URL must first be checked against the Search Console Performance report. No URL that earns impressions should be removed.

---

## 0. Summary

**The migration is clean, and so is the plumbing.** All 3,230 v1 URLs answer 200 at the same address with no redirect. Host, protocol, slash and case variants each take one 301 hop. The crawl found no broken internal links, no internal redirects, no nofollow, no orphan sitemap URLs and no client-side-only links. No technical fault stops Google from crawling or indexing the site.

What limits impressions is **what the site asks Google to index, and how it spends its internal links**:

1. Nearly half the sitemap is templated or thin. 1,008 of 2,537 sitemap URLs (40 %) are generated astro or calendar pages, 457 have fewer than 300 words in `<main>`, and 83 % of the sitemap is non-German. The same pattern drove the October "Discovered/Crawled – not indexed" backlog.
2. 1,917 of the 4,484 crawlable pages (43 %) are `noindex`, and indexable pages link to them 13,557 times. The HTML site map and the "Kartendeutung" hubs are the main sources.
3. Five URLs per language compete for the same head term ("tarot online gratis / free tarot reading"). In all six languages the home page H1 is a slogan with no search term.
4. The pages that match the strongest German demand get almost no contextual links. The ascendant calculator, the two "Tarot legen online (kostenlos)" pages and the calendar year pages each have **one** in-content inlink, from the HTML site map. The gallery and guide hubs have 339.

German keyword recommendations (section 3 of `KEYWORD-RESEARCH-2026-12.md`): **14 of 34 done, 14 partly, 3 not done, 3 "keep / decide later"**. All 9 planned page builds are live. Most open items are H1s and added sections (table in section 6).

---

## 1. Findings ranked by expected traffic impact

### CRITICAL

#### C1. The indexable set is dominated by templated, thin and unreviewed pages

Evidence (sitemap, 2,537 URLs, all indexable):

| Group | URLs | Evidence |
|---|---|---|
| Templated astro and calendar pages (daily 12, weekly 12, life-area 48, monthly 12, moon months 60, moon years 12, retrograde years 12, per language) | **1,008 (40 %)** | Same template per sign or month. Life-area horoscopes have a median of **204 words** in `<main>` (de), 185–234 in the other languages |
| Pages with < 300 words in `<main>` | **457** | 288 life-area horoscopes; 70 weekly horoscopes; 48 non-German sign pages (fr/es/it/tr); 5 non-German sign hubs; legal and contact pages |
| Retrograde-planet year pages 2024–2035 | 72 | Pairs of years within one language: median 5-shingle Jaccard **0.74**, max 0.88 (e.g. `/de/ruecklaeufige-planeten/2026/` vs `/2032/` = 0.86). 396 near-duplicate pairs |
| Moon-calendar year pages 2024–2035 | 72 | Median similarity 0.53 between years (235 pairs ≥ 0.5). 2030–2035 have no current demand |
| Moon-calendar month pages 2025–2029 | 360 | 533 pairs ≥ 0.5 similarity. The keyword research suggested this window, so it is a deliberate choice |
| Non-German sign pages | 60 | 204–312 words (tr 204, it 241, es 243, fr 251, en 312) against 967 for German. The sign hubs `/en/zodiac-signs/` etc. have 126–166 words |
| Turkish lexicon | 78 | Median **616 words**, 67 of 78 under 1,000. Every other language has 1,820–2,365 |
| Non-German share | 2,100 (83 %) | The November gap analysis said most non-German pages should stay out of the index until reviewed. Only the love articles were reviewed |

Why it matters: Google judges the site as a whole. The October baseline (463 indexed against 3,300 not indexed) is the pattern Google describes for sites it is "not convinced about". v2 grew the sitemap from 1,960 URLs (12 Dec, `.data/sitemap-audit/before`) to 2,537, and most of the growth is this kind of page.

Cause in code: `src/features/sitemap/policy.ts` puts every public static route in the sitemap. `ASTRO_KEYS` covers all the year, month and life-area routes; `CALENDAR_SITEMAP_WINDOW` keeps moon months 2025–2029 and **all** year pages 2024–2035 (`isCalendarMonthIndexable` applies to months only). The registry enumerates every life-area × sign route in all six languages.

Fix (check the Search Console impressions of each group first):
- Set life-area horoscopes (`lifeAreaHoroscope`, 288 URLs) to `noindex, follow` and remove them from the sitemap (add them to `NOINDEX_ROUTE_KEYS`). Keep the URLs for users. Alternatively, merge each into a section of the weekly sign page and 301.
- Limit the year pages to current year −1 … +2 (2025–2028), as for months: retrograde years and moon years 2029–2035 become `noindex, follow`. That removes about 84 near-duplicate URLs.
- Turkish lexicon, and fr/es/it/tr sign pages and sign hubs: either expand them to the German depth or take them out of the index until they are expanded. Same mechanism as `cardArticleIndexShared.ts`: noindex, remove from the sitemap and from the hreflang clusters.
- Measure in Search Console: indexed share of the German core before and after.

#### C2. 43 % of crawlable pages are `noindex`, and indexable pages link to them 13,557 times

Evidence: the crawl reached 1,917 `noindex` pages: 1,401 card × life-area articles (career / decision / spirituality in six languages), 504 moon-calendar months outside the window, 6 login and 6 astro-profile pages. Indexable pages link to them from:

| Source | Links into noindex pages |
|---|---|
| Card articles (the "other life areas" block) | 2,367 |
| Lexicon entries | 2,337 |
| **HTML site map** (`/de/seitenuebersicht/` etc.) | 1,917, about **319 per language** |
| Tarot group hubs (`/de/tarotkarten/<suit>/`) | 1,773 |
| **"Kartendeutung" hubs** (`/de/ratgeber/karten/` etc.) | 1,413, about **235 of their 312 links** |
| Moon-calendar month and year pages | 1,380 |
| Header on every page (astro profile `noindex, nofollow`; login `noindex`) | 12 per page |

Why it matters: a crawler spends a large share of every visit on pages it is told not to index, while 2,655 indexable URLs were "Discovered – not indexed" in October. The two hubs that should pass authority to indexable pages mostly point at excluded ones.

Cause in code: `src/shell/navigation.ts` (astro profile in the mega menu); the site-map page under `src/app/[lang]/(site)/site-map/`; the guide-cards hub `src/app/[lang]/(site)/guide/cards/`; the "in anderen Lebensbereichen" module on lexicon entries and card articles.

Fix:
- In the HTML site map, list only indexable URLs (the same filter as the XML sitemap). This also shrinks the page from 1.35 MB.
- Rebuild `/<lang>/ratgeber/karten/` as a love-article hub (the only indexable area). Show the other three areas as a smaller secondary block, or not at all.
- On lexicon and love-article pages, keep at most one link to the other life areas (one "Weitere Lebensbereiche" link instead of three), or link the career / decision / spirituality views only once they become indexable.
- Leave robots.txt alone. The pages must stay crawlable for the `noindex` to be seen.

### HIGH

#### H1. Five URLs per language compete for "free tarot online", and the home H1 has no search term

Evidence (title | H1 | words in `<main>`):

| Language | Home | `tarotOnline` | `tarotFree` | `reading` | `firstCard` |
|---|---|---|---|---|---|
| de | "Tarot online gratis: Karten legen kostenlos" \| H1 **"Klarheit für deinen Weg – Ziehe deine Karte."** \| 1,538 | "Tarot legen online: so funktioniert deine Legung" \| 666 | "Kartenlegen online gratis: kostenlos mit Deutung" \| H1 "Tarot Karten legen kostenlos – ohne Anmeldung" \| **376** | "Tarot 3 Karten legen: kostenlos online" \| 925 | "Tarot Karte ziehen: kostenlos, anonym & sofort" \| 776 |
| en | "Free Tarot Reading Online – Draw Your Cards" \| H1 **"Clarity for your path – Draw your card."** | "Online Tarot: Draw Cards & Read Them Instantly" \| H1 "Draw Tarot Cards Online – Free & Instant" | "Free Tarot Without Sign-Up" \| 382 | "Draw Tarot Cards – Free Online Tarot Reading" | "Draw Your First Tarot Card – Free & Anonymous" |
| fr | "Tirage tarot gratuit en ligne" \| H1 slogan | "Tarot en ligne gratuit : tire et lis tes cartes" | "Tarot gratuit sans inscription" \| 393 | "Tirage tarot gratuit : interprétation immédiate" | "Tire ta première carte de tarot gratuite" |

es, it and tr follow the same pattern (`cluster.mjs` output). The texts do not duplicate each other (shingle similarity ≤ 0.07), but the titles and H1s chase the same query. German is the best separated (spreads vs how-to vs free). In en/fr/es/it, `tarotOnline`, `reading` and the home page all lead with "free/online tarot reading".

The `tarotFree` and `tarotOnline` pages are also the weakest: 295–751 words, **one** in-content inlink each (from the HTML site map), keyword-heavy copy. One example, `src/core/i18n/translations/de.ts:7310`: "Tarotkarten lesen gratis online – 100% kostenlos … Tarotkarten deutung kostenlos für jeden".

Cause in code: home H1 = `cms.heroTitle ?? t('hero.title')` plus `hero.titleHighlight` in `src/features/home/Hero.tsx:58-59`. The live "Klarheit für deinen Weg –" comes from the CMS hero title (admin page content), not from the repo. The other titles come from `tarotOnline.*` / `tarotFree.*` / `reading.*` keys in `src/core/i18n/translations/<lang>.ts`.

Fix:
- Home H1 in all six languages: put the head term first and the slogan second, e.g. `<h1>Tarot Karten legen – kostenlos online</h1>` with "Klarheit für deinen Weg" as an overline or `<p>`. Change the CMS hero title or render a separate H1 key. The CMS field alone cannot fix it, because `titleHighlight` is appended.
- Give each URL one intent in every language, as was done in German: home = "free tarot reading"; `reading` = "3-card spread"; `tarotOnline` = "how online tarot works"; `firstCard` = "draw one card". `tarotFree` is the weakest. If Search Console shows no impressions for it, 301 it to the home page (or to `reading`) and delete the stuffed copy. These are v1 URLs, so check impressions first.

#### H2. The strongest German demand pages get no contextual internal links

Evidence: unique source pages that link from `<main>` (the header and footer menus link every page from all 758 German pages):

| Page (every language) | In-content inlinks | Demand in the keyword research |
|---|---|---|
| Ascendant calculator `/de/aszendent-berechnen/` | **1** (HTML site map only) | Cluster strength A; "yükselen burç hesaplama" is the strongest calculator query found in any language |
| `/de/tarot-legen-online-kostenlos/`, `/de/tarot-legen-online/` | 1 | A |
| Moon-calendar year pages | 1 | A ("mondkalender 2027") |
| Life path number calculator | 2 | A |
| FAQ, about | 1–2 | – |
| for comparison: gallery 339, guide hub 340, moon signs 184, moon calendar 160, reading 606 | | |

Evidence: the 12 sign pages, the moon-sign page and the moon calendar do not link to the ascendant calculator in their text. The crawl also shows `/de/mondzeichen/` has a "Mondzeichen berechnen" section and no calculator, while the calculator that returns the moon sign is on the ascendant page.

Fix: add contextual links with descriptive anchors:
- each sign page (`zodiac-signs/[sign]`) → `Aszendent berechnen` and `Jahreshoroskop 2027 <Zeichen>`;
- `/de/mondzeichen/` → ascendant calculator (or embed it, recommendation #31);
- moon calendar and month pages → `Mondkalender 2027`;
- birth card and year card → life path number;
- the 22 Major Arcana lexicon pages → birth card (planned in recommendation 5.1).

Then cut the gallery's sitewide in-content link (it is already in the header).

#### H3. Templated year and calendar pages are slow and uncacheable

Evidence:
- 336 sitemap URLs (moon months and years and retrograde years outside 2026–2027) send `Cache-Control: private, no-cache, no-store`.
- nginx therefore never caches them (`proxy_no_cache $tarot_not_shared`, `deploy/nginx/00-4mytarot-limits.conf`), and every crawler hit renders on Node.
- TTFB of these pages in the crawl: median 623 ms, p90 1.35 s, max **3.4 s** (`/es/calendario-lunar/agosto-2027/`).
- Every other template: median ~205 ms, which equals my network round trip, so server time is close to zero.

Cause: years outside `generateStaticParams` are rendered on demand, and the response is marked private. The reason is probably the Zurich-year-dependent robots tag (`src/app/[lang]/(site)/moon-calendar/[month]/page.tsx:61`, `isCalendarMonthIndexable`).

Fix: prerender the whole 2024–2035 range, or send `s-maxage` with a short lifetime on these routes so nginx can cache them. Shrinking the indexable set (C1) also halves the number of these URLs that matter.

#### H4. Lexicon hub and gallery are near-duplicates in every language

Evidence: 5-shingle similarity lexicon ↔ gallery = 0.65–0.73 (tr 0.73, de 0.70, en 0.70, it 0.69, es 0.66, fr 0.65). In Turkish both have the **same title** "Tarot Kartları Anlamları: 78 Kartın Tamamı | 4mytarot" (`/tr/sozluk/`, `/tr/galeri/`). Both are 78-card grids with short descriptions. The German titles were separated (recommendation #17), but the bodies were not.

Fix: make the gallery an image-first page (card art, deck and artist information, no meaning snippets) and keep the meanings on the lexicon. At minimum, give the Turkish gallery its own title ("Tarot Kartları Galerisi: 78 Kartın Resimleri"). The source is the `gallery.meta.*` keys in `src/core/i18n/translations/tr.ts`.

### MEDIUM

#### M1. German keyword recommendations partly implemented

See section 6. The open items with the most traffic potential:
- home H1 (#1);
- the Tageskarte H1 and two H2s (#7);
- the Ja/Nein H2s "für Liebesfragen" and "Wie zuverlässig" (#6);
- numbered headings on the year card and Major Arcana pages ("Jahreskarte 16: Der Turm", "XVI · Der Turm (16)", #10 and #20);
- the "Horoskop morgen" section on the 12 daily pages (#22);
- the "Welches Sternzeichen bin ich?" date input and the month table (#26);
- the sign-page sections Mann, Frau, Datum, Aszendent (#27, 5.2);
- the calculator on `/de/mondzeichen/` (#31);
- the card-page sections Zukunft, Kombination, Persönlichkeitskarte (5.1: 0 of 78 pages have them).

#### M2. `/<lang>/ratgeber/karten/` promises what it does not index

`/de/ratgeber/karten/` title: "Tarotkarten Deutung: Liebe, Beruf & Spiritualität | Alle 78 Karten" (66 characters, truncated). H1: "Tarotkarten Bedeutung in der Liebe". Description: "312 ausführliche Deutungen". Three of the four areas are `noindex`, and the title/H1 mismatch from recommendation "smaller retitles" row 2 is still open. The same applies in fr and it (title > 60).

Fix: retitle `Tarotkarten Deutung in der Liebe: alle 78 Karten` and use the same H1. See also C2.

#### M3. 263 sitemap titles exceed 60 characters, and the brand suffix is inconsistent

Evidence:

| Group | Titles > 60 characters |
|---|---|
| es card articles | 53 of 78 (62–65) |
| fr card articles | 51 of 78 |
| fr life-area horoscopes | 29 of 48 (e.g. "Horoscope argent Bélier : finances et prospérité \| 4mytarot.com", 63) |
| de card articles | 23 |
| tr lexicon | 21 |
| it life-area horoscopes | 17 |
| fr lexicon | 13 |

The brand suffix is missing on 1,949 titles, "| 4mytarot" on 409 and "| 4mytarot.com" on 156. `pageTitle()` in `src/seo/metadata.ts` allows up to 65 characters and only drops the brand above that.

Fix: lower `TITLE_MAX` to 60 so longer titles lose the brand first. Use one suffix, "| 4mytarot" (the life-area and some page titles still say "4mytarot.com"). Shorten the es/fr card-article title templates (`cardArticleTitle`).

#### M4. Weak H1s on the daily and weekly templates

| Template | H1 now |
|---|---|
| Daily card | "Daily Card", "Carta del día", "Carta del giorno", "Carte du jour", "Günün Kartı"; de "Tarot Tageskarte online" |
| Weekly horoscope | "Skorpion – Wochenhoroskop", no date range in the H1 |
| Life-area horoscope | "Skorpion – Liebe", "Skorpion – Karriere" |
| Moon-calendar month | "Mondkalender Januar 2027", while the title leads with "Vollmond" (#33) |
| Lexicon hub (es) | title 61 characters |

Fix: put the query in the H1 ("Tarot card of the day", "Wochenhoroskop Skorpion: 14.–20. Dezember", "Liebeshoroskop Skorpion diese Woche", "Vollmond und Mondkalender Januar 2027").

#### M5. Page weight: about 100 sitewide links and 300–580 KB of HTML per page

Evidence:
- Every page carries a 66-link header mega menu and a 32-link footer.
- Raw HTML median is 300–350 KB (home 583 KB, gallery 690 KB, HTML site map **1.35 MB with 754 links**). Brotli brings the home page to 54 KB.
- The cost is mainly crawl and parse time, and it dilutes the in-content links that carry the topical signal.

Fix:
- Trim the mega menu to hubs; drop the 12 + 12 sign and animal entries, which the hubs already list.
- Split the HTML site map per section, or reduce it to indexable URLs (C2).
- The header markup is about 40 KB of every page.

#### M6. Thin and stuffed copy on landing pages; old descriptions

`tarotFree` intro (de.ts:7310, quoted in H1). `/de/ratgeber/` description: "Wie tarotkarten interpretieren? Tarotkarten auslegen lernen auf Deutsch. … → Jetzt lesen & starten!". 50 descriptions in the other languages use "✓ 100% anonymous ✓" or arrows (home, reading, daily card, gallery, guide, FAQ, prices, about, contact). Google often rewrites such snippets, and the symbols do not help CTR.

Fix: rewrite these descriptions as plain sentences that say what the page contains, and delete the stuffed intro.

### LOW

| # | Finding | Evidence | Fix |
|---|---|---|---|
| L1 | Internal links to `?layout=` URLs | Home and spread pages link to `/<lang>/legung/?layout=decisionMirror|basic|loveCross|celticCross|celticCross10`. 30 URLs, canonical to the clean URL, so 30 duplicate titles in the crawl. Source `src/features/home/more.tsx:581`, `src/features/spreads/logic.ts:35` | Acceptable because the canonical is correct. Cleaner: preselect the spread with a `#fragment` or a cookie, or link the spread page itself |
| L2 | `/<hub>/index.html` answers 200 + `noindex` on 5 of 146 tested hubs (`/en/lexicon/index.html`, `/en/guide/index.html`, `/en/chinese-zodiac/index.html`, `/en/zodiac-signs/index.html`, `/fr/guide/index.html`); the other 141 answer 404 | The proxy matcher skips paths with an extension (`src/proxy.ts` config), so the app's dynamic segment answers | Exclude `index.html` from the extension rule, or 301 `…/index.html` → `…/` in nginx |
| L3 | `http://www.` takes two 301 hops (→ `https://4mytarot.com/…` → slash) | variants test | Fine; optional single-hop rule in nginx |
| L4 | Turkish slugs lost the dotless ı: 31 of 158 (`k-l-clar-…`, `t-ls-mlar-…`, `y-ld-z-tarot-lexikon`). All lexicon URLs end in German `-tarot-lexikon`, and Italian uses "tarot" instead of "tarocchi" | sitemap | **Do not change now**: they are v1 URLs one week after a migration. Revisit with 301s after the index recovers |
| L5 | Monthly horoscope shows "Januar 2027" on 14 Dec | `/de/horoskope/monat/skorpion/` title "Monatshoroskop Skorpion Januar 2027". There is no December issue; by design (`src/core/data/monthlyHoroscope/index.ts`) | Fine for January. Publish the February issue before 1 Feb so the URL never goes a month stale |
| L6 | Structured data | Valid. 0 parse errors on 2,567 pages. Every template has BreadcrumbList, Organization and WebSite. Article on lexicon, card, horoscope and sign pages, with headline, image, author and dates. **No rich-result gain** from FAQPage (20 templates; restricted to government/health sites since 2023), HowTo (`tarotFree`, `tarotOnline`; retired) or WebApplication/Product without ratings | Nothing urgent. Drop HowTo. Keep FAQPage only where the FAQ is visible. Do not add ratings that are not real |
| L7 | Open Graph image is `og/default.jpg` on 721 indexable pages (all calendar pages, tools, legal) | crawl | Generated OG cards for the calendar and tool templates (CTR in social, not search) |
| L8 | Sitewide links to `noindex` pages (login; astro profile with `noindex, nofollow`) | header | Fine; optional `rel="nofollow"` is not needed |

---

## 2. Migration safety (task 1): verified clean

| Test | Result |
|---|---|
| All 3,230 v1 URLs (`fixtures/v1-urls.txt`) | **3,229 return 200 at the identical URL, 0 hops**; `/` → 301 `/de/` (by design). No redirect to a home page, no 404, no soft 404 |
| Response time of v1 URLs | median 270 ms, p90 656 ms, max 2.8 s |
| No trailing slash (146 samples) | 301 → slash URL → 200, 1 hop, 146/146 |
| Uppercase (`/DE/GALERIE/`) | 301 → lowercase, 1 hop, 146/146 |
| `http://` | 301 → https, 1 hop, 146/146 (was a 302 under v1) |
| `https://www.` | 301 → apex, 1 hop, 146/146 |
| `http://www.` without slash | 2 hops (L3) |
| `//` in the path | 308 → clean URL (Next.js), 146/146 |
| Query string (`?utm_source=…`) | 200 with canonical to the clean URL |
| `index.html` | 404 for 141, 200 + noindex for 5 (L2) |
| Pre-i18n URLs (`/legung`, `/galerie`, `/preise`, `/ueber-uns`, `/ratgeber`, `/kontakt`, `/impressum`, `/datenschutz`, `/agb`, `/partner`) | 301 → `/de/…/` in 1 hop. `/profile` → 301 `/de/profil/` → 307 login (correct) |
| Old shapes | `/de/lexikon/der-narr/` → 301 full slug; `/de/sternzeichen/leo/` → `/loewe/`; `/de/horoskope/heute/leo/` → `/loewe/`; `/de/tarotkarten/` → `/de/lexikon/`; `/de/horoskope/heute/` and `/woche/` → `/de/horoskope/`. All 1 hop |
| Never-existing URLs (`/home`, `/tarot`, `/blog/`, `/de/blog/`, `/feed`, `…-pentakel-…`, `as-de-varas`, `ace-of-coins`) | real 404 with `noindex` |

One change from v1 that is not a redirect: **1,401 v1 URLs (43 % of v1) are now `noindex`**. They are the career / decision / spirituality card articles in six languages; 3 German career articles stay indexable. This was decided in November (`src/core/utils/cardArticleIndexShared.ts`, `src/features/tarot-content/articleOverrides.ts`). Section 5 covers whether it is still right. In the other direction, 709 sitemap URLs are new in v2.

## 3. Crawl findings (task 2)

| Check | Result |
|---|---|
| Pages reached from the six home pages | 4,484, all 200 |
| Sitemap URLs not reached (orphans) | **0 of 2,537** |
| Click depth of sitemap URLs | 6 at depth 0, 487 at depth 1, **2,044 at depth 2**, none deeper |
| Depth without the HTML site map | 1,432 at depth 2, 348 at depth 3, 252 at depth 4–10 (moon months and years reached by prev/next chains). The HTML site map is what makes the site flat |
| Internal links to redirects or 4xx | **0** |
| Internal nofollow | **0** |
| Links only in the rendered DOM | **0**. Raw HTML and headless Chrome show the same link set on all 17 templates; the mega menu is server-rendered `<a href>` (the November finding about Radix dropdowns no longer applies) |
| Pagination | none (no paginated listings; the blog does not exist in any language yet, `/de/blog/` = 404) |
| Nav and footer blocks | header 65–68 links, footer 31–32 links, on every page (M5) |
| robots.txt | Blocks only `/admin/`, `/*/admin/`, `/api/`, partner dashboard, checkout and `?session_id=`. Nothing indexable is blocked |
| X-Robots-Tag on HTML pages | none (only `noindex` meta where intended) |
| Canonical | self on every indexable page; query URLs canonicalise to the clean URL |
| `<html lang>` | matches the path on all 4,484 pages |
| Compression and caching | Brotli on every page. ETag present and `If-None-Match` answers 304. No `Last-Modified` |
| TTFB | cached templates: median ~205 ms (my round trip, so server time ≈ 0). Cold nginx MISS: 400–800 ms. Calendar pages outside 2026–27: H3 |

## 4. On-page per template (task 3)

Medians per language, indexable pages only. Full table: `analysis.txt` in the scratchpad.

| Template | Title length (de) | Description | H1 = 1 | `<main>` words de / others | Notes |
|---|---|---|---|---|---|
| Home | 54 | 133–146 | yes | 1,538 / 1,481–1,930 | H1 slogan in all languages (H1) |
| Tools (reading, first card, daily card, yes/no, year card, love, birth card, life path) | 49–60 | 115–159 | yes | 747–3,540 | daily-card H1 weak (M4) |
| Lexicon entry | 51 (max 60) | 144–160 | yes | 1,923 / tr **616** | 78/78 German titles follow the "Bedeutung" rule |
| Card article (love) | 59 (23 > 60) | 125–156 | yes | 1,155 / 1,039–1,442 | es/fr titles too long (M3) |
| Guide article | 57 | 143–158 | yes | 1,485 / 1,046–1,595 | |
| Western sign | 52 | 129–158 | yes | **967 / 204–312** | non-German thin (C1) |
| Chinese sign | 59 | 150–159 | yes | 1,175 / ~1,100 | |
| Daily horoscope | 56 | **73–111** | yes | 317 / 280–373 | short descriptions in all languages |
| Weekly horoscope | 55 | 106–146 | yes | 252 / 214–285 | thin |
| Life-area horoscope | 52 | 94–153 | yes | **204** / 185–234 | thin (C1) |
| Monthly / yearly horoscope | 48–54 | 139–155 | yes | 646–887 | good |
| Moon calendar month / year, retrograde year | 51–57 | 129–142 | yes | 478–736 | near-duplicates (C1), slow (H3) |
| HTML site map | 30 | 131 | yes | 2,489 | 1.35 MB, 754 links (C2, M5) |

Site-wide: no missing titles or descriptions, no duplicate titles across distinct pages except the Turkish lexicon and gallery pair (H4), no heading-level skips, no empty H1. 37,331 `<img>`: none without an `alt` attribute. 32,024 have `alt=""`; these are the decorative menu and card-grid art, while the main card image on each lexicon page has a descriptive alt. The image sitemap lists 468 card images.

## 5. Indexability gaps (task 5)

| Page type | Status | Count | Still right? |
|---|---|---|---|
| Card articles, career / decision / spirituality (de, plus all five other languages) | `noindex, follow`, not in the sitemap | 1,401 (3 German career articles are indexable) | **Yes, keep.** Google is still deciding about the site, and these are 78 × 3 × 6 generated variants of the lexicon topics. Re-admit one language-area at a time only after review and only where Search Console shows queries (e.g. "<karte> tarot beruf" in German). The real issue is how many links point at them (C2) |
| Card articles, love, en/es/fr/it/tr | indexable, in the sitemap, hreflang | 390 | Yes (reviewed 12 Dec). Watch impressions |
| Moon-calendar months outside 2025–2029 | `noindex, follow` | 504 | Yes |
| Moon-calendar years 2024–2035 and retrograde years 2024–2035 | **indexable**, in the sitemap | 144 | **No.** Apply the same window as the months (C1) |
| Life-area horoscopes (love, career, finance, health × 12 × 6) | **indexable**, in the sitemap | 288 | **No.** About 200 words each, weekly, templated (C1) |
| Non-German sign pages and hubs, Turkish lexicon | indexable | 60 + 5 + 78 | Only after the text is expanded (C1) |
| Astro profile (tool, login) | `noindex, nofollow` | 6 | Yes (private) |
| Shared analyses (`/astro-profil/<id>/`, `/kompatibilitaet-analyse/<id>/`) | `noindex`, not linked | – | Yes |
| Ascendant, life path, birth card, year card, moon signs, compatibility tools | indexable | – | Yes. They need links (H2), not indexing changes |
| Blog | 404 in every language (no published post) | – | Fine. The nav link appears only once a language has posts |

## 6. German recommendations (KEYWORD-RESEARCH-2026-12, section 3), live status 14 Dec

Legend: **Done** = title, description and H1 as recommended (wording may differ slightly with the same terms). **Partly** = title done, but the H1 or sections are missing. **Not done**. **n/a** = the recommendation was "keep" or "decide later".

| # | URL | Recommendation | Live now | Status |
|---|---|---|---|---|
| 1 | `/de/` | Title, description, H1 "Tarot Karten legen – kostenlos online" | Title and description ✓; H1 still "Klarheit für deinen Weg – Ziehe deine Karte." | **Partly** |
| 2 | `/de/tarot-legen-online-kostenlos/` | Title, description, one-card draw at the top, "Schweiz" section, "kostenlos mit Deutung" section | Title and description ✓; no draw (no button/input in `<main>`), no Schweiz section, 376 words | **Partly** |
| 3 | `/de/erste-karte/` | Title, description, H1 "Tarot Karte ziehen …" | all ✓ | **Done** |
| 4 | `/de/tarot-legen-online/` | "How it works" intent, title and H1 | ✓ | **Done** |
| 5 | `/de/legung/` | Title "Tarot 3 Karten legen: kostenlos online", description, H1 | ✓ (H1 = title) | **Done** |
| 6 | `/de/ja-nein-tarot/` | Title, description, H2 "Ja-Nein-Tarot für Liebesfragen", H2 "Wie zuverlässig ist ein Ja-Nein-Orakel?" | Title and description ✓; neither H2 (only "Grenzen des Ja-Nein-Tarots") | **Partly** |
| 7 | `/de/tageskarte/` | Title, description, H1 "Tarot Tageskarte kostenlos ziehen", H2 "Fragen für deine Tageskarte", "Tageskarte für die Liebe" | Title and description ✓; H1 "Tarot Tageskarte online"; one content H2 only | **Partly** |
| 8 | `/de/liebestarot/` | Build page per brief 4.1 | Live, 1,224 words, all outline H2s, FAQ, limits section | **Done** |
| 9 | `/de/tarot-geburtskarte/` | Build page per brief 4.2 | Live, 2,874 words, calculator, name table, all 22 cards | **Done** |
| 10 | `/de/tarot-jahreskarte/` | Keep title; anchored headings with the number ("Jahreskarte 16: Der Turm") | H3s are "Der Turm" without the number | **Not done** |
| 11 | `/de/legesysteme/` | Title, description; add spreads; PDF | Title and description ✓; Neujahrslegung added (6 spreads); no Zukunft / "Der Weg" / 4-card spreads, no PDF | **Partly** |
| 12 | Keltisches Kreuz 10 and 5 | Both titles and descriptions; layout diagram | Titles and descriptions ✓; no layout diagram found in the HTML | **Partly** |
| 13 | `/de/legesysteme/liebeskreuz/` | Title, description | ✓ | **Done** |
| 14 | `/de/legesysteme/entscheidungsspiegel/` | Title, description | ✓ | **Done** |
| 15 | `/de/legesysteme/drei-karten/` | Title, description, H2 "Varianten der 3-Karten-Legung" | Title and description ✓; no Varianten H2 | **Partly** |
| 16 | `/de/rauhnaechte/` | Title, description, H2s "13 Wünsche", "Wann beginnen …", "Rauhnächte in der Schweiz" | all ✓ (1,893 words) | **Done** |
| 17 | `/de/lexikon/` and `/de/galerie/` | Both titles; lexicon H1 | Titles ✓, H1 "Tarot Karten Bedeutung: alle 78 Karten" ✓; lexicon description still the old one | **Done** (description open) |
| 18 | 78 lexicon card pages | Title rule; delete the duplicate "Ja oder Nein?" H2; sections Zukunft, Kombination, Persönlichkeitskarte (22), Astrologie, "in Liebe und Beziehung", number in "als Jahreskarte (16)" | Title rule 78/78 ✓; duplicate H2 gone ✓; new sections 0/78 | **Partly** |
| 19 | Love articles | Keep; decide overlap from Search Console after 8 weeks | unchanged | **n/a** (due about 1 Feb) |
| 20 | `/de/tarotkarten/<suit>/` | Keep; number in each H2; fix `/de/tarotkarten/` 404 | `/de/tarotkarten/` → 301 lexicon ✓; H2s without numbers (0 of 22 on Große Arkana) | **Partly** |
| 21 | Daily horoscope | Keep | – | **n/a** |
| 22 | Daily horoscope | Section "Horoskop morgen für <Zeichen>" | not present (12/12) | **Not done** |
| 23 | Weekly horoscope (12) | Title, description, date range in the H1 | Title ✓; description old ("Dein kostenloses Wochenhoroskop …"); H1 "Skorpion – Wochenhoroskop" | **Partly** |
| 24 | Love horoscope (12) | Title, description | ✓ | **Done** |
| 25 | `/de/horoskope/2027/` + 12 signs; hub retitle | Build; hub title with 2027 | Built (768 / 887 words); hub title ✓ | **Done** |
| 26 | `/de/sternzeichen/` | Title, description, date input "Welches Sternzeichen bin ich?", month → sign table | Title and description ✓; no input, no table in `<main>` | **Partly** |
| 27 | `/de/sternzeichen/<sign>/` | Title, H1 "…: Eigenschaften, Datum und Partner", 5.2 sections (Eigenschaften, Mann, Frau, Datum, Dekaden, Aszendent …) | Title ✓; H1 "Sternzeichen Skorpion"; only "Welches Sternzeichen passt zu …?" renamed; Mann/Frau/Datum/Aszendent 0/12; "Dekane" not renamed | **Partly** |
| 28 | `/de/sternzeichen-vergleich/` | 12 × 12 table, then title and description | Table H2 ✓, title and description ✓ (H1 still "Sternzeichen-Vergleich") | **Done** |
| 29 | `/de/kompatibilitaet-analyse/` | Retitle "Partnerhoroskop" only if it calculates from two birth dates | unchanged | **n/a** (condition not verified) |
| 30 | `/de/aszendent-berechnen/` | Title; H2 "Aszendent berechnen für Geburtsorte in der Schweiz"; anchored ascendant sections | Title ✓; no Schweiz H2 | **Partly** |
| 31 | `/de/mondzeichen/` | Embed the calculator, then retitle | No calculator; old title kept (correct while there is no calculator) | **Not done** |
| 32 | `/de/mondkalender/` | Title "Mondkalender Schweiz: Mond heute, Vollmond & Neumond …" | "Mondkalender 2026 Schweiz: Mond heute, Vollmond & Neumond" ✓ | **Done** |
| 33 | Moon months | Title "Vollmond <Monat> <Jahr>: …", description, H1 "Vollmond und Mondkalender …", "Vollmond im Zeichen" line, drop far years from the sitemap | Titles 144/144 ✓, description ✓, "Vollmond im Zeichen" ✓, window 2025–29 ✓; H1 still "Mondkalender Januar 2027" | **Partly** |
| 34 | Chinese hub and 12 animals | Hub title, description, H2s; animal H1, "Jahre der", 2027 section | all ✓ | **Done** |
| – | `/de/ratgeber/` | Title "Tarot Ratgeber: …" | Title ✓ (H1 "Ratgeber", description old with "→") | Done |
| – | `/de/ratgeber/karten/` | Title "Tarotkarten Deutung nach Thema …", H1 to match | unchanged, 66 characters, mismatch | **Not done** (M2) |
| – | `/de/horoskope/karriere/<sign>/` | Title "Berufshoroskop <Zeichen>: Karriere diese Woche" | ✓ | Done |

Totals for rows 1–34: **Done 14 · Partly 14 · Not done 3 · n/a 3.**

Page builds (section 6 of the research): Jahreshoroskop 2027 ✓, Mondkalender 2027 ✓, Liebestarot ✓, Tarot-Geburtskarte ✓, Chinese 2027 sections ✓, Monatshoroskop ✓ (January issue live), Neujahrslegung ✓, Lebenszahl-Rechner ✓, Nächster Vollmond ✓. Engelszahlen not built (planned last). The guide `/de/ratgeber/tarot-zeitangaben/` (5.1) not built.

Defects listed in research section 1:
- Chinese "des/der" slip: fixed.
- Lexicon duplicate H2: fixed.
- `/de/horoskope/` title year: fixed.
- `/de/ratgeber/karten/` title vs H1: open.
- `/de/` H1: open.
- `/de/mondzeichen/` without a calculator: open.

## 7. Order of work

1. **This week (no content needed):**
   - Home H1 in six languages (H1).
   - HTML site map and `ratgeber/karten` hubs: link indexable pages only (C2, M2).
   - Contextual links to the ascendant calculator, the 2027 pages and the life path calculator (H2).
   - `TITLE_MAX` 60 and one brand suffix (M3).
   - Turkish gallery title (H4).
2. **Before 31 Dec, after checking Search Console impressions:**
   - noindex and remove from the sitemap: life-area horoscopes, year pages outside 2025–2028, and the Turkish lexicon until expanded (C1).
   - Cache headers for the calendar routes (H3).
3. **January:** the open German items in section 6 (#7, #6, #10, #20, #22, #26, #27, #31), then the 5.1 card sections on the 22 Major Arcana.
4. **Decide from data (about 1 Feb):**
   - the future of `tarotFree` / `tarotOnline` in each language (H1);
   - the love article vs lexicon overlap (#19);
   - which non-love article areas, if any, to re-admit.
