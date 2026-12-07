# 4mytarot.com: competitor, gap and keyword research (German market first)

> **Corrections after review (2026-11-04), these override the text below:**
> - **Soft 404s (section 2, item 1; section 7, step 1):** the test used a normal browser user agent. Googlebot and other listed crawlers get a real `404` with `noindex` on the same URLs, checked live. Only other visitors get the `200` shell, so this is low priority, not a blocker.
> - **Year card, `/llms.txt` and the 2026 hub title (section 1.3, section 2 items 2-3):** this describes the live site. All are fixed in the undeployed build.
> - **`lastmod` (section 2, item 5):** fixed in the undeployed sitemap function.
> - **Year card method:** `src/utils/yearCard.ts` adds day + month + the year, then reduces to 22 or below, and the page states this.
> - **Jahreshoroskop 2027:** not built. It needs transits checked against a real ephemeris first.
>

Research date: 2026-11-04. Existing notes in `docs/seo/KEYWORDS-AND-BACKLINKS.md` were read and are not repeated, except where new evidence changes them.

## 0. How to read this report

**Metrics.** Search volume, KD, CPC, backlink counts, DA and ranking positions: **not available** for every keyword and site in this report. No paid SEO tool was used. Nothing here should be read as a position or a demand figure.

**Evidence labels**
- **[Verified]**: I fetched the page or file on 2026-11-04 and saw this.
- **[Observed]**: a search-tool or autocomplete observation, with query and date. It is not a Google ranking.
- **[Inferred]**: my judgement from the evidence.

**Limitations**
- **No real Google SERP was seen.**
  - The WebSearch tool is US-based and returned many spam and aggregator results.
  - A direct Google fetch returned an error notice.
  - DuckDuckGo returned a bot check, which I did not try to pass.
  - Bing returned "no results".
  - So "competitor" means "appeared in the search tool for a German query, and/or is typed as a brand in Google autocomplete, and has dedicated pages on the topic". It does not mean "ranks on page 1 in CH/DE".
- **Search mode deviation.** The brief asked for standard mode. Three searches ran in extended mode by mistake (marked "ext." in section 1). Most competitor discovery comes from those three, because the standard-mode results for the eight brief queries were mostly noise.
- **Autocomplete** came from Google's suggest endpoint (`hl=de`, `gl=ch` or `gl=de`). It shows what people type, not how many.
- **Word counts are rough.** They are visible words in raw HTML with scripts removed, *including* navigation and footer, and they miss JS-rendered text. Use them to compare orders of magnitude only.
- **WebFetch answers are summaries** from a small model, so page descriptions may miss details. The fetch of Google's spam policies returned truncated quotes.
- **Competitor sitemap counts** are URLs parsed on the day. They can include non-German URLs and do not show indexing. Not parsed:
  - no URLs obtained: tarot-treff.de, schicksal.com, zukunftsblick.de
  - fetch failed: madame-lenormand.de, tarot-rob.de, tarotpolis.com
- **Own coverage check is by URL pattern only.** A section inside an existing page would not be detected.
- **Working files.** The brief said to write only to this report, but I also created helper scripts and raw data in the scratchpad and temp files in `/tmp` (`locs.txt`, `p.html`, `l.html`, `a.html`). I also overwrote a `/tmp/c.html` that already existed and that I did not create. No repo files were changed.

---

## 1. Competitors

### 1.1 Competitor list and where each was observed

Query dates are all 2026-11-04. "AC" means a brand term seen in autocomplete.

