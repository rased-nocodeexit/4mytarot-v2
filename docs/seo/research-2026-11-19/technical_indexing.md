# Technical crawl and index health of 4mytarot.com (live, 2026-11-19)

Method and scope:
- All live evidence comes from my own requests on 2026-11-19, 13:11 to about 13:40 UTC. I sent about 110 requests to 4mytarot.com with pauses of 0.3 to 1 s.
- User agents: Googlebot smartphone (`Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X ...) ... (compatible; Googlebot/2.1; +http://www.google.com/bot.html)`) and desktop Chrome 130.
- Tools: Git-for-Windows curl 8.23, which has no HTTP/2, plus Node 24 `http2` for the protocol check.
- Repo analysis was read-only and used the committed `i:/4mytarot/dist/` (last dist commit 2026-11-04).
- "GB" means the Googlebot user agent and "BR" the browser one.

Labels:
- **[Verified]**: I made the request myself, or computed the number from the files.
- **[Inferred]**: my judgement from that evidence.
- **[Not measured]**: I could not measure it.

Already covered elsewhere and not repeated without new evidence: soft-404 for non-bots (bots get 404/noindex), http→https 302, security headers missing, 72 thin horoscope pages per language, FAQ rich results retired, scaled-content policy text. See `docs/seo/COMPETITOR-RESEARCH-2026-11.md` §2 + Corrections and `docs/seo/SEO-REPORT-2026-11.md`.

## Q1. What does Googlebot actually get? (status, headers, TTFB, canonical, hreflang, robots, URL variants)

### Takeaway
Googlebot gets clean, fast, self-canonical, hreflang-complete HTML snapshots. The GB and BR responses were byte-identical for all 29 sampled live pages, so there is no cloaking risk. There is no `X-Robots-Tag` and no robots meta on indexable pages, and every page variant either redirects or canonicalises correctly. **Nothing at the HTTP level explains the 463/4.6K indexed ratio.** The live problems are content freshness and config drift (the deployed nginx and the backend are older than the repo), not crawl blocking.

