# Keywords and backlinks — 4mytarot.com

Source of the keyword phrasing: Google autocomplete, 18 Oct 2026 (de queried for
Switzerland, the other languages for their main country). Autocomplete shows what people
type, not search volume; use Search Console → Performance after deploy to see which of
these actually bring impressions.

## Keyword map: which page targets which query

| Page | German query it targets | Where it is used |
|---|---|---|
| Home `/de/` | tarot karten legen kostenlos online deutsch | title, h1 (existing) |
| `/de/lexikon/` | tarot karten bedeutung, tarot karten bedeutung liste | title "Tarotkarten Bedeutung: Liste aller 78 Karten" |
| `/de/lexikon/<card>/` | tarot bedeutung <karte>, <karte> tarot umgekehrt, <karte> ja oder nein | title "<Karte> Tarot Bedeutung: aufrecht, umgekehrt, Liebe & Ja/Nein", sections upright/reversed/love/yes-no |
| `/de/ratgeber/karten/<card>-<area>/` | <karte> tarot liebe / beruf / entscheidung, … umgekehrt | title "<Karte> Tarot Liebe: Bedeutung aufrecht & umgekehrt" (all 1,872 articles, `src/utils/seoMeta.ts`) |
| `/de/tarotkarten/<suit>/` | kelche tarot bedeutung, kelche tarot element, große arkana | title "Kelche Tarot Bedeutung: alle 14 Karten erklärt" |
| `/de/ja-nein-tarot/` | tarot ja nein, tarot ja nein kostenlos, ja nein orakel | title "Ja-Nein-Tarot kostenlos – 1 Karte ziehen" |
| `/de/tageskarte/` | tarot kostenlos tageskarte (never plain "tageskarte": in CH that is the SBB day pass) | title "Tarot Tageskarte heute ziehen – Kostenlos Deutsch" |
| `/de/horoskope/heute/<sign>/` | horoskop heute <sternzeichen> | title "Horoskop heute Widder: Tageshoroskop <Datum>" |
| `/de/sternzeichen/` | sternzeichen, sternzeichen monate | title "Sternzeichen: alle 12 Tierkreiszeichen mit Daten & Eigenschaften" |
| `/de/sternzeichen/<sign>/` | sternzeichen <name> eigenschaften | title "Sternzeichen Widder: Eigenschaften, Liebe & Beruf" |
| `/de/chinesisches-horoskop/` | chinesisches horoskop 2026 / 2027, chinesisches horoskop berechnen | title "Chinesisches Horoskop <Jahr>: Tierzeichen berechnen & Jahre" (year switches to the next one in November) |
| `/de/chinesische-sternzeichen/<animal>/` | chinesisches horoskop <geburtsjahr>, <tier> eigenschaften | title + description list the birth years |

The same pattern is applied in en, es, it, fr and tr:
- "<card> tarot meaning / reversed / yes or no"
- "<card> tarot significado / invertida / sí o no"
- "<card> tarocchi significato / rovescio / sì o no"
- "<card> tarot signification / à l'envers / oui non"
- "<card> tarot anlamı / ters / evet hayır"
- horoscope today / horóscopo hoy / oroscopo oggi / horoscope du jour / günlük burç yorumları

### Queries worth new content (not built yet)

- **"tarot liebe kostenlos", "tarot liebe single", "tarot liebe ja nein"**: a love-reading tool page (Liebestarot) that links the 78 love articles.
- **"tarot entscheidung legesystem", "tarot berufliche zukunft"**: spread pages (Entscheidungslegung, Berufslegung).
- **"chinesisches horoskop 2027"**: a yearly forecast page published in November, before the December–February peak.
- **"kartenlegen schweiz", "kartenlegen online gratis"**: the existing reading tool could rank for these with a Swiss angle (CHF prices, Swiss company in the imprint).

## November 2026 additions

Observed in Google autocomplete on 2026-11-04 (`hl=de`, mostly `gl=ch`). **Volume, difficulty and CPC are not available for any row**, and priority is judgement. Evidence: [COMPETITOR-RESEARCH-2026-11.md](COMPETITOR-RESEARCH-2026-11.md).

