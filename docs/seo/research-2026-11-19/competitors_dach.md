# DACH tarot competitors vs 4mytarot.com: SERP, authority and page-level gaps (as of 19 Nov 2026)

Scope note. This builds on `docs/seo/COMPETITOR-RESEARCH-2026-11.md` (4 Nov 2026) and `docs/seo/KEYWORDS-AND-BACKLINKS.md`, which it does not repeat. It adds SERP observations, free authority proxies and a page-level comparison. Research date: 2026-11-19. Raw files (SERP HTML, page HTML) are in the session scratchpad and are not durable.

**Methods and confidence labels used throughout**
- **[Brave-CH]**: Brave Search web results, fetched by curl with `country=ch&lang=de`, 2026-11-19. Brave runs its own index, so this is **not** Google. The result order was taken from the page's embedded data and can mix in video or discussion blocks. Confidence that it reflects Google CH page 1: **low to medium**. Six of the eight queries were fetched. Brave showed a captcha on queries 7 and 8 and on a retry, and I stopped there.
- **[DDG-CH]**: DuckDuckGo HTML (`kl=ch-de`, largely Bing-based), 2026-11-19. Only the first query ("tarot kostenlos") returned results. Every later request hit a "select all squares containing a duck" bot check, which I did not try to pass. Confidence: **low**.
- **[WS-std] / [WS-ext]**: the WebSearch tool in standard or extended mode. It is US-based, so confidence for DACH ranking is **low**.
- **Blocked, not used:** Mojeek returned a JS captcha, Startpage a proof-of-work challenge, Ecosia HTTP 403, and Google is not fetchable. **No Google SERP was observed.** No positions below are Google positions.
- **[AC]**: Google suggest endpoint (`client=firefox&hl=de&gl=ch`), 2026-11-19.
- **[Fetch]**: raw HTML fetched by curl and parsed by script. Word counts are visible text including navigation and footer, with JS-rendered text missed, so they show orders of magnitude only.
- **Volumes, keyword difficulty, backlink counts, DR/DA: not available** (no paid tool). None are stated or implied below.

---

## Q1. Which sites surface for the core German queries?

### Takeaway
On Brave-CH, the same small set of portals recurs on the tool queries: soultarot.de, tarot-secret.com, tarot.de, gotarot.de, wahrheitskugel.de, plus new international multilingual AI-tarot sites (tarotcards.io, tarotoo.com, tarotap.com, tarotime.net). "Tarot karten bedeutung" is dominated by women's/lifestyle publishers (Gala, Elle, Brigitte, Freundin). **4mytarot.com appeared in none of the SERP files captured.** Brave and WebSearch results for the seasonal queries were too thin to judge.

### Cited Findings
Order is as parsed from the result page, deduplicated by domain. It is not a verified position.