### Cited Findings
- **[Verified] All 29 sampled indexable URLs return 200 to both GB and BR, and the GB and BR bodies have identical MD5 hashes.** The sample covers 6 home pages, tageskarte, ja-nein, rauhnaechte, tarot-jahreskarte, the lexikon hub, 3 lexikon cards (de/en/es), 3 card×area articles (de/en/tr), daily, life-area and hub horoscopes, the zodiac sign pages de/fr, the Chinese zodiac, ratgeber de/en, the kostenlos landing page and the impressum. — [curl GB/BR, e.g. /de/tageskarte/](https://4mytarot.com/de/tageskarte/)
- **[Verified] Headers on every HTML snapshot:**
  - `HTTP/1.1 200`, `Server: nginx/1.31.8`, `Content-Type: text/html` (no charset in the header; a meta charset is in the HTML), `Content-Encoding: gzip`, `Vary: Accept-Encoding` sent twice.
  - `Cache-Control: no-cache`, `Last-Modified: Thu, 05 Nov 2026 07:57:2x GMT` on every page, `Alt-Svc: h3`.
  - **No `X-Robots-Tag`, no HSTS, no `X-Content-Type-Options`.**
  - HTTP/2 is negotiated (`alpn h2`, Node http2 check).
  - Brotli is not served: curl offered br and got gzip.

  — [curl -D /de/](https://4mytarot.com/de/)
- **[Verified] TTFB (curl `time_starttransfer`, new TLS connection each time):**
  - 0.62–0.87 s for 57 of 60 requests.
  - Outliers: 1.86 s (GB, /de/tarot-legen-online-kostenlos/), 2.1–2.3 s (the root and www 301s).
  - My vantage point is outside CH/DE, so these figures include long network RTT.

  — [curl](https://4mytarot.com/de/)
- **[Verified] Every sampled page:**
  - has a self-referencing absolute canonical;
  - has 7 hreflang links (de, en, es, fr, it, tr, x-default) including itself, with x-default pointing to the German URL;
  - has an `<html lang>` that matches the path language;
  - has exactly one H1.

  Exception: `/de/rauhnaechte/` has 0 hreflang, which is correct because the page is German-only. — [curl /de/lexikon/der-narr-tarot-lexikon/](https://4mytarot.com/de/lexikon/der-narr-tarot-lexikon/)
- **[Verified] Root `/` returns `301 → https://4mytarot.com/de/` whatever the language.** The result was the same with `Accept-Language: en-US` (GB) and `tr-TR` (BR). A query string is kept (`/?utm_source=x → /de/?utm_source=x`). There is no language negotiation, which matches the x-default. — [curl /](https://4mytarot.com/)
- **[Verified] URL variants (GB unless noted):**
  - `/de` and `/de/tageskarte` → 301 to the slash form.
  - `/de/tageskarte/?utm_source=x&ref=y` → 200, canonical points to the clean URL.
  - `/de/tageskarte/index.html` and `/de//tageskarte/` → 200, canonical points to the clean URL.
  - `https://www.4mytarot.com/` → 301 `/de/` in one hop. `www/.../tageskarte/` → 301 to the apex.
  - `http://4mytarot.com/...` → **302** to https.
  - `http://www…` → 302 → https://www → 301 apex, which is 2 hops (already known as Low).
  - **Uppercase:** `/DE/` and `/de/Tageskarte/` → **404 noindex** for GB, and a 200 SPA shell for BR.

  — [curl](https://4mytarot.com/de/Tageskarte/)
- **[Verified] Old URL shapes:**
  - `/de/lexikon/der-narr/` → 301 `/de/lexikon/der-narr-tarot-lexikon/`.
  - `/de/sternzeichen/aries/` → 301 `/de/sternzeichen/widder/`.
  - `/de/ratgeber/karten/vier-der-st%C3%A4be-tarot-liebe/` → 301 to the `staebe` slug.
  - `/legung` → 301 `/de/legung/`.
  - **But `/lexikon/der-narr` → 301 → `/lexikon/der-narr/` → 404**: pre-i18n lexikon URLs with no language prefix are lost.
  - The prerender function does these 301s for bots only. BR gets a 200 shell on `/de/lexikon/der-narr/`.

  — [curl /lexikon/der-narr/](https://4mytarot.com/lexikon/der-narr/)
- **[Verified] Live nginx is not `deploy/coolify-nginx.conf`.**
  - `https://4mytarot.com/index.html` returns **200 with the SPA shell** (title "4mytarot.com – Tarot Karten legen & Astrologie Online", 2,173 B gz, no canonical). The repo config has `location = /index.html { return 301 /de/; }`.
  - The `add_header Strict-Transport-Security / X-Content-Type-Options` lines in the repo's `location /` are absent from the live responses.
  - The asset caching rules do match the repo: `/assets/*` → `public, max-age=31536000, immutable`; images → `max-age=2592000`.

  — [curl /index.html](https://4mytarot.com/index.html); [repo config](i:/4mytarot/deploy/coolify-nginx.conf)
- **[Verified] The 404 page served to bots is `404` + `noindex, nofollow`, but it still carries a self canonical**, e.g. `<link rel="canonical" href="https://4mytarot.com/DE">` on `/DE/`. Its body is 178 words with 0 links. — [curl /de/thispagedoesnotexist/](https://4mytarot.com/de/thispagedoesnotexist/)
- **[Verified] `/de/tarot-jahreskarte/`, `/en/tarot-year-card/`, `/tr/tarot-yil-karti/` and `/de/rauhnaechte/` are now live 200 prerendered pages with real content** (~870–890 words, H1, canonical). This is new evidence against item 2 of COMPETITOR-RESEARCH §2. **`/llms.txt` is now live** (200, 981 B gz), against item 3. — [curl](https://4mytarot.com/de/tarot-jahreskarte/)
- **[Verified] Stale "today" content is served to Googlebot.**
  - `/de/horoskope/heute/widder/` title: "Horoskop heute Widder: Tageshoroskop 5. November 2026". "5. November 2026" appears 7 times in the HTML.
  - `/en/horoscopes/today/aries/` title: "Aries Horoscope Today – November 5, 2026".
  - That is 14 days stale.
  - `/de/horoskope/` title still says "Horoskope 2026".

  — [curl](https://4mytarot.com/de/horoskope/heute/widder/)
- Google rule: "Google Search's URL handling is case sensitive". If the server treats both cases as the same page, Google recommends converting all URLs to one case. — [Google URL structure](https://developers.google.com/search/docs/crawling-indexing/url-structure)
- Google rule: with 302/307 the indexing pipeline "doesn't use the redirect as a signal that the redirect target should be canonical". With 301/308 it does. — [Google redirects](https://developers.google.com/search/docs/crawling-indexing/301-redirects)

### Inferences
- **[Inferred]** Crawling and indexing are not blocked technically. Googlebot can fetch, render-free, a correct document for every sitemap URL. The low indexed share is most likely a Google quality and demand decision ("Crawled/Discovered – currently not indexed"), not an error state. Google says "Crawled – currently not indexed" "doesn't necessarily indicate an issue". ([Page indexing report help](https://support.google.com/webmasters/answer/7440203))
- **[Inferred, Low]** Uppercase 404s are acceptable, since a 404 is correct for a non-existent URL. An optional fix is a 301 to lowercase in nginx (`/[A-Z]` → lowercase), which only matters if external links use capitals.
- **[Inferred, Low]** The `/index.html` 200 shell and the missing HSTS show the deployed nginx is behind the repo. **Fix:** apply `deploy/coolify-nginx.conf` in Coolify, run `nginx -t`, reload. Verify with `curl -I https://4mytarot.com/index.html` (expect 301) and `curl -I https://4mytarot.com/de/` (expect `Strict-Transport-Security`).
- **[Inferred, Low]** Pre-i18n `/lexikon/<slug>` 404s throw away old links. **Fix:** add `location ~ ^/lexikon/(.+?)/?$ { return 301 /de/lexikon/$1/; }` (the prerender function already maps old DE slugs onward), or add the equivalent mapping to the prerender legacy table. Check Search Console "Not found (404)" first to see whether such URLs exist there.
- **[Inferred, Very low]** Drop the canonical from the 404 template. A canonical on a noindex 404 is a mixed signal, though Google normally ignores it.

### Gaps
- **[Not measured]** HTTP/2 and h3 TTFB from a European vantage point, and what Googlebot actually experiences. Search Console Crawl Stats ("average response time", host status) would answer this.
- Which of the ~4.6K "known" URLs are outside the sitemaps: this needs a Search Console Pages export.

## Q2. Do the sitemaps contain only 200, canonical, indexable URLs? Count vs dist; lastmod realism

### Takeaway
The sitemaps are clean as a URL list: 3,222 URLs, all with a matching snapshot, and the sampled ones were all 200 and self-canonical. They **miss the 7 newest pages** (Rauhnächte and the 6 year-card pages). Their **`lastmod` values are verifiably wrong in both directions:** horoscope pages claim 16 to 19 Nov while serving 5 Nov content, and 1,804 article URLs still claim Feb 2026. Google only uses lastmod when it is consistently accurate, so the site has most likely taught Google to ignore it.

### Cited Findings
- **[Verified] Sitemap index** `https://4mytarot.com/sitemap.xml`:
  - Response: 200, gzip, `X-Robots-Tag: noindex`, `Via: kong/2.8.1`, `Cache-Control: public, max-age=3600`.
  - Lists 4 children, **each with `<lastmod>2026-11-19` (today)**.
  - `image-sitemap.xml` (200, 468 `<loc>`) is not in the index but is declared in robots.txt.

  — [curl sitemap.xml](https://4mytarot.com/sitemap.xml)
- **[Verified] Child sitemaps, all 200:**
  - main: 306 URLs, 9.9 KB gz, TTFB 0.72 s
  - lexikon: 468 URLs
  - astro: 576 URLs
  - seo-articles: 1,872 URLs, TTFB 1.59 s
  - **Total: 3,222 unique URLs, 537 per language.** Each URL carries 7 xhtml:link hreflang entries.
  - 0 URLs with uppercase, a missing trailing slash, a query or percent-encoding.
  - No `<changefreq>` or `<priority>`.

  — [curl sitemap-main.xml](https://4mytarot.com/sitemap-main.xml)
- **[Verified] Sitemap vs `dist/`:**
  - 3,222 sitemap URLs against 3,230 `dist/**/index.html` snapshots.
  - In the sitemap but not in dist: **0**.
  - In dist but not in the sitemap: **8**. These are `/` (it redirects, so correctly absent), `/de/rauhnaechte/`, `/de/tarot-jahreskarte/`, `/en/tarot-year-card/`, `/es/carta-del-ano-tarot/`, `/fr/carte-de-l-annee-tarot/`, `/it/carta-dell-anno-tarocchi/` and `/tr/tarot-yil-karti/`.
  - So the 7 new indexable pages are live but undiscoverable via sitemap. Rauhnächte has only 3 inbound pages and the year card 5 (see Q5).

  — computed from the live sitemaps and [dist/](i:/4mytarot/dist)
- **[Verified] robots.txt** is byte-identical to `public/robots.txt`: `Allow: /`, admin, partner dashboard and checkout disallowed, both sitemaps declared. Nothing indexable is blocked. — [curl robots.txt](https://4mytarot.com/robots.txt)
- **[Verified] `lastmod` distribution:**

  | Sitemap / group | lastmod value(s) |
  |---|---|
  | main | all 306 = `2026-10-18` |
  | lexikon | 227 = `2026-10-18`, 132 = `2026-02-06`, 109 = `2026-01-31` |
  | seo-articles | 1,804 = `2026-02-14`, 68 = `2026-10-18` |
  | astro: 72 daily horoscope URLs | `2026-11-19` (today) |
  | astro: 360 weekly and life-area URLs | `2026-11-16` (Monday) |
  | astro: 144 zodiac and Chinese zodiac URLs | `2026-10-18` |

  — [curl sitemap-astro.xml](https://4mytarot.com/sitemap-astro.xml)
- **[Verified] The astro lastmods are false.** Every live HTML page returns `Last-Modified: Thu, 05 Nov 2026`, and the daily pages show "5. November 2026" in title and body. The sitemap generator stamps "today" and "this Monday" from the clock, not from the content. — [curl /de/horoskope/heute/widder/](https://4mytarot.com/de/horoskope/heute/widder/)
- Google rule: "Google uses the `<lastmod>` value if it's consistently and verifiably (for example by comparing to the last modification of the page) accurate." It "should reflect the date and time of the last significant update". "Google ignores `<priority>` and `<changefreq>` values." — [Google: Build a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

### Inferences
- **[Inferred, High]** False lastmods on 432 horoscope URLs, together with the frozen Nov-5 build, likely make Google distrust lastmod for the whole host. Google recrawls a "today" URL, sees an old date, and learns that this site's dated pages are stale.
  - **Fix (needs both halves):**
    - (a) Restore the nightly rebuild and deploy, which is the root cause. Pages are frozen since 2026-11-05.
    - (b) In `supabase/functions/sitemap`, set lastmod from the real content timestamp: the snapshot's build date, or the DB row's `updated_at` / horoscope `date`, never `new Date()`.
  - Then deploy the newer sitemap function, which the Corrections box says was already fixed but undeployed. Live still shows the Feb-2026 dates, so it is still undeployed.
- **[Inferred, Medium]** The sitemap index child `lastmod` = today on every request is also unrealistic. **Fix:** use the max lastmod of each child.
- **[Inferred, High for German seasonality]** Rauhnächte (season 21 Dec – 6 Jan) and the year card ("2027" queries peak now) need to be in `sitemap-main.xml` now. **Fix:** deploy the current `supabase/functions/sitemap` (it lists them per the SEO report) via `deploy-supabase.yml`. Then resubmit `sitemap.xml` in Search Console and use URL Inspection → "Request indexing" on `/de/rauhnaechte/` and `/de/tarot-jahreskarte/`.
- **[Inferred, Low]** Add `image-sitemap.xml` to the sitemap index, or keep it in robots.txt and submit it in Search Console. Both work.

### Gaps
- I sample-checked about 25 sitemap URLs live, not all 3,222. All 3,222 do have a snapshot in `dist/`, and the deployed dist sizes matched within 1–80 bytes for 23 of 29 samples. The 6 home pages differ by about 3–6 KB, which I did not investigate.
- **[Not measured]** Search Console's "Sitemaps" report (submitted vs indexed per child). It would show which template has the worst index rate.

## Q3. Are the 6 language versions substantively different, or near-duplicate/thin?

### Takeaway
The card×area articles are **not textual near-duplicates** within a language: the median 5-word-shingle Jaccard between different cards in the same area is ≤0.006, and the maximum is 0.025. No German text leaks into the other languages' visible copy. The risk is **scale and commodity value** (1,872 machine-produced card×area pages, plus 390 lexikon and other translations on a site with no authority), not duplication. URL slugs leak German into the other languages.

### Cited Findings
- **[Verified] Card×area articles (`dist/`, all 312 per language), article text only:**

  | Lang | Median words in `<article>` | Median words, full page | Boilerplate share of visible text | Same-area 5-shingle Jaccard (median / p90 / max) |
  |---|---|---|---|---|
  | de | 1,048 | 1,199 | 0.13 | 0.003 / 0.007 / 0.016 |
  | en | 1,198 | 1,372 | 0.13 | 0.005 / 0.008 / 0.017 |
  | es | 1,043 | 1,242 | 0.16 | 0.006 / 0.010 / 0.023 |
  | it | 913 | 1,092 | 0.16 | 0.003 / 0.007 / 0.025 |
  | fr | 874 | 1,064 | 0.18 | 0.003 / 0.007 / 0.016 |
  | tr | 700 | 850 | 0.18 | 0.001 / 0.003 / 0.011 |

  — computed from [dist/de/ratgeber/karten/](i:/4mytarot/dist/de/ratgeber/karten) and equivalents. Pairs sampled: the first 30 cards per area, every pair.
- **[Verified] "Der Narr – Liebe" in three languages:**
  - de 1,030 words, en 1,248, tr 755. Live GB sizes 14.2 / 14.1 / 13.7 KB gz.
  - The en and tr versions contain 0 of 19 German marker words; de contains them as expected.
  - Across all 2,691 non-German snapshots, **0 pages** have ≥8 German function words (und, nicht, deine, werden, oder, auch, wird, sich, für, ist).

  — computed from dist
- **[Verified] Live word counts (GB, visible text including nav and footer):**
  - lexikon cards: de 2,033, en 2,250, es 2,140
  - zodiac sign: de 1,053, **fr 333**
  - daily horoscope: de 318, en 325
  - life-area horoscope de/karriere/krebs: 272
  - lexikon hub: 351
  - kostenlos landing page: 457
  - impressum: 94

  This confirms that the non-German zodiac pages are about 3× thinner than the German ones. — [curl /fr/signes-zodiacaux/balance/](https://4mytarot.com/fr/signes-zodiacaux/balance/)
- **[Verified] German words in non-German URLs:**
  - **390** non-DE lexikon URLs end in `-tarot-lexikon/`, e.g. `/en/lexicon/the-fool-tarot-lexikon/`.
  - The 10 ratgeber articles keep German slugs in all 5 other languages, e.g. `/en/guide/astrologie-grenzen/`, `/en/guide/was-ist-tarot/`, `/es/guia/tarot-fuer-anfaenger/`. That is 50 URLs.
  - **71** Turkish URLs use German transliteration, e.g. `/tr/cin-zodyak/koepek/` (köpek), `/tr/cin-zodyak/oekuez/` (öküz), `/tr/rehber/kartlar/asalarin-doertluesue-tarot-ask/` (dörtlüsü). Turkish would be `kopek` / `okuz` / `dortlusu`.

  — computed from the live sitemaps
- Google rule: "Use words in your audience's language in the URL (and, if applicable, transliterated words)." — [Google URL structure](https://developers.google.com/search/docs/crawling-indexing/url-structure)

### Inferences
- **[Inferred]** Duplicate-content filtering is not the reason for non-indexing. The texts are unique, translations with hreflang are not duplicates, and canonicals are self. Low index rates on these templates would more plausibly come from Google judging 312 × 6 near-identically structured, commodity "card + life area" pages as low added value. Each page has the same section skeleton and differs only in generated prose. The same goes for the 72 × 6 short horoscope pages.
  - **Fix:** data-driven pruning. Export Search Console Pages for `/ratgeber/karten/`, `/guide/cards/` etc. Where a language has ~0 impressions after 9+ months, set `noindex` on the card×area pages (or 410 them and fold the best paragraphs into the lexikon card). Keep German, and possibly English, where impressions exist. Concentrate internal links on the 78 lexikon cards.
- **[Inferred, Low]** The slug language leaks are a weak signal for ranking. Changing 511 URLs would cost a redirect migration, so **do not rename now**. Fix only when a page is rebuilt anyway, with 301s plus a sitemap update.

### Gaps
- I did not test for translation quality (fluency), or whether the en/tr text was machine-translated from the de text. That needs a native reader or MT back-comparison.
- I did not measure cross-language structural similarity (identical H2 sequence) quantitatively.

## Q4. Core Web Vitals (PageSpeed Insights / CrUX)

### Takeaway
**[Not measured]** The PSI API v5 refused all 4 calls without a key: HTTP 429, `quota_limit_value: "0"` for keyless use. CrUX field data is therefore unknown. A proxy is the initial JS payload, which I measured at **~1.43 MB uncompressed / ~419 KB gzip** across 4 module scripts on every page. A 484 KB (140 KB gz) translation bundle is among them, plus GTM and gtag. That is consistent with the weak Lighthouse performance already reported (0.28–0.62).

### Cited Findings
- **[Verified] PSI API:** `GET https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://4mytarot.com/de/&strategy=mobile` → 429 `RESOURCE_EXHAUSTED`, "Quota exceeded for quota metric 'Queries' and limit 'Queries per day'", `quota_limit_value: "0"`. The same happened for /de/tageskarte/, /de/lexikon/der-narr-tarot-lexikon/ and /de/ratgeber/karten/der-narr-tarot-liebe/. 4 calls in total. — [PSI API](https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://4mytarot.com/de/&strategy=mobile)
- **[Verified] Assets referenced by the live `/de/` HTML (live gzip transfer, with raw size from dist):**

  | Asset | Gzip (live) | Raw |
  |---|---|---|
  | `index-C3jkK-9Y.js` | 180.7 KB | 632 KB |
  | `de-CpH4M4_o.js` (modulepreload, language strings) | 140.4 KB | 484 KB |
  | `supabase-vendor` | 44.7 KB | 173 KB |
  | `react-vendor` | 53.1 KB | 163 KB |
  | `index.css` | 26.1 KB | 181 KB |

  All are served with `immutable` caching. Also loaded: `gtm.js?id=GTM-MPJ2DFT3` and `gtag/js?id=G-FMWJC513L1`, and Google Fonts CSS loaded non-blocking (`media=print onload`). Home HTML: 192 KB raw / 27.7 KB gz. — [curl /assets/](https://4mytarot.com/assets/index-C3jkK-9Y.js)
- CWV "good" thresholds at the 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. — [web.dev Web Vitals](https://web.dev/articles/vitals)
- Existing lab data (not mine): Lighthouse mobile performance 0.28 (home) to 0.62 (lexicon) live; LCP 3.0–10.7 s; home CLS 0.194. — [SEO-REPORT-2026-11.md](i:/4mytarot/docs/seo/SEO-REPORT-2026-11.md)

### Inferences
- **[Inferred, Medium for ranking, not an indexing cause]** CWV is a ranking signal, not an indexing gate, so it cannot explain the 463/4.6K ratio. A site with near-zero traffic very likely has **no CrUX data** at all, so Google would rank it without field CWV.
  - **Fixes, all with no visible change:**
    - Split the 484 KB `de-*.js` locale bundle per route/namespace (lazy-load i18n namespaces). It is modulepreloaded on every page.
    - Defer `supabase-vendor` until a feature needs auth or data, since snapshot pages do not need it to paint.
    - Remove the duplicate GA (gtag plus GTM), as already flagged in decision 4.
    - Enable Brotli in nginx (`brotli on`, if the module exists in the Coolify image).
- **Action to get the numbers:** create a free API key in Google Cloud and re-run PSI on the same 4 URLs. Or run pagespeed.web.dev by hand, and check Search Console → Core Web Vitals.

### Gaps
- No PSI lab numbers and no CrUX field data (URL- or origin-level) for 2026-11-19. Nothing here should be read as a CWV pass or fail.

## Q5. Internal linking depth and orphan risk for the German money pages

### Takeaway
No German page is deeper than 2 clicks from `/de/`, and none is an orphan. That depends almost entirely on the footer-linked HTML sitemap `/de/seitenuebersicht/`, which has 540 links. **The raw HTML of the home page and the header nav do not link to `/de/tageskarte/`, `/de/ja-nein-tarot/`, `/de/horoskope/`, `/de/sternzeichen/`, `/de/rauhnaechte/` or `/de/tarot-jahreskarte/`.** The two seasonal pages have 3 and 5 linking pages out of 539 German pages.

### Cited Findings
- **[Verified] Inbound internal links**, counted as distinct German pages whose raw HTML links to the target. Measured on the committed dist (539 DE snapshots).

  | Target | Linking pages | Where the links are | Path |
  |---|---|---|---|
  | `/de/lexikon/` | 538 | footer 538 | |
  | `/de/legung/` | 538 | header 538 | |
  | `/de/tarot-legen-online-kostenlos/` | 538 | footer only | |
  | `/de/ja-nein-tarot/` | 90 | 0 in header or footer | depth 2, via /de/legung/ |
  | `/de/tageskarte/` | 89 | 0 in header or footer; 78 of the 89 are lexikon card pages | depth 2, via /de/erste-karte/ |
  | `/de/horoskope/` | 88 | 0 in header or footer | |
  | `/de/tarot-jahreskarte/` | **5** | /de/legung/, /de/rauhnaechte/, /de/seitenuebersicht/, /de/tageskarte/, /de/tarotkarten/grosse-arkana/ | |
  | `/de/rauhnaechte/` | **3** | /de/legung/, /de/seitenuebersicht/, /de/tageskarte/ | |

  — computed from [dist/de/](i:/4mytarot/dist/de)
- **[Verified] The `/de/` home raw HTML has 37 unique internal links.** They include /de/legung/, /de/erste-karte/, 8 lexikon cards, /de/lexikon/, 4 ratgeber articles, legal pages and /de/seitenuebersicht/. They do **not** include /de/tageskarte/, /de/ja-nein-tarot/, /de/horoskope/, /de/sternzeichen/, /de/chinesisches-horoskop/, /de/rauhnaechte/ or /de/tarot-jahreskarte/. — [dist/de/index.html](i:/4mytarot/dist/de/index.html); live GB body has the same 60 `<a>` count
- **[Verified] The header contains a Radix `NavigationMenu`** (`nav aria-label="Main"`). Its dropdown items are absent from the snapshot HTML. Only `/de/` and `/de/legung/` appear inside `<header>` on all 538 pages. — computed from dist
- **[Verified] Click depth (BFS over raw `<a href>` from /de/):** depth 0 = 1 page, depth 1 = 35, depth 2 = 503, unreachable = 0. — computed from dist
- Google rule: Google "can generally only crawl your link if it's an `<a>` HTML element with an `href` attribute". It "can't reliably extract URLs from `<a>` elements that don't have an `href` attribute or other tags that perform as links because of script events". JS-inserted `<a href>` links are crawlable once rendered. — [Google: crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)

### Inferences
- **[Inferred, Medium–High for ranking the money pages]** Depth is fine for discovery, but internal PageRank for the commercial German tools is weak. They get links mainly from a 540-link HTML sitemap and from templated cards, not from the home page or global nav. The nav dropdown links render only after a hover or click, so even rendered HTML probably lacks them. This is unverified for rendered HTML; check it in URL Inspection → "View crawled page".
  - **Fix within the no-UI-change rule:**
    - (a) Render the NavigationMenu submenu links in the DOM at load, visually hidden until hover. Radix has `forceMount` on `NavigationMenu.Content`, so the look stays the same while `<a href>` exists in the snapshot.
    - (b) Add a plain-text link row to the existing footer for Tageskarte, Ja-Nein-Tarot, Horoskope, Sternzeichen, Rauhnächte 2026/27 and Tarot-Jahreskarte 2027. This follows the "below-content sections" pattern allowed by the client.
    - (c) Add contextual links to `/de/rauhnaechte/` and `/de/tarot-jahreskarte/` from the 78 lexikon card pages, which already link to /de/tageskarte/, and from /de/horoskope/ and the home page's below-content section.
- **[Inferred]** Home page link equity goes to 8 lexikon cards and 4 ratgeber articles rather than to the tool pages people search for ("tageskarte", "ja nein tarot").

### Gaps
- I did not render pages in a headless browser, so I cannot say which nav links appear after JS execution without interaction.
- External backlinks: not measured.

## Q6. Raw-HTML signals that may look spammy or low-trust

### Takeaway
I saw **no hidden-text, cloaking or keyword-stuffing patterns** in raw HTML. GB and BR content is identical, and there is 1 `display:none`, 2 `sr-only` and 1 `visibility:hidden` per article, which is normal UI. There is no ad markup in the sampled snapshots, and no age gate or interstitial in raw HTML. Titles are mostly natural. The real trust problems are freshness (titles and body dated 5 Nov on "today" pages, and "Horoskope 2026" on the hub) and the absence of author and method signals, which earlier reports already noted.

### Cited Findings
- **[Verified] Hidden-element markers in `/de/ratgeber/karten/der-narr-tarot-liebe/`:** 1× `display: none`, 2× `sr-only`, 1× `visibility: hidden`, 1× `aria-hidden="true"`. That is UI scale, not text hiding. — [dist file](i:/4mytarot/dist/de/ratgeber/karten/der-narr-tarot-liebe/index.html)
- **[Verified] No ad markup** (`adsbygoogle`, `googlesyndication`, `ad-` / `ads` / `advert` / `sponsor` classes) and no age-gate wording ("18 Jahre", "volljährig", "Altersbest…") in the raw HTML of /de/tageskarte/, /de/horoskope/heute/widder/ or /de/tarot-legen-online-kostenlos/. Ad tags are admin-defined (`/de/admin/ad-tags`) and could be injected client-side; I did not check that. — curl GB bodies
- **[Verified] German titles (539):**
  - 103 are longer than 65 characters.
  - Only 2 repeat a word ("Tarot für Anfänger: Tarot lernen…", "Was bringt Tarot? … Kartenlegen …").
  - Only 7 contain "kostenlos" or "gratis".
  - Repetition-style keyword stuffing is not present.

  — computed from dist
- **[Verified] Boilerplate** (nav, footer, cookie text and so on) is 13–18% of visible words on card articles (Q3 table). That is low.
- **[Verified] Stale or contradictory dates:**
  - daily horoscopes show "5. November 2026" (de), "November 5, 2026" (en) and "4 Kasım 2026" (tr, local dist)
  - the hub title is "Horoskope 2026"
  - their sitemap lastmod says 2026-11-19 / 16

  — [curl](https://4mytarot.com/de/horoskope/)
- **[Verified] Structured data present:** Organization (with PostalAddress and ContactPoint) and WebSite on most templates; Article and ImageObject on lexikon and card articles; FAQPage on ja-nein and year-card; FAQPage and HowTo on the kostenlos landing page. No Person author is present. — curl GB bodies

### Inferences
- **[Inferred, High]** A page whose title promises "heute" but shows a 2-week-old date is a direct low-quality and freshness signal for the 72 daily URLs, and it trains Google that the dated templates are unreliable. **Fix:** restart the nightly rebuild-and-commit (`rebuild.yml`), plus Coolify redeploy on commit. Add a monitor that fails if `/de/horoskope/heute/widder/` lacks today's date.
- **[Inferred, Low]** HowTo markup on the landing page brings no rich result. It is harmless, so leave it.

### Gaps
- Client-side ad injection, interstitials after JS, and the cookie-banner share of the mobile viewport after render were not measured. That needs a rendered screenshot.

## Q7. Synthesis: severity-ranked technical findings (new or with new evidence)

### Takeaway
Googlebot gets a technically correct site. The index gap is driven by (1) a frozen deploy and an outdated backend that publish stale "today" content and false sitemap dates and hide the newest pages, (2) weak internal prominence of the money pages, and (3) a large set of low-differentiation programmatic pages competing for Google's limited quality budget on a site with no authority. None of these is a crawl block.

### Cited Findings
1. **High, Verified.** Live content frozen at the 2026-11-05 build (`Last-Modified: Thu, 05 Nov 2026` on all HTML; "5. November 2026" in daily titles).
   - **Fix:** restore the nightly rebuild, commit and deploy chain, and add a date assertion check.
   - — [curl](https://4mytarot.com/de/horoskope/heute/widder/)
2. **High, Verified.** Sitemap lastmod is not truthful: 432 horoscope URLs show 11-16 / 11-19 against Nov-5 content, 1,804 articles show 2026-02-14, and the index children always show today. Google uses lastmod only if "consistently and verifiably" accurate.
   - **Fix:** lastmod from real content timestamps, deploy the newer sitemap function, and the index child lastmod = max of the child.
   - — [sitemap-astro.xml](https://4mytarot.com/sitemap-astro.xml); [Google](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
3. **High (seasonal), Verified.** 7 live indexable pages are missing from the sitemaps (Rauhnächte, plus the year card ×6), with only 3 and 5 internal referrers in German.
   - **Fix:** deploy the current sitemap function, add the footer and contextual links (Q5), and request indexing for /de/rauhnaechte/ and /de/tarot-jahreskarte/ in Search Console.
   - — computed from the live sitemaps and dist
4. **Medium–High, Verified (raw) / Inferred (rendered).** Money pages (Tageskarte, Ja-Nein, Horoskope, Sternzeichen) are absent from the home page and header in raw HTML; nav dropdown links are not in the DOM.
   - **Fix:** Radix `forceMount` for nav content plus a footer link row.
   - — [dist/de/index.html](i:/4mytarot/dist/de/index.html); [Google crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)
5. **Medium, Inferred.** 1,872 card×area pages (unique text, identical skeleton, commodity topic) plus 432 short horoscope pages on a low-authority domain are likely candidates for "Crawled/Discovered – currently not indexed".
   - **Fix:** pull the Search Console Pages export per template and noindex or consolidate the zero-impression language × template groups. Do not add new matrices.
   - — Q3 metrics; [Page indexing help](https://support.google.com/webmasters/answer/7440203)
6. **Medium, Verified (proxy) / Not measured (CWV).** About 419 KB gz of JS on every page, including a 140 KB gz locale bundle and duplicate GA.
   - **Fix:** lazy i18n namespaces, defer Supabase, single GA, Brotli. Measure with a keyed PSI.
   - — Q4
7. **Low, Verified.** Deployed nginx lags the repo: `/index.html` returns a 200 shell and HSTS and nosniff are missing.
   - **Fix:** apply `deploy/coolify-nginx.conf` after `nginx -t`.
   - — [curl /index.html](https://4mytarot.com/index.html)
8. **Low, Verified.** Pre-i18n `/lexikon/<slug>` → 301 → 404 chain.
   - **Fix:** 301 `/lexikon/(.*)` to `/de/lexikon/$1/`, after checking Search Console 404s.
   - — [curl](https://4mytarot.com/lexikon/der-narr/)
9. **Low, Verified.** URL language leaks: 390 `-tarot-lexikon` non-DE slugs, 50 German ratgeber slugs in other languages, 71 Turkish slugs with German transliteration.
   - **Fix:** leave as is now; rename only alongside rebuilds, with 301s.
   - — [Google URL structure](https://developers.google.com/search/docs/crawling-indexing/url-structure)
10. **Low, Verified.** Uppercase variants 404 for bots and give a 200 shell for users. The 404 template carries a self canonical.
    - **Fix:** optional lowercase 301 in nginx, and drop the canonical on 404.
    - — [curl /DE/](https://4mytarot.com/DE/)
11. **OK, Verified, no action:**
    - root 301 → /de/ (not language-negotiated, matching x-default)
    - www → apex in one hop
    - query and `index.html` variants canonicalise
    - hreflang complete and self-referencing
    - robots.txt blocks nothing indexable
    - GB and BR bodies identical
    - HTTP/2 available
    - TTFB about 0.6–0.9 s from a distant vantage point

### Inferences
- **[Inferred]** Expected effect order: fixes 1–3 restore trust in freshness signals and expose the seasonal pages in time for December. Fix 4 strengthens the pages most likely to earn clicks. Fix 5 is the main lever on the indexed ratio, but it needs Search Console data first. Technical work alone will not create demand or authority. The SEO report already says this, and nothing here contradicts it.

### Gaps
- No Search Console access, so I could not attribute the ~4.1K non-indexed URLs to a reason (Crawled vs Discovered vs Duplicate), list the ~1,400 known URLs outside the sitemaps, or read Crawl Stats.
- No CWV numbers (PSI keyless quota is 0).
- No rendered-DOM check of the navigation.
- Live vs dist identity was confirmed by size only for 29 pages (most within 1–80 bytes). Link counts come from the repo dist.