| Query cluster | Intent | Target URL | Status | Priority |
|---|---|---|---|---|
| tarot jahreskarte berechnen, tarot jahreskarte 2027 | Tool | `/de/tarot-jahreskarte/` | Built, not deployed | P1 |
| rauhnächte 2026 2027, rauhnächte tarotkarte ziehen, rauhnächte schweiz | Tool + guide | `/de/rauhnaechte/` | Built, not deployed | P1, by end of November |
| chinesisches horoskop 2027, jahr der ziege 2027 | Informational | `/de/chinesisches-horoskop/`, sign pages | Built, not deployed | P1 |
| sternzeichen daten, sternzeichen reihenfolge | Reference | `/de/sternzeichen/` | Built, not deployed | P1 |
| sternzeichen <name> eigenschaften, dekane | Informational | `/de/sternzeichen/<sign>/` | Built, not deployed | P1 |
| welche sternzeichen passen zusammen | Question | `/de/sternzeichen-vergleich/` | Title done, not deployed | P1 |
| mondzeichen, mondzeichen berechnen | Informational | `/de/mondzeichen/` | Explains what a calculation needs; no calculator | P2 |
| jahreshoroskop 2027 + sign | Informational | `/de/horoskope/2027/` (new) | Not built: needs an ephemeris check | P1 |
| tarot geburtskarte berechnen, lebenskarte tarot | Tool | `/de/tarot-geburtskarte/` (new) | Built, not deployed | P1 |
| legesysteme tarot, keltisches kreuz tarot, tarot 3 karten | Tool + guide | `/de/legesysteme/` (new) | Not built | P1 |
| mondkalender 2027 schweiz, vollmond 2027 schweiz | Reference | `/de/mondkalender/2027/` (new) | Not built | P2 |
| liebestarot, tarot liebe single, tarot liebe ja nein | Tool | `/de/liebestarot/` (new) | Built, not deployed; framed as reflection, no predictions | P2 |

To avoid cannibalization, each page keeps one intent (changed 2026-12-16 after Search Console showed Google prefers it for the head queries): `/de/tarot-legen-online/` = draw cards online for free (has the instant draw); home `/de/` = brand and breadth (tarot, card of the day, horoscope); `/de/legung/` = 3-card reading; `/de/tarot-legen-online-kostenlos/` = what is free versus Premium. The other five languages follow the same split.

Traps: plain "jahreskarte 2027" means theme parks and transit passes, and plain "keltisches kreuz" means jewellery and tattoos. Always keep the word "tarot".

Further backlink candidates, verified to exist but with no outreach done: KGV Solothurn member list, Gemeinde Selzach business directory, Solothurner Handelskammer. Join an association only if membership has real business value, not for the link.

## Internal links (done in code)

- Every page: at least 8 internal links point to it (median 14). 0 broken links.
- Card articles:
  - links to the same card's 3 other life areas, its lexicon entry, 4 cards of its suit, previous/next card, and its suit hub;
  - card names in the text link to that card's article in the same life area;
  - the card's own name links to its lexicon entry;
  - combination cards link to their lexicon entries.
- Hubs:
  - the card hub lists all 312 articles per language;
  - the 7 suit hubs list every card;
  - the HTML sitemap lists about 560 links per language.

## Backlinks (cannot be done from the code — do these by hand)

Google ranks a site with no outside links poorly, however good the pages are. The journalplus ads are paid links (sponsored/nofollow) and pass no ranking value. Realistic, safe steps, most effective first:

1. **Google Business Profile** for the Swiss company, with the website link. Free, and gives a local trust signal.
2. **Swiss directories:** local.ch, search.ch, help.ch, cylex.ch, gelbeseiten-style listings. Use the same name, address and phone everywhere.
3. **The client's own other websites:** one contextual link from a relevant page (an "about" or a related article), not a site-wide footer link.
4. **Guest articles / PR** on Swiss and German lifestyle, astrology and wellbeing blogs and magazines. Offer a useful piece, for example "Was die 78 Tarotkarten bedeuten" or a yearly horoscope, with one link to the matching hub.
5. **Shareable assets:** the yes/no tarot tool, the daily card and the "Chinesisches Horoskop 2027" page are the kind of pages other sites link to. Mention them in social profiles (Instagram, Pinterest — card images do well there) with links.
6. **Avoid:** bought link packages, link farms, comment spam and exact-match anchor campaigns. These are spam-policy violations and can get the site demoted.

## Measuring

- Search Console → Pages: "Indexed" should rise from 463 week by week after deploy; "Discovered/Crawled – not indexed" should fall.
- Search Console → Performance: impressions first, then clicks. Filter by country (Switzerland, Germany, Austria) and query.
- GA4 counts only visitors who accept cookies (consent mode defaults to denied), so it will always show fewer visitors than Search Console clicks.