| # | Site | Type (from pages seen) | Observed on | Sitemap URLs |
|---|---|---|---|---|
| 1 | [soultarot.de](https://www.soultarot.de/) | Tool portal. Operated by Honeygoat GmbH, Reinach (Switzerland) per its page footer, so a **Swiss direct competitor**. Ads, ad-free membership, premium decks, shop | ext. "Tarot online kostenlos Karten legen Deutsch…"; ext. "Tarot Geburtskarte Jahreskarte berechnen…" | 1,376 |
| 2 | [astrolantis.de](https://www.astrolantis.de/) | Free content funnelling to paid phone readings (1,69 €/min shown) | ext. "Tarot online…"; ext. "Jahreshoroskop 2027…"; AC "engelkarten astrolantis", "orakel kostenlos astrolantis" | 1,662 |
| 3 | [astrowoche.de](https://www.astrowoche.de/) | Large publisher-style astrology site | AC "horoskop 2027 astrowoche", "astrowoche chinesisches horoskop 2027" | 27,185 |
| 4 | [tarot-secret.com](https://tarot-secret.com/) | Tarot content, app, shop | ext. "Tarot Geburtskarte Jahreskarte…"; AC "tarot secret 3 karten ziehen", "tarot secret liebt er mich" | 622 |
| 5 | [wahrheitskugel.de](https://www.wahrheitskugel.de/tarot.html) | Tool portal, 20+ spreads | ext. "Tarot online…" | 286 |
| 6 | [tarot-treff.de](https://www.tarot-treff.de/tarot-jahreskarte.php) | Small calculator site, Amazon affiliate links | ext. "Tarot Geburtskarte Jahreskarte…" | not parsed |
| 7 | [kartenlegen-sofort.de](https://www.kartenlegen-sofort.de/) | Tool portal, 50+ spreads across decks | ext. "Tarot online…" | 72 |
| 8 | [tarot.de](https://tarot.de/kartenlegen/liebestarot/) | Tarot tools and two 78-card lexicons | ext. "Tarot online…" | 190 |
| 9 | [astrolymp.de](https://www.astrolymp.de/tarot/) | Tools, content, phone-consultation signals | ext. "Tarot online…"; AC "tarot keltisches kreuz astrolymp" | 1,598 |
| 10 | [desired.de](https://www.desired.de/astrologie/tarotkarten-bedeutung-die-78-karten-im-ueberblick--01K2YSEQNFFBD2428WCMQJFRP3) | Lifestyle publisher | Standard "tarot bedeutung karten", "tageskarte tarot kostenlos", "chinesisches horoskop 2027" | not checked |

**Also seen, not profiled**
- [tarotlesen.de](https://tarotlesen.de/tarot-legen/): 2,027 URLs, mostly programmatic (karten 781, kompatibilitaet 661, horoskop 565). It is the closest structural analogue to 4mytarot.
- [wahrsager.de](https://www.wahrsager.de/tarot/tageslegung), [astraly.de](https://astraly.de/tarot), [madame-lenormand.de](https://www.madame-lenormand.de/tarot-orakel-kostenlos-online/)
- Year horoscope results: [maedchen.de](https://www.maedchen.de/jahreshoroskop/2027), [kosmosgenie.de](https://kosmosgenie.de/jahreshoroskop-2027)
- Year-card calculators: [birthcodex.com](https://www.birthcodex.com/tarot-geburtskarte), [arcanacalculator.com](https://arcanacalculator.com/year-card-calculator)

**Swiss astrology brands**
- [astroschmid.ch](https://www.astroschmid.ch/): 1,812 URLs. AC "aszendent berechnen astroschmid".
- [horoskop-paradies.ch](https://www.horoskop-paradies.ch/): 544 URLs. AC "mondzeichen berechnen horoskop paradies".
- [astro.com](https://www.astro.com/horoscope) (Astrodienst): over 150,000 URLs in sitemaps.

**Other brand terms in autocomplete, not investigated:** zukunftsblick, tarotpolis, "rob" ("tarot rob", "liebestarot rob"; I could not resolve this one, and `tarot-rob.de` failed to connect), brigitte, annabelle, madame etoile, monica kissling.

**What the eight brief queries returned in standard mode [Observed].** Mostly noise, with few of the expected portals:
- "tarot karten legen kostenlos": miniwebtool, jenova.ai and AI-tool aggregators
- "ja nein tarot kostenlos": moge.ai, similarlabs and aggregators
- "liebestarot kostenlos": no German portal at all
- "kartenlegen schweiz": [local.ch](https://www.local.ch/de/q/zentralschweiz-region/kartenlegen), [search.ch](https://search.ch/tel/-/kartenlegen), [ausbildung-weiterbildung.ch](https://www.ausbildung-weiterbildung.ch/tarot-info.aspx), superprof

So none of these results can be used to judge how competitive a query is.

### 1.2 Page architecture of ranking-candidate pages [Verified fetch]

| Page | Rough words | Structure and tools | Author / E-E-A-T | Freshness |
|---|---|---|---|---|
| [tarot-treff: Jahreskarte](https://www.tarot-treff.de/tarot-jahreskarte.php) | ~560 | Manual method, then an automatic calculator showing each step, then **22 linked per-card result pages** (`tarot-jahr0.php`…). Separate [couples variant](https://www.tarot-treff.de/tarot-jahreskarte2.php). No JSON-LD | No author. Entertainment disclaimer, affiliate disclosure | **Title already says 2027.** No update stamp |
| [tarot-secret: Jahreskarte](https://tarot-secret.com/tarot-jahreskarte/) | ~950 | Method, day/week/month/year comparison, how to use, reflection questions, 3-question FAQ, upsell to "Claire". **No calculator found**, though the title promises one in the meta description. Article schema | Schema author is "admin". "Claire" is not stated to be human or AI | Modified 2026-09-22 |
| [soultarot: Rauhnächte](https://www.soultarot.de/rauhnaechte/) | not measured | **One-card-per-night tool** saved in the browser, 12-night table with dates, months and questions, 13-wishes ritual, origins, FAQ, email daily card | No byline. Company named. Entertainment disclaimer | Title says 2026/2027 |
| [soultarot: Rechner hub](https://www.soultarot.de/rechner/) and [Geburtskarte](https://www.soultarot.de/rechner/tarot-geburtskarte-berechnen/) | ~1,700 / ~1,400 | Hub of numerology, tarot, power animal, astrology, angel, rune and oracle calculators. Birth-card calculator with 22-card overview. FAQ schema | Schema author `ballmerchristoph` | Modified 2026-06 |
| [astrolantis: Legesysteme](https://www.astrolantis.de/tarot-legesysteme/) | ~2,300 | **Question-led** ("Liebes-Tarot", "Ex-Tarot"), comparison of spreads, 20 classic spreads, how to ask, how many cards, interpretation, FAQ, phone upsell | No person named | Published 2026-08-17 per schema |
| [astrolantis: Jahreshoroskop 2027](https://www.astrolantis.de/horoskop-gratis/jahreshoroskop/2027/) and [Widder](https://www.astrolantis.de/horoskop-gratis/jahreshoroskop/2027/widder/) | ~1,100 of teasers / ~8,000 raw | Hub with 12 teasers and 12 sign pages: year compass, love, career and money, development, first and second half of the year, "zum Mitnehmen". Paid phone funnel | Credited to "AstroTrend-Redaktion". **States a method:** NASA/JPL ephemerides | Validity dates shown, no update date |
| [astrowoche: Chin. Horoskop 2027 Ratte](https://www.astrowoche.de/chinesisches-horoskop-2027-ratte-65417.html) | ~810 | One page per animal: love, career and money, health, mantra | Article schema, no named author found | **Published 2026-10-27** |
| [tarot.de: Liebestarot](https://tarot.de/kartenlegen/liebestarot/) | ~1,230 | Card widget, love in tarot, which questions work and which do not, interpretation, combinations | No person named | Modified 2023-03 |
| [wahrheitskugel: Liebestarot](https://www.wahrheitskugel.de/liebestarot.html) | ~1,330 | Love day card, then spreads grouped by situation: relationships, singles, yes/no, "passen wir zusammen", "wie geht es weiter" | Organisation only | None |
| [desired: 78 Karten](https://www.desired.de/astrologie/tarotkarten-bedeutung-die-78-karten-im-ueberblick--01K2YSEQNFFBD2428WCMQJFRP3) | ~5,600 | **One long page for all 78 cards**, plus how-to | **Named author** (Marie-Luise Schmidt) | 2025-11-25 |

**Patterns**
- **[Verified]** Named human authors are rare in this niche. Of the pages above, only desired.de shows a clear one. Most show a company or an "editorial team".
- **[Verified]** Astrolantis's method statement and Astrolymp's [KI-Transparenz page](https://www.astrolymp.de/ki-transparenz/) show that some competitors have started explaining how content is produced.
- **[Inferred]** A true named editor, a methodology page and an AI disclosure would be a cheap way to stand out, and invisible to the client's UI constraint if placed on existing "about" pages. Do not invent credentials or people.
- **[Inferred]** Phone-line funnels are common among competitors. A Swiss site with no premium-rate line has a credible positioning angle.

### 1.3 How 4mytarot compares today [Verified, raw HTML]

- Comparable page lengths: `/de/ja-nein-tarot/` ~880, `/de/tageskarte/` ~930, `/de/tarot-legen-online-kostenlos/` ~560, `/de/chinesisches-horoskop/` ~950, `/de/mondzeichen/` ~560.
- No author or date schema on these tool pages.
- **Title and content mismatch:** [/de/chinesisches-horoskop/](https://4mytarot.com/de/chinesisches-horoskop/) has the title "Chinesisches Horoskop 2027", but the H2 reads "2026 – Jahr des/der Pferd", with a template grammar slip, and the long section is about 2026. "6. Februar 2027" appears in the text. The local working tree has uncommitted changes to the Chinese zodiac content, so this may already be in progress.
- **Title promises a calculator:** [/de/mondzeichen/](https://4mytarot.com/de/mondzeichen/) is titled "Mondzeichen berechnen", but its raw HTML shows no form or input, and it directs users to a reading. A JS-rendered tool cannot be ruled out, but none was seen.
- [/de/horoskope/](https://4mytarot.com/de/horoskope/) title still says "Horoskope 2026".

---

## 2. Technical findings that affect what to build

These go beyond the brief, but they determine whether new pages can work.

1. **Unknown URLs return HTTP 200 with the homepage shell [Verified].** `/de/thispagedoesnotexist/` and `/de/ratgeber/karten/nonexistent-x/` both return 200. The shell tested at `/de/thispagedoesnotexist/` has a generic site title ("4mytarot.com – Tarot Karten legen & Astrologie Online") and no canonical (5,810 bytes). This is a soft-404 pattern. JS may change the page afterwards, which I did not test. **[Inferred]** It could waste crawl and contribute to the low indexed share. Worth checking against Search Console's soft-404 report.
2. **The year card calculator is not live as a prerendered page [Verified].** `/de/tarot-jahreskarte/` returned the same 5,810-byte shell as the nonexistent URL, and it is in none of the four sitemaps. The route exists locally at `src/App.tsx:176`. It needs prerendering and a sitemap entry on deploy, or it has no indexable content in raw HTML.
3. **`/llms.txt` is not live [Verified].** The live URL returns the HTML shell. `public/llms.txt` is untracked locally. See section 6: low priority for Google.
4. **Sitemap count vs Search Console [Verified count, Inferred meaning].** The four sitemaps hold **3,222 URLs**: main 306, lexikon 468, astro 576, articles 1,872. That is 537 per language. Search Console's ~4.6K known URLs therefore includes about 1,400 URLs outside the sitemaps, whose nature I could not determine from here. Finding 1 might be one source. Export them from Search Console to check.
5. **Stale `lastmod` values to check [Verified values].** 1,804 of 1,872 article URLs show `2026-02-14`. The memory and commit history mention an October content rewrite. If those pages really changed in October, the dates are out of step. I did not compare page contents.

---

## 3. Content gaps

**4mytarot URL check [Verified].** A pattern search across all four sitemaps found **zero `/de/` URLs** matching: rauhn, jahreskarte, geburtskarte, monatskarte, liebestarot, keltisch, legesystem, lenormand, kipper, engel, rune, pendel, numerolog, lebenszahl, krafttier, 2027, mondkalender, aszendent, geburtshoroskop, monatshoroskop, jahreshoroskop.

Existing horoscope types are only: heute, woche, liebe, karriere, finanzen, gesundheit.

The fit column is **[Inferred]**.

| Gap | Competitor pages [Verified in sitemaps or fetched] | Fit for 4mytarot |
|---|---|---|
| **Rauhnächte 2026/27** | [soultarot](https://www.soultarot.de/rauhnaechte/), [astrolymp](https://www.astrolymp.de/die-rauhnaechte/), [astrowoche](https://www.astrowoche.de/rauhnaechte-bedeutung-datum-und-rituale-36496.html) | **High.** Time-critical, card-draw mechanic already exists |
| **Jahreshoroskop 2027** (hub + 12) | [astrolantis](https://www.astrolantis.de/horoskop-gratis/jahreshoroskop/2027/), [astrowoche Widder](https://www.astrowoche.de/jahreshoroskop-2027-widder-65359.html), [tarotlesen Fische](https://tarotlesen.de/horoskop/fische/2027/), [maedchen](https://www.maedchen.de/jahreshoroskop/2027), [kosmosgenie](https://kosmosgenie.de/jahreshoroskop-2027) | **High** demand signal, strong competition |
| **Liebeshoroskop 2027** | [astrowoche hub](https://www.astrowoche.de/das-liebeshoroskop-2027-fuer-alle-12-sternzeichen-65322.html) + 12 | Medium. Build as a section of the year page first |
| **Chinese horoscope 2027 per animal** | [astrowoche Ratte](https://www.astrowoche.de/chinesisches-horoskop-2027-ratte-65417.html), published 2026-10-27 | **High.** `/de/chinesische-sternzeichen/<animal>/` already exists |
| **Tarot Geburtskarte / Lebenskarte** | [soultarot](https://www.soultarot.de/rechner/tarot-geburtskarte-berechnen/), [birthcodex](https://www.birthcodex.com/tarot-geburtskarte), [wahrheitskugel Persönlichkeitskarte](https://www.wahrheitskugel.de/tarot/persoenlichkeitskarte.html) | **High.** Shares the year card logic |
| **Year card result pages (22)** | [tarot-treff](https://www.tarot-treff.de/tarot-jahreskarte.php) has 22 linked pages | High. Matches "tarot jahreskarte 9/16/18/19" queries |
| **Monatskarte** | [tarot-secret](https://tarot-secret.com/tarot-monatskarte/), [wahrheitskugel Monatslegung](https://www.wahrheitskugel.de/tarot/monatslegung.html) | Medium |
| **Rechner hub** | [soultarot](https://www.soultarot.de/rechner/) | Medium. Linkable collection, low effort once tools exist |
| **Legesysteme hub + Keltisches Kreuz** | [astrolantis](https://www.astrolantis.de/tarot-legesysteme/), [tarot.de](https://tarot.de/kartenlegen/keltisches-kreuz/), [tarot-secret](https://tarot-secret.com/das-keltische-kreuz-tarot/), [wahrsager](https://www.wahrsager.de/tarot/das-keltische-kreuz) | **High.** Evergreen and natural for this product |
| **Question-led love spreads** ("liebt er mich", "kommt er zurück") | [astrolantis](https://www.astrolantis.de/tarot-legesysteme/liebt-er-mich/), [soultarot](https://www.soultarot.de/orakel/liebt-er-mich-antwort/), [astrolymp](https://www.astrolymp.de/komme-ich-wieder-mit-meinem-ex-zusammen/) | Medium-high. Extends the known Liebestarot idea. Sensitive topic for vulnerable users, so write carefully |
| **Monatshoroskop** | [astrolantis](https://www.astrolantis.de/horoskop-gratis/monatshoroskop/), [astrolymp](https://www.astrolymp.de/monatshoroskop/), [astraly](https://astraly.de/monatshoroskop) | Medium. Adds 12 pages × 12 months, so high content burden and scaled-content care |
| **Mondkalender / Vollmond 2027** | [astrolantis](https://www.astrolantis.de/horoskop-gratis/mondkalender/), [astraly](https://astraly.de/mondkalender), [wahrsager](https://www.wahrsager.de/astrologie/mondphasen) | Medium-high. Factual, printable, and has a Swiss qualifier |
| **Aszendent / Geburtshoroskop** | [astrolymp](https://www.astrolymp.de/aszendent-rechner/), [astraly](https://astraly.de/aszendent-berechnen), [astrolantis](https://www.astrolantis.de/geburtshoroskop-kostenlos/), [astroschmid](https://www.astroschmid.ch/), [horoskop-paradies](https://www.horoskop-paradies.ch/aszendent-uebersicht) | Medium. Needs ephemeris and place data, and strong Swiss incumbents exist |
| **Lebenszahl / Numerologie** | [soultarot](https://www.soultarot.de/numerologie/jahreszahl-2026/), [astrolantis](https://www.astrolantis.de/magazin/numerologie/) | Medium. A small calculator is cheap |
| **Deck guide** | [tarot-secret](https://tarot-secret.com/tarot-decks/), [wahrheitskugel](https://www.wahrheitskugel.de/kartendecks.html), [astrolymp](https://www.astrolymp.de/welches-kartendeck-passt-zu-mir/) | Medium. Single guide, useful for links |
| **Asking good questions** | [wahrsager](https://www.wahrsager.de/tarot/tarot-fragen) | Medium. Single guide |
| **Other systems** (Lenormand, Kipper, Engelkarten, Runen, Pendel, Krafttiere, Engelszahlen) | Large sections at soultarot, astrolantis, tarot-secret | **Later.** Very large matrix, off-core for a low-authority site. A simple Pendel ja/nein tool is the exception |

---

## 4. Keyword candidates

All autocomplete observations: Google suggest, `hl=de`, 2026-11-04, `gl=ch` unless noted. **Volume, KD and CPC: not available for all rows.** Priority is my judgement **[Inferred]**, based on season, product fit and competition seen. It is not based on measured demand.

### Verified fact: Chinese year 2027

**[Verified]** 2027 is the **Fire Goat year (丁未, Dīng-wèi), starting 6 February 2027**. The next year, Earth Monkey, starts 26 January 2028.
- Sources: [Hong Kong Observatory 2027 conversion table](https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2027e.txt) ("year of the Goat", "2027/2/6 1st Lunar Month"); [Wikipedia correspondence table](https://en.wikipedia.org/wiki/Chinese_calendar_correspondence_table).
- People born 1 January to 5 February 2027 still belong to the Horse year. German sources vary between "Ziege" and "Schaf".
- Other sites give wrong dates. A search summary noted one listing 3 February, so copy needs to cite the correct date.

### Seasonal (act now)

| Keyword cluster (observed) | Intent | Target URL | Priority |
|---|---|---|---|
| tarot jahreskarte 2027, tarot jahreskarte berechnen (kostenlos), jahreskarte tarot rechner | Tool | `/de/tarot-jahreskarte/` (existing route, must go live) | **P1, now** |
| tarot jahreskarte 9 / 10 / 11 / 16 / 18 / 19, jahreskarte tarot 6 / 7 / 8 / 15 / 17 / 20 | Result meaning | Sections on the calculator page first, then `/de/tarot-jahreskarte/<card>/` (new) if the calculator gains traction | P1 for sections, P2 for pages |
| jahreshoroskop 2027 + all 12 signs, horoskop 2027 + sign, "… 2 dekade" variants | Informational | `/de/horoskope/2027/` + `/<sign>/` (new) | **P1, now** |
| chinesisches horoskop 2027 + all 12 animals, "welches tier" | Informational | Hub `/de/chinesisches-horoskop/` + section on `/de/chinesische-sternzeichen/<animal>/` (existing) | **P1, now** |
| jahr der ziege 2027 bedeutung, was bringt das jahr der feuerziege, wann beginnt das jahr der feuerziege, chinesisches neujahr 2027 datum, 2027 jahr der ziege farbe | Question | Section on the hub first, optionally `/de/chinesisches-horoskop/2027-feuerziege/` (new) | P1 |
| rauhnächte 2026 2027, rauhnächte tarotkarte ziehen, rauhnächte tarot legen, rauhnächte orakel online, rauhnächte anleitung, rauhnächte schweiz, rauhnächte 2026 termine | Tool + guide | `/de/rauhnaechte/` (new). Must be live well before 21–25 December | **P1, by end November** |
| tarot neujahrslegung, neujahrs tarot legen, tarot legesystem neujahr | Tool | Section on the Legesysteme hub or Rauhnächte page | P2 |
| mondkalender 2027 schweiz / zum ausdrucken / haare schneiden, vollmond 2027 schweiz, neumond 2027 schweiz, mondphasen 2027 schweiz | Reference | `/de/mondkalender/2027/` (new) | P2, Nov to Dec |
| liebeshoroskop 2027 + sign | Informational | Love section on the year sign pages | P2 |
| monatshoroskop november 2026, horoskop dezember 2026 + sign, horoskop januar 2027 + sign | Recurring | `/de/horoskope/monat/<sign>/` (new). Only if content can be genuinely distinct | P3 |

**Keyword traps [Observed]**
- Plain **"jahreskarte 2027"** is dominated by non-tarot suggestions: Wiener Linien, Europa-Park, Legoland, Phantasialand. Always use "tarot jahreskarte 2027". This is the same trap as the "tageskarte" / SBB note in the existing doc.
- "tarot 2027" mostly suggests English and product queries: journals, calendars, Cyberpunk 2027. It is not a useful target alone.

### Evergreen tools and guides

| Keyword cluster (observed) | Intent | Target URL | Priority |
|---|---|---|---|
| tarot geburtskarte berechnen, tarot geburtskarte bedeutung, lebenskarte tarot berechnen, tarot seelenkarte berechnen, tarot persönlichkeitskarte 4/5/7/8/10/11 | Tool | `/de/tarot-geburtskarte/` (new). Explain that the names differ by tradition | **P1** |
| keltisches kreuz tarot (kostenlos / online gratis / bedeutung / anleitung), kleines keltisches kreuz. Avoid plain "keltisches kreuz", which also means jewellery and tattoos | Tool + guide | `/de/legesysteme/keltisches-kreuz/` (new) | **P1** |
| legesysteme tarot, tarot legesysteme anfänger / 3 karten / 4 karten / 5 karten / pdf / beziehung / liebe single / zukunft | Guide hub | `/de/legesysteme/` (new) | **P1** |
| tarot 3 karten (ziehen / legung / kostenlos / bedeutung), tarot legen 3 karten anleitung | Tool + guide | `/de/legung/` (existing), `/de/legesysteme/3-karten/` (new) | P1 |
| liebestarot kostenlos liebt er mich, tarot liebt er mich (noch / wirklich / ja nein), kommt er zurück tarot kostenlos, tarot kommt mein ex zurück | Tool | Spreads under the known Liebestarot page. One page per real spread | P2 |
| tarot zukunft (liebe / legesystem / kostenlos), tarot nahe zukunft gratis, tarot zukunftslegung kostenlos | Tool | `/de/legesysteme/zukunft/` (new) | P2 |
| tarot fragen richtig formulieren, tarot fragen beispiele, gute tarot fragen, tarot fragen liebe | Guide | `/de/ratgeber/tarot-fragen/` (new) | P2 |
| tarot monatskarte (kostenlos / ziehen / berechnen) | Tool | `/de/tarot-monatskarte/` (new) or a mode on the calculator | P2 |
| tarot für sich selbst legen, tarot selbst legen, tarot legen anleitung | Guide | Extend `/de/ratgeber/erste-legung-tipps/` | P2 |
| tarot lernen (kostenlos / online / anfänger), tarot legen lernen | Guide | Extend `/de/ratgeber/tarot-fuer-anfaenger/` | P2 |
| tarot karten bedeutung liste / mit bilder / rider waite tarot bedeutung pdf, tarot legesysteme pdf | Reference, asset | `/de/lexikon/` (existing), printable PDF | P2. Also a link asset |
| welches tarot deck passt zu mir, welches tarot deck für anfänger, rider waite tarot deutsch | Guide | `/de/ratgeber/tarot-decks/` (new) | P3 |
| tarot karten reinigen, tarot deck reinigen, tarot karten richtig mischen | Guide | One practical guide | P3 |
| lebenszahl berechnen, numerologie rechner | Tool | `/de/rechner/lebenszahl/` (new) | P3 |
| pendel online ja nein, pendel online gratis | Tool | Simple tool linked from `/de/ja-nein-tarot/` | P3 |
| mondzeichen berechnen (schweiz / kostenlos / mit ort) | Tool | `/de/mondzeichen/`. Needs a real calculator, or the title should change | P2 |
| aszendent berechnen schweiz, aszendent berechnen geburtsort schweiz | Tool | `/de/aszendent/` (new). Needs ephemeris and Swiss place data | P3 |
| kartenlegen online gratis ki, tarot kostenlos ki, wahrsagen kostenlos mit ki | Tool | Only if truthful for the product. Requires honest disclosure | Check first |

**Observations on realism [Inferred]**
- For a site with near-zero organic traffic, head terms such as "tarot karten legen kostenlos" face established tools. Calculators, seasonal pages and spread-specific queries look like the better first wins.
- Swiss-qualified queries (`mondkalender 2027 schweiz`, `aszendent berechnen schweiz`, `rauhnächte schweiz`, `tarot kostenlos ch`) fit a Swiss operator. Note that soultarot is Swiss too.
- A Jahreskarte query does not have a single right answer, as explained next.

### Year card method: an implementation issue [Verified]

Competitors disagree on the calculation:
- [tarot-treff](https://www.tarot-treff.de/tarot-jahreskarte.php) adds all digits of the birth date and target year. Its example, 14.11.2027, gives 18, "Der Mond".
- [tarot-secret](https://tarot-secret.com/tarot-jahreskarte/) adds day + month + the digit sum of the year. Its example, 9 June 2026, gives 25 and then 7.
- Applying tarot-secret's formula to tarot-treff's date gives 14 + 11 + 11 = 36, then 9 (my arithmetic), which is a different card.
- The local `public/llms.txt` says 4mytarot uses day and month of birth. I did not review `src/utils/yearCard.ts`.

**[Inferred]** The page should state its method and explain why other sites can show a different card. That would answer a likely user question and add non-commodity value.

---

## 5. Backlink opportunities (list only; no outreach done)

The existing doc already lists Google Business Profile, local.ch, search.ch, help.ch, cylex, the client's own sites, guest articles and social profiles. Those are not repeated. Backlink counts and DA: **not available**.

### Types and verified sites

| Type | Site | What I verified | Realism [Inferred] |
|---|---|---|---|
| Regional business association | [KMU- und Gewerbeverband Kanton Solothurn](https://kgv-so.ch/mitglieder/einzelmitglieder/) | Member list by name and sector. Many entries have a "Webseite" link. Fees are on a separate page, not seen | **Good.** Selzach is in the canton. Join only if membership has real business value, not for the link |
| Regional chamber | [Solothurner Handelskammer (SOHK)](https://sohk.ch/) | Member profile URLs exist under `/ueber-uns/mitglieder/`. Whether they link out was not checked | Medium |
| Municipal directory | [Gemeinde Selzach: Gewerbe und Industrie](https://www.selzach.ch/gemeinde/wirtschaft/gewerbe.html/71) | Directory exists, filterable by sector. Entries lead to detail pages. Outbound links and listing process not stated | **Good** local trust signal. Contact the municipality to ask |
| Official register | [Zefix](https://www.zefix.ch/) | Site reachable | No link value. Use it to keep name and address consistent everywhere |
| Swiss business and startup media | [startupticker.ch](https://www.startupticker.ch/), [startups.ch](https://www.startups.ch/), [business.ch](https://www.business.ch/) | Sites reachable. Editorial and listing policy not checked | Low, unless there is real company news |
| Spiritual and lifestyle magazines | [Spirit Online](https://spirit-online.de/), [Sein.de](https://www.sein.de/), [Connection](https://connection.de/) | Sites reachable and on topic. Contribution policies not checked | Medium. Offer real expertise. Decline paid placements |
| Tarot publisher | [Königsfurt-Urania Verlag](https://www.koenigsfurt-urania.com/) (Kiel) | Publisher of tarot and oracle titles. Has press contacts and a section explaining decks | Low to medium. Possible editorial or review relationship |
| Astrology association | [Deutscher Astrologen-Verband](https://www.astrologenverband.de/) | Association with an intro, blog and events. Mentions a quality seal and professional pledge. No member directory shown. "Mediadaten und Werbung" is paid and **excluded** | Low for a commercial automated site. More useful as an accuracy reference |
| Education portal | [ausbildung-weiterbildung.ch tarot page](https://www.ausbildung-weiterbildung.ch/tarot-info.aspx) | Seen in search results for "kartenlegen schweiz". Direct script fetch returned 403 | Only relevant if real courses are offered |

### Link-worthy assets to build [Inferred]

These are the kinds of pages others might cite, and competitors already offer similar downloads:
- Year card calculator with a transparent method.
- Rauhnächte tool with a printable 12-night journal.
- Mondkalender 2027 Schweiz, printable. "zum ausdrucken" was observed in autocomplete.
- Tarot cheat sheet PDF. [Wahrheitskugel](https://www.wahrheitskugel.de/tarot.html) offers one.

### Could not verify, or do not use

- **Schweizer Astrologen-Bund (SAB):** third-party [portal pages](https://www.ausbildung-weiterbildung.ch/astrologe-astrologin-astrologie-ausbildung-astrologieschule/Anbieter/Solothurn) mention it, but I could not confirm its official domain. `astrologie.ch` failed with a TLS error, and `sab-astrologie.ch` failed to connect.
- **Failed to connect, so unverified:** astrologie-api.ch, esoterikforum.at, swissfirms.ch, agmuller.com, spielkartenmuseum.de, regiobranchen.ch, firmenwissen.ch, gewerbeselzach.ch, tarot-forum.de. This may be my environment, so it does not prove they do not exist.
- **Blocked by bot protection:** moneyhouse.ch, cylex-swiss.ch, tarotforum.net, alternativeto.net, toolify.ai, and local.ch's homepage.
- **Avoid:** [esoterikportal.de](https://www.esoterikportal.de/) redirects to a domain-for-sale page. Buying expired or for-sale domains for links risks Google's expired domain policy.
- **Directories for German addresses:** gelbeseiten.de and dasoertliche.de are reachable, but eligibility for a Swiss company was not checked.

---

## 6. Current Google guidance

Dates are from Google's [Latest updates changelog](https://developers.google.com/search/updates) unless noted. The fetch covered the first 100,000 of about 195,000 characters, and entries seen ran from 2026 to the latest, 26 October 2026.

| Topic | Guidance | Source | What it means here [Inferred] |
|---|---|---|---|
| **Scaled content abuse** | Many pages generated primarily to manipulate rankings, however they are made. Examples include generative AI pages with little value, and stitching content together without adding value | [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies) (quotes truncated by the fetch tool; read the original) | **Main risk.** The site has 1,872 card × area × language articles. Do not add more matrices. Build the year-card and sign pages only with distinct value. Ship German first and translate only what proves useful |
| **Query-variation pages** | Separate content for query variations "primarily to manipulate rankings or generative AI responses in Google Search violates" the policy. "a high quantity of pages doesn't make a website higher quality or more relevant to users" | [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), added 15 May 2026 | Prefer sections on one page over thin pages for "tarot jahreskarte 9" and similar until demand is proven |
| **AI content review** | "It is critical to manually factcheck and review all AI-generated content for accuracy and trustworthiness before publishing." This also applies to titles, meta descriptions, structured data and alt text | [Generative AI content guidance](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content), updated 1 Oct 2026 | Includes the mechanically generated SEO titles. Also fact-check 2027 transits: a search summary reported that two competitor pages disagree on Jupiter's 2027 sign ([kosmosgenie](https://kosmosgenie.de/blog/jahreshoroskop-2027), [potalastore](https://www.potalastore.com/blog/2027-horoscope-predictions/)). I did not verify either |
| **Commodity content** | Commodity content "is often based on common knowledge". "Focus on developing unique, expert-led content that provides value beyond common knowledge." There is no ideal page length and no need to chunk content | [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) | Card meanings are commodity. Calculators, method transparency, Swiss data and real worked examples are less so. Do not pad to match competitors' word counts |
| **FAQ rich results** | Retired: "This feature will no longer appear in Google Search starting May 7, 2026" (entry dated 8 May 2026). Documentation removed 15 June 2026: "no longer shown in Google Search results" | [Latest updates](https://developers.google.com/search/updates) | Do not plan FAQ sections for SERP display. Own pages have FAQPage and HowTo schema. It brings no FAQ rich result. Keep visible FAQs only where they help readers. HowTo status was not re-checked today |
| **AI Overviews and AI Mode** | "There are no additional requirements to appear in AI Overviews or AI Mode, nor other special optimizations necessary." No special schema. Traffic is included in the Search Console "Web" report. Controls: `nosnippet`, `data-nosnippet`, `max-snippet`, `noindex` | [AI features](https://developers.google.com/search/docs/appearance/ai-features) | Indexing and crawlable text remain the priority. Measure in the normal Performance report |
| **Spam policies and AI answers** | "Clarifying that spam policies apply to generative AI responses in Google Search" (15 May 2026) | [Latest updates](https://developers.google.com/search/updates) | No shortcut through AI-targeted pages |
| **llms.txt** | "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search." "Google Search itself doesn't use them." Note added 15 June 2026 | [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) | **No benefit in Google Search.** The local file is harmless if deployed, but not a priority. Keep expectations clear with the client |
| **llms.txt, staff comments** | Mueller answered "no" when asked if a Google-hosted llms.txt was an endorsement (reported 20 Jan 2026) | [SE Roundtable](https://www.seroundtable.com/google-does-not-endorse-llms-txt-40789.html). Seen only in search results, not fetched: [SEJ, "purely speculative"](https://www.searchenginejournal.com/google-says-llms-txt-is-purely-speculative-for-now/577576/) | Secondary source. The official guide above takes priority |
| **Other 2026 changes (titles only, details not read)** | "Back button hijacking" spam policy (13 Apr); site reputation policy update (28 Aug); preferred sources in AI features (27 May); Search generative AI control (21 Oct) | [Latest updates](https://developers.google.com/search/updates) | Check ad scripts for back-button behaviour. Read the site reputation update before any sponsored or guest publishing |

---

## 7. Suggested build order [Inferred]

Constraint: the client permits no visible redesign. New pages should reuse existing templates, which I read as compatible with the constraint but should be confirmed with the client.

**Before new content**
1. Resolve the soft-404 behaviour and identify the ~1,400 URLs outside the sitemaps.
2. Deploy `/de/tarot-jahreskarte/` prerendered and in the sitemap, with its method stated and "Tarot Jahreskarte 2027" in the title.

**November**
3. Fix the Chinese horoscope hub for 2027, and add a 2027 section to each of the 12 animal pages.
4. Build the Jahreshoroskop 2027 hub and 12 sign pages in German only, with transits checked against a real ephemeris and the method stated.
5. Build the Rauhnächte page and tool, live by the end of November.

**December to January**
6. Tarot Geburtskarte calculator, then a small Rechner hub.
7. Legesysteme hub, Keltisches Kreuz and 3-Karten pages.
8. Mondkalender 2027 Schweiz with a printable version.

**Then, based on Search Console evidence**
9. Love question spreads, Monatskarte, question guide, deck guide.

**Trust layer, any time**
- Add a real editor or author, if one truly exists.
- Add a methodology page and an AI disclosure if AI is used.

**Measure.** Filter Search Console by CH, DE and AT for these clusters, because this report contains no real demand data. Add a paid keyword tool or Google Keyword Planner export before committing to the larger items.