- **Q1 "tarot kostenlos" [Brave-CH]:** tarot-secret.com, soultarot.de, madame-lenormand.de, infoquelle.de, theastroscope.com, cardaluna.com, tarotcards.io, fliptarot.com, astrolantis.de (Legesysteme page), then YouTube — [Brave](https://search.brave.com/search?q=tarot+kostenlos&country=ch&lang=de)
- **Q1 "tarot kostenlos" [DDG-CH]:** gotarot.de, tarotoo.com/de, zukunftsblick.ch (Tarotdeutungen), tarotime.net/de, tarotcards.io/de, gotarot.de/tarot-orakel, infoquelle.de, tarotoo.com/de/tarot-kostenlos, zukunftsblick.ch/…/tagestarot, 7horoskop.de — [DDG HTML](https://html.duckduckgo.com/html/?q=tarot+kostenlos&kl=ch-de)
- **Q2 "tarot karten legen kostenlos" [Brave-CH]:** tarotap.com/de, soultarot.de, tarotoo.com/de/tarot-kostenlos, tarotcards.io/de, tarot-secret.com, gotarot.de, zukunftsblick.ch, tarot.de (Liebestarot page), astraly.de/tarot, tarot.cx, wahrheitskugel.de/tarot.html, madame-lenormand.de, kartenlegen-sofort.de, tarot-entdecken.de, astrolantis.de, marialine.de, astrolymp.de, wahrsager.de — [Brave](https://search.brave.com/search?q=tarot+karten+legen+kostenlos&country=ch&lang=de)
- **Q3 "tageskarte tarot" [Brave-CH]:**
  1. [tarot.de/kartenlegen/tarot-tageskarte/](https://tarot.de/kartenlegen/tarot-tageskarte/)
  2. [brigitte.de](https://www.brigitte.de/horoskop/tarot/tarot-tageskarte-ziehen---so-geht-s--10888990.html)
  3. [schicksal.com](https://www.schicksal.com/Esoterik/Tarot/Tageskarte)
  4. [soultarot](https://www.soultarot.de/raider-waite/tarot-legesysteme/tageskarte/)

  Then tarot-secret.com/tarot-tageskarte, zukunftsblick.ch tagestarot, theastroacademy.com, wahrheitskugel.de, tageskarte-tarot.de, gotarot.de, infoquelle.de, tarotap.com and others — [Brave](https://search.brave.com/search?q=tageskarte+tarot&country=ch&lang=de)
- **Q4 "ja nein tarot" [Brave-CH]:** soultarot.de took the first five URLs (home, /engel/, /orakel/pendel-orakel/, /orakel/ja-nein-orakel/, Legesysteme). Then deckaura.com, tarotcards.io/de/ja-nein-tarot, tarot-secret.com, tarotime.net, a YouTube short and four Reddit threads machine-translated to German (`?tl=de`) — [Brave](https://search.brave.com/search?q=ja+nein+tarot&country=ch&lang=de)
- **Q5 "tarot karten bedeutung" [Brave-CH]:**
  1. [gala.de](https://www.gala.de/lifestyle/horoskope/tarotkarten-bedeutung--ihr-guide-zu-den-78-karten-22446848.html), with its author page also listed
  2. darkforesttarotcards.com (a deck shop blog)
  3. tarotkarten-bedeutung.de
  4. elle.de, with author pages also listed

  Then meinspiel.de, brigitte.de, freundin.de, redforest.de, de.wikipedia.org, focus.de, viversum.de, cosmopolitan.de, tarot.cx, soultarot.de, tarot-online.com, einfachganzleben.de, astrolymp.de, desired.de — [Brave](https://search.brave.com/search?q=tarot+karten+bedeutung&country=ch&lang=de)
- **Q6 "liebestarot" [Brave-CH]:**
  1. [tarot.de/kartenlegen/liebestarot/](https://tarot.de/kartenlegen/liebestarot/)
  2. gotarot.de/liebestarot
  3. soultarot Liebestarot
  4. tarotoo.com/de/liebestarot

  Then tarot-secret.com/liebestarot, gala.de, freundin.de, wahrheitskugel.de, astrolymp.de, madame-lenormand.de, liebestarot.at, tarotja.com, tarot-entdecken.de, aleph-tarot.de, infoquelle.de, zukunftsblick.ch, questico.de, brigitte.de, tarotap.com, 7horoskop.de — [Brave](https://search.brave.com/search?q=liebestarot&country=ch&lang=de)
- **Q7 "rauhnächte tarot": no usable SERP.**
  - Brave-CH showed a captcha.
  - [WS-std] returned mostly off-target pages: desired.de Rauhnächte/tarot articles, tarot.nl, a Penguin Random House card-set PDF.
  - [WS-ext] ("Rauhnächte Tarot online kostenlos 2026/2027") returned ritual and course sites: lotuslicht.de, kristallgoettin.at, petitchapeau.de, magische-rauhnaechte.com, rauhnacht.ch, salonmagique.de, mysoulglow.com, and [spirittv.de/rauhnaechte](https://spirittv.de/rauhnaechte). spirittv.de offers a free card per night (Tarot or Lenormand) without sign-up.
  - soultarot's Rauhnächte tool did not appear in either WebSearch mode.
- **Q8 "tarot jahreskarte 2027": [WS-ext] only.**
  1. [tarot-treff.de/tarot-jahreskarte.php](https://www.tarot-treff.de/tarot-jahreskarte.php)

  The rest were English or Spanish pages: thetarotlady.com, tarotveraluna.com, tarotalmanac.com, theastroscope.com, tarotmasters.app, askaseer.com, tarotbirthcards.com, tarostarot.com. Brave-CH showed a captcha.
- **Autocomplete demand shape [AC]:**
  - "rauhnächte tarot" suggests: rauhnächte tarotkarten, … tarot legen, … tarotkarte ziehen, … tarotkarten bedeutung, rauhnächte 2025 tarot.
  - "tarot jahreskarte" suggests: berechnen, berechnen kostenlos, 2026, berechnen 2026, 2026 ziehen, **2027**, 16, 19, 9.
  - Source: [Google suggest](https://suggestqueries.google.com/complete/search?client=firefox&hl=de&gl=ch&q=tarot+jahreskarte)
- **4mytarot.com absent:** a grep of every saved SERP file (Brave Q1–Q6, DDG Q1) found no occurrence of "4mytarot". Source: local scratchpad files; reproducible with the Brave URLs above.
- **Spirit TV** (spirittv.de) surfaced in [WS-ext] for both "ja nein" ([spirittv.de/tarot/ja-nein](https://spirittv.de/tarot/ja-nein)) and Rauhnächte. Its ja/nein page explains its own deck mapping: 49 yes, 13 no and 16 maybe cards. **cardaluna.com** and **tarotly.de** also appeared in [WS-ext] for "tarot kostenlos ja nein tageskarte".

### Inferences
- **Tool queries (Q1–Q4, Q6):** owned by long-standing German portals (soultarot, tarot.de, tarot-secret, gotarot, wahrheitskugel) plus a newer wave of multilingual AI-tarot sites. 4mytarot belongs to that second category structurally: multilingual, with an AI reading.
- **"Tarot karten bedeutung":** a publisher SERP. Gala, Elle, Brigitte, Freundin and Cosmopolitan are high-authority media with named authors. A new site is unlikely to break in on the hub query. Card-specific long-tail ("<karte> tarot bedeutung liebe") is a different matter.
- **soultarot.de is the Swiss reference competitor.** Operated by Honeygoat GmbH, Reinach (per the earlier doc and its footer), it appears on every fetched Brave query. On "ja nein tarot" it has multiple URLs, which suggests strong topical authority, on Brave at least.

### Gaps
- No Google SERP in CH, DE or AT for any query. Brave or Bing order may differ substantially from Google's.
- No DE or AT Brave fetches. Captchas stopped further requests.
- The seasonal queries (Q7, Q8) have no reliable DACH SERP at all. The year-card evidence is one WebSearch extended result list.

---

## Q2. Authority proxies per competitor, and for 4mytarot

### Takeaway
Every established competitor has 6–27 years of web history, brand searches in Google autocomplete, and in two cases Wikipedia citations. **4mytarot.com was registered on 7 Feb 2026, has no Wayback captures, no autocomplete brand presence, no Wikipedia citation, no app and no newsletter.** It does already link Instagram, TikTok, YouTube and X profiles. Even the newer AI-tarot sites that surface (tarotcards.io, tarotap, tarotoo) are at least 1–3 years old, except tarotime.net.

### Cited Findings

**Authority matrix.** Wayback first capture comes from the [CDX API](http://web.archive.org/cdx/search/cdx?url=soultarot.de&limit=1&output=json). Registration dates come from Verisign RDAP (.com/.net only). Brand suggestions are [AC]. Wikipedia citations were checked with the [de.wikipedia exturlusage API](https://de.wikipedia.org/w/api.php?action=query&list=exturlusage&euquery=tarot.de&eunamespace=0&format=json), main namespace, exact host, both with and without `www.`. Social, app and newsletter signals are links found in the homepage raw HTML. Apps were checked with the [iTunes Search API](https://itunes.apple.com/search?term=tarotoo&country=ch&entity=software) (CH store). All checks ran 2026-11-19.

| Site | First Wayback capture / registration | Google AC brand suggestions (gl=ch) | de.wikipedia article citations | Social links on homepage | App (iOS CH) | Newsletter / email capture |
|---|---|---|---|---|---|---|
| **4mytarot.com** | **No captures** (CDX empty; [availability API](https://archive.org/wayback/available?url=4mytarot.com) empty). **Registered 2026-02-07** ([RDAP](https://rdap.verisign.com/com/v1/domain/4mytarot.com)) | "4mytarot" and "4 my tarot": **0 suggestions** | 0 | Instagram, TikTok, YouTube, X | None found | None on homepage ("newsletter" 0 hits) |
| soultarot.de | 2020-12-02 | 10: ja nein, tageskarte, liebe, zigeunerkarten, engelkarten, liebt er mich, lenormand, kostenlos, 3 karten | 0 | None found in homepage HTML | None found | Email field on the Rauhnächte page ([page](https://www.soultarot.de/rauhnaechte/)). "Werbefrei für 2,99 € / Monat" consent-or-pay gate ([home](https://www.soultarot.de/)) |
| tarot.de | **1999-04-27**. Operated by **adviqo GmbH, Berlin** ([impressum](https://tarot.de/impressum/)) | tageskarte, kostenlos, kartenlegen, online kostenlos, gratis | **2** ("Brigitte Theler", "Stele des Anchefenchons") | None found | n/a | None found |
| tarot-secret.com | Wayback 2009-11-02. Current registration 2020-10-08 ([RDAP](https://rdap.verisign.com/com/v1/domain/tarot-secret.com)) | 9, mostly card names ("tarot secret der herrscher" …) and "was denkt er über mich" | 0 | Homepage only 12 KB (likely partial), none found | iTunes search returned unrelated apps | Not checked |
| wahrheitskugel.de | 2007-10-25 | 9: ja nein, online, kostenlos, befragen, tarot, denkt er an mich, liebe | **1** ("Wahrsagekarten") | Facebook, Instagram | None found | None found |
| astrolantis.de | 2010-02-23 | 10: tageskarte, engelkarte ziehen, tarot, das auge, was fühlt er für mich, horoskop, orakel, tageshoroskop | 0 in articles (1 user page only) | Facebook, Instagram | None found | None found |
| astrolymp.de | 2012-10-13 | 10: lenormand, tageskarte, vermisst er mich, 3 karten, was ist los mit ihm, wann meldet er sich, wie geht es ihm, ja nein | 0 | Facebook, Instagram, TikTok, YouTube, X | None found | None found |
| tarot-treff.de | 2004-10-09 | tageskarte, online, deutsch | 0 | Facebook share button only | None found | None found |
| gotarot.de | 2019-06-21 | 9: ja nein, kostenlos, liebe, liebestarot, tageskarte, online, orakel kostenlos | 0 | Not checked (homepage fetch returned 16 B, then 19 KB) | None found | n/a |
| zukunftsblick.ch | 2004-08-07 | 10, including "zukunftsblick ch", "tarot gratis", numerologie, pendel, "zukunftsblick ltd" | 0 | Facebook, Instagram, TikTok, YouTube, X | None found | **Yes**, newsletter form ([home](https://www.zukunftsblick.ch/)) |
| tarotlesen.de | **No captures** (CDX empty) | "tarotlesen" is not a brand suggestion (generic "tarot lesen …" only) | 0 | None found | n/a | None found |
| tarotoo.com | Current registration 2022-12-18 ([RDAP](https://rdap.verisign.com/com/v1/domain/tarotoo.com)) | 8: "tarotoo.com deutsch", "tarotoo de", gratis, ai, liebestarot … | 0 | Instagram, LinkedIn | **Yes:** "Tarot Kartenlegen KI - Tarotoo" (iOS) plus a Google Play listing linked from the site | Not checked |
| tarotcards.io | 2024-05-10 | "tarotcards io reddit" only | 0 | Not checked | n/a | Not checked |
| tarotap.com | Registered 2023-12-08 | 10: deutsch, ai, draw, italiano … | 0 | Not checked | Not checked | Not checked |
| tarotime.net | **Registered 2026-01-07**, no Wayback captures | Not checked | 0 | Not checked | n/a | n/a. 13 hreflang languages, "KI-gestützte Tarot-Lesung" title ([site](https://tarotime.net/de/)) |
| cardaluna.com | First capture **2026-10-03** | Not checked | Not checked | Not checked | Not checked | Not checked |

- **Other autocomplete brand presence [AC]:** schicksal.com has 10 suggestions (aszendent berechnen, tageshoroskop, mondzeichen, "tageskarte ziehen", chinesisches sternzeichen …) — [Google suggest](https://suggestqueries.google.com/complete/search?client=firefox&hl=de&gl=ch&q=schicksal.com)
- **Sites behind the brands:**
  - **tarot.de** is run by adviqo GmbH, a Berlin company. adviqo's phone-psychic brand questico.de also surfaced on "liebestarot" [Brave-CH]. Source: [tarot.de impressum](https://tarot.de/impressum/).
  - **The newer AI sites are international and multilingual.** tarotcards.io has 7 hreflang tags and an LLC/Ltd mention. tarotime.net has 13 hreflang tags and describes itself as "KI-gestützte". Source: [Fetch] of [tarotcards.io/de](https://tarotcards.io/de) and [tarotime.net/de](https://tarotime.net/de/).
- **The age of top-ranking pages generally** (Google, US data, so a general benchmark only):
  - "On average, the #1 ranking page in Google is 5 years old."
  - "72.9% of pages in the Top 10 are more than 3 years old."

  Source: [Ahrefs, Patrick Stox, 15 May 2025](https://ahrefs.com/blog/how-long-does-it-take-to-rank/)

### Inferences
- **Brand demand is a moat 4mytarot lacks completely.** Competitors' autocomplete brand lists are long tails of "<brand> + tool" ("soultarot ja nein", "astrolymp wann meldet er sich"). That is navigational demand, which also signals brand to Google. 4mytarot has zero suggestions.
- **No Wayback captures** suggests very few or no external links: the Internet Archive's crawl is largely link-driven. This is consistent with near-zero organic traffic. It is an inference, not a measured link count.
- **The newer sites are visible on Brave, not necessarily on Google.** tarotime.net (registered Jan 2026) and cardaluna.com (first seen Oct 2026) do surface on Brave and DDG for "tarot kostenlos" and "ja nein tarot". So age alone does not exclude a site from those engines. Whether they rank on Google is unknown.
- **Wikipedia citations exist only for the oldest content sites** (tarot.de, wahrheitskugel.de), as reference links in esoteric or biographical articles. For 4mytarot this is not a realistic short-term lever, and it must not be manufactured (WP:COI).
- **4mytarot's social profiles are an under-used asset.** Follower counts and activity were not checked.

### Gaps
- No backlink counts, referring domains or DR/DA for any site: no paid tool, and none fabricated.
- Social follower counts and posting frequency were not checked. YouTube channel sizes are unknown.
- Google Play was checked only where the site links it (tarotoo). Earlier notes said tarot-secret has an app, which I could not confirm via iTunes search.
- No check of news coverage (Google News is not fetchable). Brand mentions in Swiss media are unknown.
- RDAP registration dates were unavailable for .de and .ch (DENIC and SWITCH do not publish them), so those rows use Wayback only.

---

## Q3. Page level: what top pages have that the matching 4mytarot pages lack

### Takeaway
The pages that surface are not always longer, but they nearly all carry **visible freshness** (a datePublished/dateModified in schema), **richer imagery** and, for the strongest competitor (soultarot), a **named author entity, FAQ, email capture and share hooks**. 4mytarot's tool pages carry **no dates, no author, few images**, and two key pages (Tageskarte, Lexikon) **lack BreadcrumbList or any content schema**. Most of these gaps can be fixed invisibly or below the content.

### Cited Findings
All rows are [Fetch], 2026-11-19. "Words" means rough visible words including navigation. For 4mytarot, the live and local `dist/de/` copies gave identical results for all five pages, so the build is deployed.

| Query | Competitor page that surfaced | Its features | Matching 4mytarot page | 4mytarot lacks |
|---|---|---|---|---|
| tageskarte tarot | [tarot.de Tageskarte](https://tarot.de/kartenlegen/tarot-tageskarte/), first on Brave-CH | ~1,540 words. Card widget (29 form/input/button tags). 5 content H2s ("Tarot kurz erklärt", "Was ist Tagestarot", "mögliche Fragestellungen", "Deutung"). 13 images. WebPage + BreadcrumbList + ImageObject schema. **datePublished 2023-03-23, dateModified 2025-12-09**. No author | [/de/tageskarte/](https://4mytarot.com/de/tageskarte/): ~1,220 words, 1 content H2, 2 images, schema limited to Organization/WebSite, **no BreadcrumbList**, no dates | Breadcrumb schema, dates, images of the cards in body, sub-sections (what it is / example questions / how to interpret) |
| ja nein tarot | [soultarot Ja-Nein-Orakel](https://www.soultarot.de/orakel/ja-nein-orakel/) (soultarot holds the first 5 Brave-CH URLs) | ~8,460 words (heavy nav). Tool. Article + FAQPage + **Person author ("ballmerchristoph")** + Organization. **dateModified 2026-11-08** (11 days before check). 40 images. 264 links. Sections on how to ask, today/tomorrow questions, which questions it answers reliably | [/de/ja-nein-tarot/](https://4mytarot.com/de/ja-nein-tarot/): ~1,120 words, tool. FAQPage (5 Q) + BreadcrumbList. Yes/no/maybe list of all 78 cards, reversed cards, good questions, limits. 2 images. No dates or author | Author/date signals, frequent updates, card images. Content depth is comparable. 4mytarot's 78-card list and "limits" section are differentiators |
| ja nein tarot (newer AI site) | [tarotcards.io ja-nein](https://tarotcards.io/de/ja-nein-tarot) | ~114 words in raw HTML (content is JS-rendered). 8 H2s, FAQPage (6 Q), 57 images | as above | Shows that a JS-heavy, image-heavy new site can surface on Brave |
| tarot karten bedeutung | [Gala: Tarotkarten-Bedeutung](https://www.gala.de/lifestyle/horoskope/tarotkarten-bedeutung--ihr-guide-zu-den-78-karten-22446848.html), first on Brave-CH | ~3,580 words on **one page covering all 78**. NewsArticle + **Person author Stephanie Ernst with author page** + Speakable. 30 images. Published 2023-04-13 | [/de/lexikon/](https://4mytarot.com/de/lexikon/): ~700 words, 80 card images, **no content H2s, no ItemList/CollectionPage/Article schema**, no dates or author | An intro explaining structure (Major/Minor Arcana, suits, upright vs reversed), short meaning snippets per card on the hub, ItemList schema, an editor. Publisher authority itself cannot be copied |
| liebestarot | [tarot.de Liebestarot](https://tarot.de/kartenlegen/liebestarot/), first on Brave-CH | ~1,520 words. Card widget. 3 content H2s (love in tarot, which questions, interpreting love cards). 11 images. dateModified 2023-03-31 (stale, still first) | **No dedicated page** (confirmed: no `liebestarot` dir in `i:/4mytarot/dist/de/`) | The whole page type. A comparable page is only ~1,500 words, and its last update was in 2023 |
| rauhnächte tarot | [soultarot Rauhnächte](https://www.soultarot.de/rauhnaechte/) (did not surface in any SERP fetched; profiled as the strongest equivalent) | ~7,460 words. One-card-per-night tool. 12-night table, 13-wishes ritual, customs, origins. FAQPage (9 Q) + Article + Person. **Published 2026-09-27** (~3 months before the season). Email input, WhatsApp share, consent-or-pay gate | [/de/rauhnaechte/](https://4mytarot.com/de/rauhnaechte/): live. ~1,240 words, 12 night H2s + "Daten, Herkunft und was belegt ist". 21 form/button tags. BreadcrumbList. 2 images, 33 links. No FAQ, dates, author, email or share | FAQ, 13-wishes ritual section, printable journal, "remind me each night" hook (email/calendar .ics), internal links to the card lexicon (33 vs 244 links), dates |
| tarot jahreskarte 2027 | [tarot-treff Jahreskarte](https://www.tarot-treff.de/tarot-jahreskarte.php), first in [WS-ext] | ~1,450 words. Calculator. **No schema**. 2 images. **22 linked per-card result pages**. Title "Tarot Jahreskarte 2027 ⭐ ermitteln berechnen kostenlos" | [/de/tarot-jahreskarte/](https://4mytarot.com/de/tarot-jahreskarte/): live. ~1,200 words. Method explained, "Karte des Jahres 2027: Die Gerechtigkeit", all 22 cards, FAQPage (4 Q), BreadcrumbList | Already on par or better on-page. Lacks age, links and the per-result pages. The calculation-method dispute is a differentiator if explained |

- **The universal 2027 year card is XI Justice** (2+0+2+7 = 11). Several English sites state this. 4mytarot's page matches: [tarotalmanac](https://www.tarotalmanac.com/blog/2027-tarot-year-card), [theastroscope](https://theastroscope.com/tarot/year-arcana/2027), [4mytarot](https://4mytarot.com/de/tarot-jahreskarte/).
- **FAQ rich results were retired in Google Search from 7 May 2026,** so FAQ schema gives no SERP display. It is still a common on-page pattern among competitors. Source: [Google Search Central updates](https://developers.google.com/search/updates), per the earlier doc.

### Inferences
- **The cheapest invisible fixes:**
  - Add `dateModified`/`datePublished` (and a visible "Stand: November 2026" line below the content) to the tool pages.
  - Add BreadcrumbList to `/de/tageskarte/` and `/de/lexikon/`.
  - Add ItemList or CollectionPage to the lexicon hub.
  - Add a Person or editorial-team author entity, only if a real person exists.
- **Below-content sections that close the visible gaps without a redesign:**
  - Tageskarte: "Beispielfragen" and "So deutest du die Tageskarte" sections.
  - Lexikon: an intro and a structure explainer.
  - Rauhnächte: FAQ, 13 Wünsche, a printable PDF journal, cross-links from each night to the lexicon.
- **Liebestarot is a clear missing page type.** The page that surfaces first is ~1,500 words and stale since 2023. It can be built with the existing reading template and links to the 78 love articles (`/de/ratgeber/karten/<card>-liebe/`). It is still a sensitive topic: avoid exploiting distress ("kommt er zurück").
- **soultarot's freshness cadence** (dateModified 11 days before the check, seasonal page published 3 months ahead) is a pattern to copy. The Rauhnächte and Jahreskarte pages are already live now, but they should be crawlable well before the 24 Dec peak.

### Gaps
- No Google SERP, so "top-ranking page" means the first Brave-CH or WebSearch result.
- Above-the-fold layout was not rendered (no browser used). Tool position is inferred from HTML order only.
- JS-rendered text (tarotcards.io, possibly parts of 4mytarot) is under-counted.

---

## Q4. Competitor matrix and concrete adoptable differences

### Takeaway
The differences that matter most are off-page and brand (age, links, brand searches, email list, social distribution) and freshness and entity signals. Feature gaps (Liebestarot, Legesysteme/Keltisches Kreuz, Geburtskarte, per-result pages) are already listed in the earlier doc and still stand. Most fixes fit the "no visible redesign" constraint.

### Cited Findings

**Feature and signal matrix.** Y = observed; – = not found in fetched HTML; ? = not checked. Sources: the fetches and checks in Q2 and Q3, plus the earlier doc for the sitemap and feature columns.

| Signal | 4mytarot | soultarot | tarot.de | tarot-secret | wahrheitskugel | astrolantis | astrolymp | gotarot | zukunftsblick.ch | tarotoo/tarotcards (AI) |
|---|---|---|---|---|---|---|---|---|---|---|
| Web history ≥ 5 yrs | – (since Feb 2026) | Y (2020) | Y (1999) | Y (2009/2020) | Y (2007) | Y (2010) | Y (2012) | Y (2019) | Y (2004) | – / – (2022, 2024) |
| Brand autocomplete | – | Y | Y | Y | Y | Y | Y | Y | Y | Y / weak |
| Wikipedia citation | – | – | Y | – | Y | – | – | – | – | – |
| Dates in schema on tool pages | – | Y | Y | Y (earlier doc) | ? | Y (earlier doc) | ? | ? | ? | – (tarotcards) |
| Named author entity | – | Y (username) | – | "admin" (earlier doc) | – | Editorial team (earlier doc) | ? | "über mich" page | ? | ? |
| Email or newsletter | – | Y (email field) | – | ? | – | – | – | ? | Y | ? |
| Native app | – | – | n/a | ? | – | – | – | – | – | Y (tarotoo) |
| Social links | Y (IG, TT, YT, X) | – | – | ? | Y (FB, IG) | Y (FB, IG) | Y (5 networks) | ? | Y (5 networks) | Y (tarotoo IG) |
| Liebestarot page | – | Y | Y | Y | Y | Y | Y | Y | ? | Y |
| Rauhnächte tool | Y | Y | ? | ? | ? | ? | Y (earlier doc) | ? | ? | ? |
| Jahreskarte calculator | Y | Y (Rechner) | ? | Page, no calculator (earlier doc) | ? | ? | ? | ? | ? | ? |
| Paid monetisation | Premium AI | Ads + €2.99/mo ad-free | Phone psychics (adviqo) | Shop / "Claire" | Ads | Phone €1.69/min (earlier doc) | Phone | ? | ? | Coins / app |

**Adoptable differences, each tied to evidence**

1. **Freshness stamps.** Competitor tool pages carry dateModified: soultarot 2026-11-08, tarot.de 2025-12-09. 4mytarot's carry none (Q3 table). *Fix:* schema dates plus a "Stand" line below the content. Invisible or below the content.
2. **Author and editorial entity.**
   - soultarot exposes a Person author.
   - Gala, Elle and Freundin rank on "bedeutung" with named authors and author pages (Brave-CH Q5 list includes `/autoren/` pages).

   *Fix:* a real editor on `/de/ueber-uns/`, linked as `author`. Do not invent people.
3. **Breadcrumb and collection schema** on `/de/tageskarte/` and `/de/lexikon/`, where it is missing (Q3). Invisible.
4. **An email or reminder hook for seasonal tools.** soultarot's Rauhnächte page has an email field. zukunftsblick.ch has a newsletter. *Fix:* "Erinnerung für jede Rauhnacht" (email, or a calendar `.ics` download) below the tool. This needs client approval since it adds UI, and a consent-compliant double opt-in.
5. **Share hooks.** soultarot has a WhatsApp share button on its Rauhnächte page. *Fix:* "Karte teilen" below the result. Low-key.
6. **A Liebestarot page** (absent on 4mytarot). Every major portal has one, and tarot.de's first-place page is stale (2023-03-31).
7. **Brand-building off-page.** All competitors have brand autocomplete and 4mytarot has none (Q2). *Fix:* consistent posting on the existing IG/TikTok/YouTube/X accounts with links to the tools. Also the Swiss directory and association listings in `KEYWORDS-AND-BACKLINKS.md` (KGV Solothurn, Gemeinde Selzach, local.ch, search.ch).
8. **Linkable or printable assets.** soultarot's 13-wishes ritual and 12-night table are examples, and the earlier doc found a wahrheitskugel PDF. *Fix:* a printable Rauhnächte journal and a 2027 year-card PDF as outreach assets.
9. **Position against phone-psychic funnels.** tarot.de (adviqo), astrolantis and astrolymp funnel to paid phone lines (Q2/Q4 matrix, earlier doc). *Fix:* make "Swiss company, no premium-rate phone line, transparent AI" explicit on the about and methodology pages. Text only.
10. **Internal links from seasonal pages into the lexicon.** 4mytarot Rauhnächte has 33 links in total versus 244 on soultarot's page. *Fix:* link each night's card to its lexicon entry.

### Inferences
- Items 1–3, 6, 9 and 10 fit the client's no-redesign constraint. Items 4 and 5 add small UI elements and need sign-off. Items 7 and 8 are off-page work.
- No competitor shows a strong Swiss angle in tarot (zukunftsblick.ch is .ch, but international in focus). Swiss-qualified queries remain an open niche, as the earlier doc noted.

### Gaps
- Many matrix cells are "?" because the homepage or tool pages of those sites were not fetched in this pass.
- I did not check whether competitors' email fields lead to daily-card mailings or to generic newsletters, and signing up was out of scope.

---

## Q5. Realistic timeline, which head terms are realistic, and what is winnable first

### Takeaway
Head terms ("tarot kostenlos", "tarot karten legen kostenlos", "tarot karten bedeutung", "ja nein tarot", "tageskarte tarot", "liebestarot") are **not realistic in the next 12 months** for a 9-month-old domain with no detectable links and no brand demand. They are held by 6–27-year-old portals, adviqo's tarot.de and national publishers. **Winnable first:** seasonal tool queries with a clear calculator or tool intent ("tarot jahreskarte 2027", the "tarot jahreskarte 9/16/19" result queries, "rauhnächte tarotkarte ziehen"), Swiss-qualified queries, and card × topic long-tail across the 78 cards. Expect months, not weeks. General data says most pages never reach the top 10.

### Cited Findings
- **Ahrefs, 15 May 2025 (Patrick Stox):** "Only 1.74%" of ~1M random URLs reached the top 10 within a year, down from 5.7% in 2017. In a filtered English-content sample, 6.11% did. "40.82% of pages that ranked in the top 10 did so within 1 month." It also found "It takes longer to rank for high-volume keywords than low-volume ones" and "94% of the pages never actually ranked for high volume keywords at all". The data is US and English, so it is a general benchmark, not tarot- or DACH-specific. Source: [Ahrefs](https://ahrefs.com/blog/how-long-does-it-take-to-rank/)
- **Age of ranking pages:** "On average, the #1 ranking page in Google is 5 years old". 13.7% of top-10 pages are under 1 year old. Source: [Ahrefs](https://ahrefs.com/blog/how-long-does-it-take-to-rank/)
- **Competitor ages** run from 2004 to 2020 for the German portals, and from 1999 for tarot.de (Q2 table, Wayback CDX).
- **New-site counterexamples, on alternative engines only:**
  - **tarotime.net** (registered 2026-01-07) appeared on DDG-CH for "tarot kostenlos" and on Brave-CH for "ja nein tarot".
  - **cardaluna.com** (first Wayback capture 2026-10-03) appeared on Brave-CH for "tarot kostenlos" and in [WS-ext].

  Sources: [RDAP tarotime.net](https://rdap.verisign.com/net/v1/domain/tarotime.net), [Brave](https://search.brave.com/search?q=ja+nein+tarot&country=ch&lang=de)
- **Stale incumbents on mid-size queries:** tarot.de's Liebestarot page, first on Brave-CH, was last modified 2023-03-31. The year-card query is led by tarot-treff, a page without schema, 2 images and ~1,450 words. Source: Q3 table.
- **Demand-shape evidence [AC]:** "tarot jahreskarte" suggests 2027 and the per-card "16 / 19 / 9" results. "rauhnächte tarot" suggests tarotkarte ziehen, legen, bedeutung. Source: [Google suggest](https://suggestqueries.google.com/complete/search?client=firefox&hl=de&gl=ch&q=tarot+jahreskarte)
- **The universal 2027 year card is Justice.** English sites already compete on "tarot card of the year 2027", and German-language competition in [WS-ext] was thin (tarot-treff only). Source: [WS-ext results](https://www.tarot-treff.de/tarot-jahreskarte.php).

### Inferences

**Realism tiers for 4mytarot.** These are judgements, not measured: no volumes or KD.

| Query | Tier | Why |
|---|---|---|
| tarot kostenlos, tarot karten legen kostenlos | Unrealistic for 12+ months | Old portals plus AI entrants, all with brand demand |
| tarot karten bedeutung | Unrealistic | Publisher SERP (Gala, Elle, Brigitte, Freundin) |
| ja nein tarot, tageskarte tarot | Hard, 12+ months | soultarot holds multiple results on Brave; tarot.de and Brigitte lead Tageskarte |
| liebestarot | Hard, but the leader is stale | The page does not exist yet; worth building for long-tail ("liebestarot single", "liebestarot ja nein") |
| tarot jahreskarte 2027 / berechnen 2027 | **Winnable first** | Thin German field (tarot-treff), tool intent, live page, seasonal window Nov–Jan |
| tarot jahreskarte 9 / 16 / 19 … | **Winnable** | Result-meaning queries in autocomplete. Start with sections on the existing page; mind Google's scaled-content and query-variation guidance |
| rauhnächte tarotkarte ziehen / tarot legen / tarotkarten bedeutung | **Winnable this season or next** | Field of ritual blogs plus soultarot and spirittv. The page is live but young; the 24 Dec to 6 Jan window may come too soon this year. Keep it live for 2027/28 |
| "<karte> tarot bedeutung liebe / beruf / umgekehrt" | **Winnable over time** | 1,872 existing articles. Long-tail, low competition per query. Watch scaled-content quality |
| Swiss-qualified ("kartenlegen schweiz", "rauhnächte schweiz", "tarot kostenlos ch") | **Winnable** | Few tarot-specific Swiss competitors seen. Local listings help |

- **Timeline.** For low-competition long-tail and seasonal pages, first impressions in Search Console within weeks and stable first-page positions over 2–6 months are plausible, consistent with Ahrefs' 61–182-day band reported in secondary summaries. Head terms likely need years plus a real link and brand profile, given that #1 pages average 5 years old. This is extrapolated from general data, not from tarot-niche case studies.
- **Seasonal pages compound annually.** A Rauhnächte or Jahreskarte page that is crawled and linked this year has a better chance in Nov 2027. URLs should stay stable (no year in the slug; the year goes in the title).

### Gaps
- **No tarot- or DACH-specific case study** of how long new sites take to rank was found. The timeline rests on general Ahrefs data. The "61–182 days" figure came only from the WebSearch summary of secondary sources and is not verified in the Ahrefs article.
- No search volumes, so the "winnable" tiers rank competition and intent, not traffic value.
- Whether tarotime.net or cardaluna.com rank on Google, rather than only on Brave and Bing, is unknown. That would be the best evidence of how fast a new multilingual AI-tarot site can rank in this niche.
