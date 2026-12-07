# Keyword research 4mytarot.com, December 2026 (German first)

Research dates: 7 and 8 December 2026. Builds on `KEYWORDS-AND-BACKLINKS.md`, `COMPETITOR-RESEARCH-2026-11.md` and `RANKING-GAP-ANALYSIS-2026-11.md`; nothing from those is repeated unless the live site has changed.

## 0. How to read this

**No search volumes exist in this document.** I searched for published German volume figures for this niche and found none that are credible and free. Every row is "volume unknown". Ranking is by evidence I could observe.

| Label | Meaning |
|---|---|
| **[AC]** | Seen in Google autocomplete (suggest endpoint, `hl=de`, `gl=ch`) on 7 Dec 2026. Shows that people type it, not how many. Order inside a suggestion list is Google's, and I treat earlier positions as a weak hint of more demand. |
| **[Live]** | Fetched from the live page on 7 Dec 2026 (title, description, h1, headings, word count of `<main>`). |
| **[Inferred]** | My judgement. |

Limits:
- **No Google results page was seen.** Brave Search returned HTTP 429, and the WebSearch tool is US-based and returned mostly aggregators. "Who ranks" therefore means "established German site with a dedicated page for this query, fetched and checked", not a measured position.
- "People also ask" boxes could not be captured for the same reason. Question-style autocomplete suggestions are used instead.
- Word counts are words inside `<main>` in raw HTML, including buttons and link lists. Compare orders of magnitude only.
- Competitor pages behind bot protection (schicksal.com) or moved (astroschmid, tarot-secret card URLs) were not read.

Brand terms that appear inside autocomplete for our queries (these are the sites users already ask for by name): `rob`, `zukunftsblick`, `tarot secret`, `meine kraft`, `schicksal`, `astrowoche`, `brigitte`, `wunderweib`, `astrolantis`, `astroschmid`, `erich bauer`, `paungger poppe`, `noeastro`. 4mytarot has none.

## 1. What changed on the live site since November [Live]

- v2 is live. 470 German URLs are in the sitemaps (391 per other language).
- New since the November documents: `/de/legesysteme/` plus 5 spread pages, `/de/aszendent-berechnen/` (a real calculator: date, time, place, time zone; returns ascendant, sun and moon sign), `/de/mondkalender/` plus 144 month pages (2024 to 2035), `/de/ruecklaeufige-planeten/` plus year pages, `/de/tarot-jahreskarte/`, `/de/rauhnaechte/`.
- Still missing (404): `/de/liebestarot/`, `/de/tarot-geburtskarte/`, `/de/horoskope/2027/`, `/de/mondkalender/2027/`. Also 404: `/de/horoskope/heute/`, `/de/horoskope/woche/` and `/de/tarotkarten/` (hub levels without a page; breadcrumbs or users who cut the URL land on a 404).
- German card articles: only the 78 "Liebe" articles are indexable; Beruf is `noindex, follow`.

Defects found while checking (not keyword work, but they sit on keyword pages):

| Page | Defect |
|---|---|
| `/de/chinesisches-horoskop/` | H2 reads "2026 – Jahr des/der Pferd" (template slip, and the title says 2027) |
| `/de/chinesische-sternzeichen/<tier>/` | H2 reads "Jahre des/der"; H1 is only "Ziege" |
| `/de/lexikon/<karte>/` (all three samples) | The H2 "<Karte>: Ja oder Nein?" appears twice on the page |
| `/de/ratgeber/karten/` | Title says "Liebe, Beruf & Spiritualität", H1 says "Tarotkarten Bedeutung in der Liebe" |
| `/de/` | Meta description is 160 characters and starts with an arrow; H1 "Klarheit für deinen Weg – Ziehe deine Karte." contains no search term |
| `/de/horoskope/` | Title still says "Horoskope 2026" |
| `/de/mondzeichen/` | Has a section "Mondzeichen berechnen" but no calculator; the calculator that returns the moon sign is on `/de/aszendent-berechnen/` |

## 2. German query clusters with observed demand

All rows: volume unknown. "Strength" is my reading of the evidence: A = many autocomplete variants, several strong competitors with dedicated pages; B = clear autocomplete, fewer dedicated pages; C = thin evidence.

### 2.1 Tarot

| Cluster | Queries observed [AC] | Strength | Season | 4mytarot URL |
|---|---|---|---|---|
| Free reading | tarot online gratis · tarot gratis · tarot online kostenlos · tarot legen kostenlos · tarot karten legen online kostenlos · tarot karte ziehen (kostenlos) · tarot online gratis deutsch · tarot kostenlos ki · tarot nahe zukunft gratis | A | none | `/de/` |
| Kartenlegen | kartenlegen online gratis · kartenlegen online kostenlos mit deutung · kartenlegen kostenlos ohne anmeldung · kartenlegen online schweiz · kartenlegen schweiz (privat / telefon / gratis) · kartenlegen online gratis ki | A | none | `/de/tarot-legen-online-kostenlos/` |
| Yes/no | tarot ja nein (kostenlos / orakel / liebe / legesystem / online / ki) · ja nein orakel (zuverlässig / gratis) · ja oder nein orakel · ja oder nein tarot | A | none | `/de/ja-nein-tarot/` |
| Daily card | tarot tageskarte (ziehen / kostenlos / liebe / gratis) · tageskarte tarot heute · tarot heute + Sternzeichen (löwe, stier, skorpion…) · tarot wochenkarte (+ Sternzeichen, nächste woche) · tarot monatskarte (kostenlos / ziehen) | A | none | `/de/tageskarte/` |
| Love tarot | liebestarot kostenlos · liebestarot online · liebestarot kostenlos liebt er mich · liebestarot karte ziehen · liebestarot legesystem · tarot liebe (kostenlos / zukunft / ja nein / single kostenlos / mit namen) · tarot liebt er mich (noch / ja nein) · was denkt er über mich tarot · was fühlt er für mich tarot · tarot beziehung (legesystem / online / kostenlos) | A | Valentine's Day | none yet (being built) |
| Card meanings | tarot karten bedeutung (liste / mit bilder / pdf / lernen / alle) · tarot bedeutung + card · tarot karte 9 / 3 / 8 · große arkana (11 / 7 / 3 …) · kleine arkana (bedeutung / zahlen bedeutung / reihenfolge) | A | none | `/de/lexikon/`, card pages, `/de/tarotkarten/<suit>/` |
| Birth / personality card | tarot geburtskarte berechnen · tarot geburtskarte 8 / 6 / 10 / 11 / 5 · tarot persönlichkeitskarte (berechnen gratis / 11 / 6 / 10 / 8 / 5 / 4 / der gehängte / tod) · tarot wesenskarte (2 / 6 / 7 / die liebenden) · lebenskarte tarot berechnen · tarot seelenkarte berechnen · welche tarot karte bin ich | A | none | none yet (being built) |
| Year card | tarot jahreskarte berechnen (kostenlos) · tarot jahreskarte 2027 · tarot jahreskarte 16 / 18 / 11 / 9 · tarot jahreskarte rechner | B | Dec to Jan | `/de/tarot-jahreskarte/` |
| Spreads | tarot legesysteme (liebe / pdf / zukunft / keltisches kreuz / entscheidung / 3 karten / 4 karten / beziehung / der weg) · tarot 3 karten (legesystem / ziehen / legung / kostenlos / online) · keltisches kreuz tarot (legesystem / bedeutung / legen / gratis / online gratis) · tarot beziehungsspiel | A | none | `/de/legesysteme/…`, `/de/legung/` |
| Future | tarot zukunft (liebe / gratis / kostenlos / online kostenlos) · tarot zukunftslegung kostenlos · tarot nahe zukunft gratis | B | none | none (the 3-card reading covers it implicitly) |
| Learning | tarot legen lernen · tarot legen anleitung · tarot karten legen für anfänger · tarot karten legen lernen · tarot legen mit skatkarten | B | none | `/de/ratgeber/…` |
| New-year reading | tarot neujahrslegung · neujahrs tarot legen · tarot legesystem neujahr · silvester orakel (2027 / kostenlos / pdf) · orakel 2027 | B | 20 Dec to 6 Jan | none |
| Rauhnächte | rauhnächte 2026 (rituale / 2027 / wünsche / anleitung / 13 wünsche / bedeutung) · rauhnächte tarot (legen / tarotkarte ziehen / tarotkarten bedeutung) · 13 wünsche rauhnächte (pdf / vorlage kostenlos / beispiele / ideen) · rauhnächte schweiz | A | 15 Dec to 6 Jan | `/de/rauhnaechte/` |

### 2.2 Astrology

| Cluster | Queries observed [AC] | Strength | Season | 4mytarot URL |
|---|---|---|---|---|
| Daily horoscope | horoskop heute (+ sign) · tageshoroskop (+ sign) · horoskop schütze heute · sternzeichen + sign + heute | A | none | `/de/horoskope/heute/<sign>/` |
| Tomorrow | horoskop morgen (+ sign / liebe / und übermorgen) · tageshoroskop morgen · skorpion morgen (liebe / beruf / tarot) | A | none | none |
| Weekly | wochenhoroskop (+ sign) · wochenhoroskop krebs nächste woche · horoskop nächste woche (+ sign) · horoskop + sign + diese woche | A | none | `/de/horoskope/woche/<sign>/` (current week only) |
| Monthly | monatshoroskop dezember 2026 · horoskop dezember 2026 + all signs · horoskop januar 2027 + all signs · skorpion horoskop monat | A | every month | none |
| Yearly | horoskop 2027 (+ all signs) · jahreshoroskop 2027 (+ all signs) · skorpion liebe 2027 · skorpion beruf 2027 · liebeshoroskop + sign + 2026 | A | Nov to Feb | none |
| Love horoscope | liebeshoroskop (heute / diese woche / nächste woche / + sign) | A | none | `/de/horoskope/liebe/<sign>/` |
| Zodiac signs | sternzeichen monate · sternzeichen + sign (mann / frau / eigenschaften / datum / element / symbol) · sternzeichen 22.10 / 22.11 … (by date) · sternzeichen dezember · welches sternzeichen bin ich (test / rechner / datum) · sternzeichen elemente (tabelle / passen zusammen) | A | none | `/de/sternzeichen/`, `/de/sternzeichen/<sign>/` |
| Compatibility | welche sternzeichen passen zueinander / zusammen tabelle / nicht zusammen / am besten zusammen / zu + sign · widder und skorpion (all pairs) · skorpion mann und krebs frau (all pairs, both directions) · sternzeichen kompatibilität (rechner / test / tabelle / freundschaft) · partnerhoroskop (berechnen / mit geburtsdatum berechnen kostenlos) | A | Valentine's Day | `/de/sternzeichen-vergleich/`, `/de/kompatibilitaet-analyse/` |
| Ascendant | aszendent berechnen (schweiz / kostenlos / schweiz gratis / anonym) · aszendent und mondzeichen berechnen · aszendent + sign (bedeutung / frau / mann / aussehen) · skorpion aszendent schütze (sign + ascendant pairs) | A | none | `/de/aszendent-berechnen/` |
| Moon sign | mondzeichen berechnen (kostenlos / schweiz / tabelle / mit ort / ohne uhrzeit) · mondzeichen + sign (bedeutung / frau / mann) | A | none | `/de/mondzeichen/` |
| Birth chart | geburtshoroskop berechnen · geburtshoroskop kostenlos berechnen und deuten · geburtshoroskop schweiz | A | none | none (strong incumbents: astro.com, astroschmid) |
| Moon calendar | mondkalender 2026 / heute / 2027 · mondkalender 2027 schweiz / zum ausdrucken / haare schneiden · mondkalender dezember 2026 · mond heute (schweiz / zürich / basel / sternzeichen) | A | Dec to Jan for the year | `/de/mondkalender/`, month pages |
| Full moon | vollmond dezember 2026 (schweiz / sternzeichen / bedeutung) · vollmond 2027 (januar / februar / märz …) · nächster vollmond (schweiz / zürich / 2027) · vollmond heute (schweiz / bern / zürich / bedeutung) · neumond dezember 2026 · neumond 2027 | A | monthly peaks | month pages (title leads with "Mondkalender", not "Vollmond") |
| Retrograde | merkur rückläufig 2026 / 2027 (bedeutung / termine / wie lange) · rückläufige planeten 2026 / 2027 / aktuell | B | around each retrograde | `/de/ruecklaeufige-planeten/` + year pages |
| Chinese horoscope | chinesisches horoskop 2027 (+ all 12 animals) · chinesisches horoskop berechnen · chinesisches horoskop 1962 / 1970 / 1979 / 1996 (by birth year) · chinesisches sternzeichen 1997 / 1998 / 1994 … · jahr der ziege 2027 (bedeutung / welche farben) · feuer ziege 2027 · chinesisches neujahr 2027 (tier / datum) | A | mid Jan to 6 Feb 2027 | `/de/chinesisches-horoskop/`, `/de/chinesische-sternzeichen/<tier>/` |

### 2.3 Adjacent clusters the site does not cover

| Cluster | Queries observed [AC] | Strength | Fit for 4mytarot [Inferred] |
|---|---|---|---|
| Numerology | lebenszahl berechnen (gratis / meisterzahl / online / und bedeutung) · lebenszahl 1 to 9 · numerologie rechner (gratis) · schicksalszahl berechnen | A | Good. One calculator page with nine number sections; same mechanics as the year card. |
| Angel numbers | engelszahlen (bedeutung / uhrzeit / berechnen) · engelszahl 111 / 222 / 333 / 444 / 555 / 1111 / 2222 · 1111 bedeutung (liebe / uhrzeit / spirituell) | A | Medium. One reference page is cheap; publishers (desired, fuersie) already hold it. Off-core. |
| Lenormand | lenormand karten (bedeutung / ziehen kostenlos / online ziehen / kombinationen) · lenormand tageskarte · lenormand online gratis | A | Later. Needs a deck with usable image rights, 36 card texts and a new tool. Large demand, large effort. |
| Kipper / Zigeunerkarten | kipperkarten (tageskarte / online / bedeutung) · zigeunerkarten kostenlos legen | B | No. Another deck each, and the second name is one I would not put on a new brand. |
| Pendulum / other oracles | pendel online gratis / ja nein · runen orakel (ja nein / kostenlos) · engelkarten ziehen kostenlos · ja oder nein rad / generator | B | Small. Mention "Ja-Nein-Orakel" on the yes/no page; no separate tools now. |
| Krafttier | krafttier + animal (fuchs, libelle, wolf …) · krafttier berechnen (kostenlos) · krafttier karte ziehen | B | No for now. Queries are per animal, so it needs a matrix of 50+ pages. |
| Baumhoroskop / Indianisches Horoskop | keltisches baumhoroskop (wer passt zu wem / schweiz) · baumhoroskop berechnen · indianisches horoskop berechnen | B | Later, as a single date-lookup page each. |
| Human Design | human design berechnen (kostenlos) · human design chart | A | No. Needs a full ephemeris chart engine and specialist content. |
| Dualseele / Seelenverwandte | dualseele funkstille · dualseele hat sich gegen mich entschieden · seelenverwandte test geburtsdatum | B | **Do not target.** These queries come from people in distress, and the pages that rank trade on false hope. |

## 3. The 34 most promising queries: page, competitors, recommendation

Recommended titles are complete strings (they include the brand suffix where one fits). All were length-checked: titles 60 characters or fewer, descriptions 155 or fewer. "Keep" means the current string is already right.

### 3.1 Tarot tools

| # | Query cluster | Our URL: what is there [Live] | Who has a strong page, and what it has that ours lacks | Recommendation |
|---|---|---|---|---|
| 1 | tarot online gratis · tarot karten legen kostenlos | `/de/` · title "Tarot Karten legen kostenlos online deutsch \| 4mytarot" · H1 "Klarheit für deinen Weg – Ziehe deine Karte." · 1,646 words · no "gratis" anywhere in title or H1 | [soultarot.de](https://www.soultarot.de/) (H1 "Tarot Online kostenlos – Kartenlegen", 20+ decks, FAQ) · [wahrheitskugel.de/tarot.html](https://www.wahrheitskugel.de/tarot.html) (H1 "Tarot kostenlos online", 20 spreads listed, cheat-sheet download) · [astrolymp.de/tarot/](https://www.astrolymp.de/tarot/) | **Retitle + new H1.** Title: `Tarot online gratis: Karten legen kostenlos \| 4mytarot` · Description: `Tarot online gratis: Karten legen kostenlos und mit sofortiger Deutung zu Liebe, Beruf und Entscheidungen. Alle 78 Karten, anonym, ohne Anmeldung.` · H1: `Tarot Karten legen – kostenlos online`. Swiss users type "gratis" first. Head term: 12+ months at best. |
| 2 | kartenlegen online gratis · kartenlegen kostenlos ohne anmeldung · kartenlegen online schweiz | `/de/tarot-legen-online-kostenlos/` · title "Kartenlegen kostenlos ohne Anmeldung – Tarot gratis \| 4mytarot" (62) · 401 words · no card draw on the page · Switzerland not mentioned | soultarot and wahrheitskugel as above. Many "kartenlegen gratis" results are phone hotlines ("gratisgespräch"), which we are not. | **Retitle + extend.** Title: `Kartenlegen online gratis: kostenlos mit Deutung \| 4mytarot` · Description: `Kartenlegen online gratis und ohne Anmeldung: Tarotkarten ziehen und kostenlos mit Deutung lesen. Was gratis ist, was Premium kostet, aus der Schweiz.` · Add: a one-card draw at the top, a section "Kartenlegen online in der Schweiz" (operator, CHF, no premium-rate phone line), a section "Kartenlegen kostenlos mit Deutung: was du bekommst". |
| 3 | tarot karte ziehen (kostenlos / online) | `/de/erste-karte/` · title "Erste Tarotkarte ziehen – Gratis & Anonym \| 4mytarot" · 785 words | same portals | **Retitle.** Title: `Tarot Karte ziehen: kostenlos, anonym & sofort \| 4mytarot` · Description: `Tarot Karte ziehen: eine Karte, kostenlos und anonym, mit sofort sichtbarer Deutung. Ideal als erster Schritt ins Tarot, ohne Anmeldung.` · H1: `Tarot Karte ziehen – kostenlos und anonym` |
| 4 | tarot legen anleitung · tarot legen lernen | `/de/tarot-legen-online/` · title "Tarot online: Tarotkarten ziehen & sofort deuten \| 4mytarot" · H1 "Tarot Karten legen – online, kostenlos & sofort" (same intent as the home page) · 723 words. Also `/de/ratgeber/erste-legung-tipps/` with title "Tarot legen Anleitung: Tipps für deine erste Legung". | [astrolantis Legesysteme](https://www.astrolantis.de/tarot-legesysteme/) (how to ask, how many cards, interpretation) | **Fix cannibalisation.** Five URLs currently chase "tarot kostenlos legen / ziehen" (home, this page, #2, #3, `/de/legung/`). Give this page the "how it works" intent only. Title: `Tarot legen online: so funktioniert deine Legung \| 4mytarot` (59) · H1: `Tarot legen online: so funktioniert es`. Leave "Tarot legen Anleitung" to the Ratgeber article, which already has it. |
| 5 | tarot 3 karten (ziehen / legung / kostenlos / online) | `/de/legung/` · title 65 characters (too long) "Tarot Legung mit 3 Karten: Liebe, Beruf & Entscheidung \| 4mytarot" · 972 words, tool | wahrheitskugel, soultarot ("3 Karten" spreads), tarot-secret (brand suggestion "tarot secret 3 karten ziehen") | **Retitle.** Title: `Tarot 3 Karten legen: kostenlos online \| 4mytarot` · Description: `Tarot mit 3 Karten kostenlos online legen: Thema wählen (Liebe, Beruf, Entscheidung), Karten ziehen und sofort die Deutung lesen. Ohne Registrierung.` · H1: `Tarot 3 Karten legen: Liebe, Beruf oder Entscheidung` |
| 6 | tarot ja nein (kostenlos) · ja nein orakel | `/de/ja-nein-tarot/` · title "Ja-Nein-Tarot kostenlos – 1 Karte ziehen \| 4mytarot" · 758 words · list of all 78 cards and a limits section (a real strength) | [soultarot Ja/Nein-Orakel](https://www.soultarot.de/orakel/ja-nein-orakel/) (892 words; sections "Wie zuverlässig…", "Ja/Nein-Orakel für die Liebe", links to pendulum and other oracles, named author in schema) | **Retitle + two sections.** Title: `Tarot Ja Nein kostenlos: Ja-Nein-Orakel online \| 4mytarot` · Description: `Tarot Ja Nein kostenlos: Frage stellen, eine von 78 Karten ziehen und sofort Ja, Nein oder Vielleicht lesen. Mit Deutung und Liste aller Ja-Nein-Karten.` · Add H2 `Ja-Nein-Tarot für Liebesfragen` and H2 `Wie zuverlässig ist ein Ja-Nein-Orakel?` (honest answer: it is a coin with a picture, useful for noticing your own reaction). |
| 7 | tarot tageskarte (ziehen / kostenlos) | `/de/tageskarte/` · title "Tarot Tageskarte heute ziehen – Kostenlos Deutsch \| 4mytarot" · H1 "Tarot Tageskarte online" · 924 words · one content H2 | [tarot.de Tageskarte](https://tarot.de/kartenlegen/tarot-tageskarte/) (1,265 words; H2s on what a daily card is, example questions, interpretation) · brigitte.de, astrowoche (brand suggestions) | **Retitle + extend.** Title: `Tarot Tageskarte ziehen: kostenlos & täglich neu \| 4mytarot` · Description: `Tarot Tageskarte kostenlos ziehen: eine Karte für heute mit Deutung und Reflexionsfrage. Täglich neu, auf Deutsch und ohne Anmeldung.` · H1: `Tarot Tageskarte kostenlos ziehen` · Add H2 `Fragen für deine Tageskarte` and H2 `Tageskarte für die Liebe` (autocomplete: "tarot tageskarte liebe"). |
| 8 | liebestarot kostenlos · tarot liebe · tarot liebt er mich | none (404). Related: `/de/legesysteme/liebeskreuz/`, 78 Liebe articles | [tarot.de Liebestarot](https://tarot.de/kartenlegen/liebestarot/) (1,245 words: widget, "Welche Fragen können Sie dem Tarot über die Liebe stellen?", interpretation; last modified 2023) · [wahrheitskugel Liebestarot](https://www.wahrheitskugel.de/liebestarot.html) (love daily card plus spreads grouped "Für Beziehungen / Für Singles / Ja oder Nein? / Passen wir zusammen? / Wie geht es weiter?") · [astrolantis "Liebt er mich?"](https://www.astrolantis.de/tarot-legesysteme/liebt-er-mich/) (5-card draw, positions explained, FAQ) | **Build (in progress).** Brief in section 4.1. |
| 9 | tarot geburtskarte berechnen · persönlichkeitskarte · wesenskarte | none (404) | [soultarot](https://www.soultarot.de/rechner/tarot-geburtskarte-berechnen/) (calculator plus 22-card overview, only about 200 words) · [birthcodex](https://www.birthcodex.com/tarot-geburtskarte) (960 words: method, "Geburtskarte und Seelenkarte unterscheiden", strengths and shadows, FAQ) · [wahrheitskugel "Welche Tarotkarte bin ich?"](https://www.wahrheitskugel.de/tarot/persoenlichkeitskarte.html) | **Build (in progress).** Brief in section 4.2. |
| 10 | tarot jahreskarte berechnen / 2027 | `/de/tarot-jahreskarte/` · title "Tarot-Jahreskarte 2027 berechnen – kostenlos & sofort" · 856 words, calculator, method, all 22 cards | tarot-treff.de (22 linked result pages), tarot-secret | **Keep title.** Extend only: give each of the 22 cards an anchor and a heading containing its number (`Jahreskarte 16: Der Turm`), because users search "tarot jahreskarte 16 / 18 / 11 / 9". No separate pages. |
| 11 | tarot legesysteme (liebe / pdf / zukunft / 3 karten …) | `/de/legesysteme/` · title "Tarot Legesysteme erklärt: 5 Legungen \| 4mytarot" · 613 words | [astrolantis](https://www.astrolantis.de/tarot-legesysteme/) (about 2,300 words, 20 spreads, question-led) · wahrheitskugel (20+) · kartenlegen-sofort (50+) | **Retitle + extend.** Title: `Tarot Legesysteme: 3 Karten, Liebe & Keltisches Kreuz` · Description: `Tarot Legesysteme im Vergleich: 3 Karten, Liebeskreuz, Keltisches Kreuz (5 und 10 Karten) und Entscheidungs-Spiegel. Positionen, Fragen und Beispiele.` · Add spreads over time: Zukunft (3 cards), Neujahrslegung (12), "Der Weg", a 4-card spread; a printable PDF of all layouts ("tarot legesysteme pdf"). |
| 12 | keltisches kreuz tarot (legesystem / bedeutung / legen / online gratis) | `/de/legesysteme/keltisches-kreuz/` is the **5-card** variant (468 words). The classic 10-card spread, which is what the query means, sits at `/de/legesysteme/keltisches-kreuz-10-karten/` (598 words) | [tarot.de](https://tarot.de/kartenlegen/keltisches-kreuz/), [tarot-secret](https://tarot-secret.com/das-keltische-kreuz-tarot/), wahrsager.de: all 10 cards, with a layout diagram and an online draw | **Retitle both** so the 10-card page carries the head term. 10-card: `Keltisches Kreuz Tarot: 10 Positionen & Bedeutung \| 4mytarot` · `Keltisches Kreuz im Tarot: alle 10 Positionen von Situation bis Ergebnis erklärt, mit Legebild, passenden Fragen und einem Beispiel zum Mitlesen.` · 5-card: `Kleines Keltisches Kreuz: Tarot mit 5 Karten \| 4mytarot` · `Das kleine Keltische Kreuz mit 5 Karten: Situation, Hindernis, Fundament, nahe Vergangenheit und Potenzial. Positionen, Fragen und ein Beispiel.` · Add a layout diagram to both (the description promises one). |
| 13 | tarot legesystem liebe / beziehung | `/de/legesysteme/liebeskreuz/` · title "Liebeskreuz Tarot: Legesystem für die Liebe \| 4mytarot" · 488 words | astrolantis (Liebes-Tarot, Ex-Tarot spreads), wahrheitskugel | **Retitle.** `Tarot Legesystem Liebe & Beziehung: Liebeskreuz \| 4mytarot` · `Tarot Legesystem für Liebe und Beziehung: das Liebeskreuz mit 5 Karten. Du, dein Gegenüber, Verbindung, Herausforderung und Ausblick, mit Beispiel.` |
| 14 | tarot legesysteme entscheidung | `/de/legesysteme/entscheidungsspiegel/` · title "Entscheidungs-Spiegel: Tarot bei Entscheidungen \| 4mytarot" | few dedicated pages seen | **Retitle.** `Tarot Legesystem Entscheidung: 3 Karten \| 4mytarot` · `Tarot Legesystem für Entscheidungen: 3 Karten zeigen Chance, Risiko und den inneren Kern. Kein Ja oder Nein, sondern Klarheit über deine Optionen.` |
| 15 | tarot 3 karten-legesystem / bedeutung | `/de/legesysteme/drei-karten/` · title "3-Karten-Legung: Tarot einfach erklärt \| 4mytarot" · 406 words | as #5 | **Retitle** (guide intent, so it does not fight `/de/legung/`): `Tarot 3-Karten-Legesystem: Bedeutung & Anleitung \| 4mytarot` · `Tarot 3-Karten-Legesystem: Vergangenheit, Gegenwart, Zukunft. Bedeutung der Positionen, Varianten, passende Fragen und ein Beispiel. Kostenlos legen.` · Add H2 `Varianten der 3-Karten-Legung` (Situation–Hindernis–Rat; Du–Gegenüber–Verbindung). |
| 16 | rauhnächte tarot · rauhnächte 2026 rituale · 13 wünsche | `/de/rauhnaechte/` · title "Rauhnächte 2026/27: 12 Nächte, 12 Tarotkarten \| 4mytarot" · 955 words · the 13 wishes are mentioned in one sentence only · nights start 24/25 Dec | [soultarot Rauhnächte](https://www.soultarot.de/rauhnaechte/) (1,494 words; own H2 "Das Ritual der dreizehn Wünsche", "Räuchern, Träume, Stille", FAQ; counts from 25 Dec to 6 Jan) | **Retitle + extend, this week.** Title: `Rauhnächte 2026/27: Tarotkarte ziehen, Daten & Rituale` · Description: `Rauhnächte 2026/27: für jede der zwölf Nächte eine Tarotkarte ziehen. Mit Daten, Fragen, Ritualen wie den 13 Wünschen und dem, was historisch belegt ist.` · Add H2 `Das Ritual der 13 Wünsche: Anleitung` (with a printable sheet: "13 wünsche rauhnächte pdf / vorlage kostenlos" are top suggestions), H2 `Wann beginnen die Rauhnächte? 21., 24. oder 25. Dezember` (explains why other sites count differently), H2 `Rauhnächte in der Schweiz`. |

### 3.2 Card meanings

| # | Query cluster | Our URL: what is there [Live] | Competitors | Recommendation |
|---|---|---|---|---|
| 17 | tarot karten bedeutung (liste / mit bilder / alle) | `/de/lexikon/` · title "Tarotkarten Bedeutung: Liste aller 78 Karten \| 4mytarot" · H1 "Tarotkarten-Lexikon" · 693 words. `/de/galerie/` has a competing title "Tarot-Galerie: 78 Karten Bedeutung & Bilder". | [Gala](https://www.gala.de/lifestyle/horoskope/tarotkarten-bedeutung--ihr-guide-zu-den-78-karten-22446848.html) (about 3,600 words, author) · [desired](https://www.desired.de/astrologie/tarotkarten-bedeutung-die-78-karten-im-ueberblick--01K2YSEQNFFBD2428WCMQJFRP3) (about 5,600 words, author) | **Retitle both, new H1.** Lexikon: `Tarot Karten Bedeutung: Liste aller 78 Karten \| 4mytarot` · `Tarot Karten Bedeutung als Liste: alle 78 Karten mit Kernbedeutung, umgekehrt, Liebe und Ja/Nein. Große und Kleine Arkana kostenlos nachschlagen.` · H1 `Tarot Karten Bedeutung: alle 78 Karten`. Galerie: `Tarot-Galerie: alle 78 Tarotkarten in Bildern \| 4mytarot` · `Alle 78 Tarotkarten als Bilder: Große Arkana, Stäbe, Kelche, Schwerter und Münzen im Überblick. Karte antippen und die Bedeutung im Lexikon lesen.` Publishers hold the head term; the gain is consistency for the long tail. |
| 18 | <Karte> tarot bedeutung / umgekehrt / liebe / ja oder nein / tageskarte | `/de/lexikon/<karte>-tarot-lexikon/` · title "Der Narr Tarot: Ja oder Nein, Gefühle & Jahreskarte" · about 2,200 words, 20+ sections. **The word "Bedeutung", the first modifier in every card's suggestion list, is not in the title.** | tarot-secret (brand suggestion on nearly every card), meine-kraft, schicksal.com | **Retitle all 78** by rule, see section 5.1. Example: `Der Turm Tarot Bedeutung: umgekehrt, Liebe & Ja oder Nein`. |
| 19 | <Karte> tarot liebe / bedeutung liebe | `/de/ratgeber/karten/<karte>-tarot-liebe/` · title "Der Turm Tarot Liebe: Bedeutung aufrecht & umgekehrt" · about 1,150 words. The lexicon page also has "Der Turm in der Liebe" and "umgekehrt in der Liebe". | as #18 | **Keep title. Decide the overlap from Search Console:** if the Liebe article earns no impressions after 8 weeks, fold it into the lexicon page and 301. Two indexable pages per card for the same query is the query-variation pattern the gap analysis warns about. |
| 20 | große arkana · kleine arkana · kelche tarot bedeutung | `/de/tarotkarten/<suit>/` · titles like "Große Arkana Bedeutung: alle 22 Karten erklärt" · 1,500 to 2,600 words | publishers | **Keep.** Autocomplete shows "große arkana 11 / 7 / 3 / 8": make sure each H2 on that page includes the number (`XVI · Der Turm (16)`). Fix `/de/tarotkarten/` returning 404 (create a hub or redirect to `/de/lexikon/`). |

### 3.3 Horoscopes and zodiac

| # | Query cluster | Our URL: what is there [Live] | Competitors | Recommendation |
|---|---|---|---|---|
| 21 | horoskop heute + sign | `/de/horoskope/heute/<sign>/` · title "Horoskop heute Widder: Tageshoroskop, Mond & Tageskarte" · 347 words, today's date correct | astrowoche, 20min, Erich Bauer (brand suggestions) | **Keep.** Very competitive; thin text. Any gain here comes from the trust work in the gap analysis, not from the title. |
| 22 | horoskop morgen + sign | none | astrowoche, schicksal.com, 365 (brand suggestions "horoskop morgen schicksal / 365") | **Build cheaply:** a visible section `Horoskop morgen für <Sternzeichen>` on the daily page (the generator already runs daily), not 12 new URLs. Promote to own pages only if Search Console shows impressions. |
| 23 | wochenhoroskop + sign · horoskop nächste woche | `/de/horoskope/woche/<sign>/` · title "Wochenhoroskop Widder \| Aktuelle Woche \| 4mytarot.com" · 287 words | astrowoche, harper's bazaar (suggestion) | **Retitle (12 pages).** `Wochenhoroskop <Sternzeichen>: Horoskop diese Woche \| 4mytarot` (58 with "Wassermann") · `Wochenhoroskop <Sternzeichen>: dein Horoskop für diese Woche mit Chancen, Herausforderungen, Mondstand und Tarotkarte der Woche. Kostenlos, jede Woche neu.` · Show the week's date range in the H1. "Nächste Woche" needs a second generated text; do it only if the text is real. |
| 24 | liebeshoroskop + sign (heute / diese woche) | `/de/horoskope/liebe/<sign>/` · title "Liebeshoroskop Widder \| Beziehung & Partnerschaft \| 4mytarot.com" (64) · 271 words · the description says "heute" but the page is weekly | astrowoche, brigitte | **Retitle (12 pages).** `Liebeshoroskop <Sternzeichen>: Singles & Paare diese Woche` · `Liebeshoroskop <Sternzeichen> für diese Woche: was die Sterne Singles und Paaren raten, mit Mondstand und Tarotkarte der Woche. Kostenlos lesen.` |
| 25 | horoskop 2027 / jahreshoroskop 2027 (+ sign) | none (404). Hub `/de/horoskope/` title still says 2026. | [astrolantis](https://www.astrolantis.de/horoskop-gratis/jahreshoroskop/2027/) (hub plus 12 sign pages, states NASA/JPL ephemerides) · [astrowoche](https://www.astrowoche.de/jahreshoroskop-2027-widder-65359.html) (900 words per sign: Glückstage, Liebe, Beruf und Geld, Gesundheit) · desired, monrose, web.de | **Build new, now.** Brief in section 6, idea 1. Hub retitle today: `Horoskop heute, Woche & 2027: alle 12 Sternzeichen` · `Horoskop heute und diese Woche für alle 12 Sternzeichen, dazu Liebe, Beruf und Finanzen, der aktuelle Mondstand und der Ausblick auf 2027. Gratis.` (use the "2027" half only once the year pages exist; until then end the title with "& Liebe"). |
| 26 | sternzeichen monate / daten · sternzeichen 22.10 · welches sternzeichen bin ich | `/de/sternzeichen/` · title "Sternzeichen: alle 12 Tierkreiszeichen mit Daten & Eigenschaften" (64) · 920 words · H2 "Was ist dein Sternzeichen?" | publishers; calculators | **Retitle + small tool.** `Sternzeichen Monate & Daten: alle 12 Tierkreiszeichen` · `Sternzeichen nach Monaten und Daten: alle 12 Tierkreiszeichen mit Zeitraum, Element, Planet und Eigenschaften. Dazu, welche Sternzeichen zusammenpassen.` · Add a date input "Welches Sternzeichen bin ich?" and one table month → signs with the change-over day. That single table answers the whole "sternzeichen 22.10 / dezember 21" family. |
| 27 | sternzeichen + sign (eigenschaften / mann / frau / datum) | `/de/sternzeichen/<sign>/` · title "Sternzeichen Widder: Eigenschaften, Liebe & Beruf \| 4mytarot" · H1 only "Widder" · about 1,100 words | schicksal.com, astrowoche, publishers | **Retitle + H1 + sections**, see section 5.2. Title: `Sternzeichen <Sternzeichen>: Eigenschaften, Datum & Partner` · H1: `Sternzeichen <Sternzeichen>: Eigenschaften, Datum und Partner` |
| 28 | welche sternzeichen passen zusammen (tabelle) | `/de/sternzeichen-vergleich/` · title "Welche Sternzeichen passen zusammen? Vergleich \| 4mytarot" · 817 words, pair selector · no table · description 110 characters | familie.de, fuersie.de, news.at (tables and lists) | **Extend, then retitle.** Add a 12 × 12 table (sehr gut / gut / herausfordernd) below the tool, then: `Welche Sternzeichen passen zusammen? Tabelle & Rechner` · `Welche Sternzeichen passen zusammen? Zwei Zeichen wählen und Liebe, Kommunikation, Vertrauen und Werte vergleichen. Mit Tabelle aller 12 Sternzeichen.` Do not use the word "Tabelle" before the table exists. |
| 29 | partnerhoroskop (berechnen / mit geburtsdatum kostenlos) | `/de/kompatibilitaet-analyse/` · title "Kompatibilitätsanalyse: westliche & chinesische Astrologie" · 628 words · no form in raw HTML | astro.com, noeastro (brand suggestion) | **Retitle only if the page really calculates from two birth dates** (not verified): `Partnerhoroskop: westliche & chinesische Sternzeichen`. Nobody searches "Kompatibilitätsanalyse". |
| 30 | aszendent berechnen (schweiz / kostenlos) · aszendent und mondzeichen berechnen | `/de/aszendent-berechnen/` · title "Aszendent berechnen – kostenlos & genau \| 4mytarot" · 1,282 words, working calculator with place search and time zone, returns sun and moon sign | [astrolymp Aszendent-Rechner](https://www.astrolymp.de/aszendent-rechner/) (very long page, per-ascendant texts) · astroschmid.ch, horoskop-paradies.ch (Swiss incumbents) | **Retitle.** `Aszendent berechnen: kostenlos, genau, mit Mondzeichen` · keep the description. Add H2 `Aszendent berechnen für Geburtsorte in der Schweiz` with two honest sentences (Swiss time zone history is handled; example Zürich) and make the time-zone default follow the chosen place. Later: 12 ascendant sections with anchors (`Aszendent Skorpion: Bedeutung und Wirkung`). |
| 31 | mondzeichen berechnen (kostenlos / schweiz / mit ort) | `/de/mondzeichen/` · title "Mondzeichen: Die 12 emotionalen Profile im Überblick \| 4mytarot" (63) · 1,102 words · **no calculator** | astroschmid, horoskop-paradies, brigitte (brand suggestions) | **Embed the existing calculator** (same component as the ascendant page, moon sign shown first), then: `Mondzeichen berechnen & Bedeutung der 12 Mondzeichen` · `Mondzeichen berechnen mit Geburtsdatum, Uhrzeit und Ort. Dazu die Bedeutung aller 12 Mondzeichen für Gefühle, Bedürfnisse und Beziehungen.` Until then keep the current title; a "berechnen" title without a calculator disappoints the visitor. |
| 32 | mondkalender heute / 2027 / schweiz · mond heute schweiz · nächster vollmond schweiz | `/de/mondkalender/` · title "Mondkalender 2026: Mondphasen, Vollmond & Mondzeichen" · 1,626 words · states "Schweizer Zeit (MEZ/MESZ)", next full and new moon with time | [sterngucker Mondkalender 2027](https://www.sterngucker.de/mond/mondkalender-2027/) (1,848 words, whole-year table, 12 full moons, special dates) · [starwalk Vollmondkalender 2027](https://starwalk.space/de/news/full-moon-calendar-2027) (3,100 words) · smart-rechner.de | **Retitle.** `Mondkalender Schweiz: Mond heute, Vollmond & Neumond 2027` · `Mondkalender für die Schweiz: Mond heute, nächster Vollmond und Neumond mit Uhrzeit (MEZ/MESZ), Mondzeichen jedes Tages und alle Monate 2027.` The Swiss angle is true and competitors are German. Plus the new year page (section 6, idea 2). |
| 33 | vollmond dezember 2026 (schweiz) · vollmond januar 2027 | `/de/mondkalender/<monat>-<jahr>/` · title "Mondkalender Januar 2027: Mondphasen & Mondzeichen" · 793 words · full moon time is on the page | starwalk (one article per month's full moon), stuttgarter-zeitung | **Retitle the month template** so "Vollmond" leads: `Vollmond <Monat> <Jahr>: Datum, Uhrzeit & Mondkalender` (54 with "September") · `Vollmond im <Monat> <Jahr> mit Datum und Uhrzeit (Schweizer Zeit), dazu Neumond, Halbmonde, das Mondzeichen jedes Tages und Mondpausen.` · H1 `Vollmond und Mondkalender <Monat> <Jahr>` · Add one line "Vollmond im Zeichen <Zeichen>" ("vollmond dezember 2026 sternzeichen" is a suggestion). Consider dropping 2024 and 2030 to 2035 from the sitemap: 96 of the 144 month pages are for years nobody searches now. |
| 34 | chinesisches horoskop 2027 (+ animal) · jahr der ziege 2027 | `/de/chinesisches-horoskop/` · title "Chinesisches Horoskop 2027: Tierzeichen berechnen & Jahre" · 1,133 words · the description does not mention 2027 · first H2 is about 2026 with the "des/der" slip. Animal pages: title "Chinesisches Sternzeichen Ziege 2027: Eigenschaften & Liebe", H1 "Ziege", no 2027 forecast section. | [astrowoche per animal](https://www.astrowoche.de/chinesisches-horoskop-2027-ratte-65417.html) (690 words each: Liebe, Beruf und Finanzen, Gesundheit, Mantra; published 27 Oct 2026) | **Retitle + extend by mid-January.** Hub: `Chinesisches Horoskop 2027: Jahr der Feuer-Ziege & Rechner` · `Chinesisches Horoskop 2027: Am 6. Februar beginnt das Jahr der Feuer-Ziege. Tierzeichen nach Geburtsjahr berechnen, mit Element, Charakter und Partnern.` · First H2 → `2027: Jahr der Feuer-Ziege (ab 6. Februar)`. Each animal page: H1 `Chinesisches Sternzeichen <Tier>`, H2 `Jahre der <Tier>` (fix the slip), new H2 `<Tier> im Jahr der Feuer-Ziege 2027` with Liebe / Beruf / Geld paragraphs. Hub: add H2 `Chinesisches Neujahr 2027: Datum und Tier`. |

Smaller retitles from the same check:

| URL | Current title | Proposed title | Why |
|---|---|---|---|
| `/de/ratgeber/` | Tarot für Anfänger: Karten deuten lernen deutsch \| 4mytarot | `Tarot Ratgeber: Tarot lernen, legen & Karten deuten` | The hub carries the same title idea as the article `/de/ratgeber/tarot-fuer-anfaenger/` |
| `/de/ratgeber/karten/` | Tarotkarten Deutung: Liebe, Beruf & Spiritualität \| Alle 78 Karten (66) | `Tarotkarten Deutung nach Thema: Liebe, Beruf, Entscheidung` | Too long; H1 must match (`Tarotkarten Deutung nach Thema`) |
| `/de/horoskope/karriere/<sign>/` | Berufshoroskop Widder \| Karriere & Erfolg \| 4mytarot.com | `Berufshoroskop <Sternzeichen>: Karriere diese Woche \| 4mytarot` | Says what period the text covers ("skorpion beruf heute / 2027" are the searched forms) |

## 4. Briefs for the two pages being built now

### 4.1 Liebestarot

Queries to serve on one page [AC]: liebestarot kostenlos · liebestarot online (kostenlos) · liebestarot karte ziehen · liebestarot legen · liebestarot legesystem · liebestarot kostenlos ja nein · tarot liebe kostenlos · tarot liebe zukunft · tarot liebe single kostenlos · tarot liebe ja nein · tarot liebt er mich (kostenlos / noch / ja nein) · was denkt er über mich tarot · was fühlt er für mich tarot · tarot beziehung online kostenlos.

What competitors offer [Live]: a draw widget at the top (tarot.de, astrolantis); spreads grouped by situation: Beziehung, Singles, Ja/Nein, "Passen wir zusammen?", "Wie geht es weiter?" (wahrheitskugel); a 5-card "Liebt er mich?" spread with the positions explained and an FAQ (astrolantis); a section on which love questions work (tarot.de). None of the four states limits clearly, and tarot.de's page is from 2023.

| Element | Recommendation |
|---|---|
| Slug | `/de/liebestarot/` |
| Title | `Liebestarot kostenlos: Karten für die Liebe ziehen` |
| Description | `Liebestarot kostenlos: Karten für deine Liebesfrage ziehen und sofort deuten, für Singles und Paare. Ohne Anmeldung, ohne Versprechen, mit klaren Grenzen.` |
| H1 | `Liebestarot kostenlos online` |
| Outline | 1. Tool: choose situation (Single / in Beziehung / unklar), draw 1 or 3 cards · 2. H2 `Liebestarot für Singles` · 3. H2 `Liebestarot für Paare und Beziehungen` · 4. H2 `Liebt er mich? Was Tarot dazu sagen kann – und was nicht` · 5. H2 `Was denkt oder fühlt er? Die Frage besser stellen` (turn it into "Was nehme ich wahr, was brauche ich?") · 6. H2 `Liebestarot mit Ja oder Nein` (link to the yes/no tool) · 7. H2 `Legesysteme für die Liebe` (link to Liebeskreuz) · 8. H2 `Die wichtigsten Liebeskarten` (Die Liebenden, Zwei der Kelche, Ass der Kelche, Zehn der Kelche, Drei der Schwerter, Der Turm; link each to its lexicon page) · 9. H2 `Grenzen des Liebestarots` · 10. FAQ |
| Sensitive-topic rules | No "kommt er zurück" promise, no "100 % treffsicher", no countdown or scarcity, no paid upsell placed directly under a painful result. The "liebt er mich" section must say plainly that cards cannot read another person's mind. A short line pointing to real help (Die Dargebotene Hand 143 in Switzerland) fits in the limits section. "tarot liebe mit namen" is searched, but a name field would imply the cards know the person: skip it. |
| Internal links | From `/de/`, `/de/legesysteme/liebeskreuz/`, `/de/ja-nein-tarot/`, `/de/horoskope/liebe/<sign>/` and the love section of all 78 lexicon pages. |

### 4.2 Tarot-Geburtskarte

Queries [AC]: tarot geburtskarte berechnen · tarot geburtskarte bedeutung · tarot geburtskarte 5 / 6 / 8 / 10 / 11 · tarot persönlichkeitskarte (berechnen gratis / 4 / 5 / 6 / 8 / 10 / 11 / der gehängte / tod) · tarot wesenskarte (2 / 6 / 7 / die liebenden) · tarot persönlichkeitskarte wesenskarte · lebenskarte tarot berechnen · lebenskarte tarot 3 / 4 / 6 / 7 / 8 · tarot seelenkarte berechnen · welche tarot karte bin ich.

People use five names for overlapping ideas. The page should explain the names once and show all results together; that is what the competitors do badly (soultarot: calculator and a list, about 200 words; birthcodex separates "Geburtskarte und Seelenkarte" and is the best text).

| Element | Recommendation |
|---|---|
| Slug | `/de/tarot-geburtskarte/` |
| Title | `Tarot Geburtskarte berechnen: Persönlichkeitskarte gratis` |
| Description | `Tarot Geburtskarte berechnen: Geburtsdatum eingeben und Persönlichkeits- und Wesenskarte sofort sehen. Mit Rechenweg und Bedeutung aller 22 Karten.` |
| H1 | `Tarot Geburtskarte berechnen` |
| Outline | 1. Calculator (date only) showing the arithmetic step by step · 2. H2 `Geburtskarte, Persönlichkeitskarte, Wesenskarte, Seelenkarte, Lebenskarte: was ist was?` (one small table of names and which number each is) · 3. H2 `So wird die Geburtskarte berechnet` (worked example; say which tradition is used and that other sites can show another card; the pairing of personality and soul card is commonly credited to Mary K. Greer, verify before naming her) · 4. H2 `Alle Geburtskarten von 1 bis 22` with one anchored H3 per card whose heading contains the number: `Geburtskarte 8: Die Kraft` (users search by number) · 5. H2 `Geburtskarte und Jahreskarte: der Unterschied` (link to `/de/tarot-jahreskarte/`) · 6. H2 `Welche Tarotkarte bin ich?` (short, answers that phrasing) · 7. FAQ |
| Watch | The numbering of Kraft (8) and Gerechtigkeit (11) differs between Rider-Waite and Marseille or Crowley. State which one the page uses, consistent with the year-card page. |
| Internal links | From the year-card page, the 22 Major Arcana lexicon pages (new section "<Karte> als Persönlichkeitskarte", see 5.1) and `/de/tarotkarten/grosse-arkana/`. |

## 5. Long-tail patterns that multiply across pages

The "10k keywords" idea is reachable as query combinations, not as pages. 78 card pages × about 14 real modifiers, 12 sign pages × about 20 modifiers, 132 sign pairs, 366 birthdays and the numbered cards add up to several thousand distinct queries that existing URLs can answer with one section each. Volume per query is unknown and mostly small; the value is in the sum.

### 5.1 The 78 tarot cards

Checked against three live lexicon pages: Der Turm, Ritter der Kelche, Drei der Schwerter. All three share the same section set, so the result applies to all 78.

| Modifier | Evidence it is searched [AC] | Covered on our card page? | Recommended heading (German) |
|---|---|---|---|
| bedeutung | First or second suggestion for all 17 cards tested | Yes: H1 "<Karte> – Tarot Bedeutung". **Missing from the title.** | Title rule below |
| umgekehrt / bedeutung umgekehrt | All 17 cards tested. Variant "auf dem kopf" (Turm, Liebende) | Yes: "<Karte> umgekehrt – Bedeutung" | Keep. Use "auf dem Kopf" once in that section's first sentence. |
| liebe / bedeutung liebe | All 17 cards tested | Yes: "<Karte> in der Liebe" and "umgekehrt in der Liebe", plus the separate Liebe article | Keep |
| beziehung | Hohepriesterin, Sonne, Turm | Partly: inside the love section, not named | Rename the love heading to `<Karte> in Liebe und Beziehung` |
| ja oder nein | 13 of 17 cards tested | Yes, but **the H2 appears twice** | Keep one `<Karte>: Ja oder Nein?`, delete the duplicate |
| tageskarte / als tageskarte | 14 of 17 cards tested | Yes: "<Karte> als Tageskarte" | Keep |
| gefühle | Stern, Welt, Teufel, Magier ("der stern tarot gefühle") | Yes: "<Karte> als Gefühle" | Keep |
| als person | Only Ritter der Kelche. Weak, mostly court cards | Yes: "<Karte> als Person" | Keep |
| gesundheit | Turm, Stern | Yes: "<Karte>: Gesundheit und Wohlbefinden" | Keep; must stay free of medical advice |
| beruf | Turm, Rad des Schicksals, Herrscherin | Yes: "<Karte> in Beruf und Finanzen" | Keep |
| jahreskarte | "tarot die welt als jahreskarte" | Yes on Major Arcana (Turm), correctly absent on Minor Arcana | Keep; put the number in the heading: `Der Turm als Jahreskarte (16)` |
| zukunft | Turm, Liebende | **No** | `<Karte> als Zukunftskarte` |
| kombination | "der turm tarot kombination", "tarot karten kombinationen deuten" | Partly: one FAQ question; the hub `/de/ratgeber/kombinationen/` has the material | `<Karte> in Kombination mit anderen Karten` (3 to 5 pairs, linking into the hub) |
| positiv | Turm, Teufel ("der teufel tarot positiv") | Partly: FAQ "Ist der Turm immer eine negative Karte?" | Only on the feared cards (Turm, Teufel, Tod, Mond, Gehängter, Drei, Neun and Zehn der Schwerter, Fünf der Kelche, Fünf der Münzen): `Die positive Seite der Karte <Karte>` |
| persönlichkeit / persönlichkeitskarte | "der turm tarot persönlichkeit", "persönlichkeitskarte der gehängte / tod", "wesenskarte die liebenden" | **No** | On the 22 Major Arcana only: `<Karte> als Persönlichkeitskarte` (link to the birth-card calculator) |
| sternzeichen | Narr, König der Stäbe | **No** | `<Karte> und Astrologie: Sternzeichen, Planet, Element` (use one stated correspondence system; fact-check each card) |
| zahl / number | "der turm tarot zahl", "tarot karte 9 / 3 / 8", "große arkana 11" | Partly (not checked in detail) | Put the number in the "Kernbedeutung" opening: "Der Turm ist die Karte 16 (XVI) der Großen Arkana." No new heading. |
| freundschaft | Turm only | No | Skip. One observation is too thin. |
| monatskarte | "der turm tarot monatskarte" only | No | Skip |
| zeitangabe | **Not observed for any card.** Only the generic "tarot zeitangaben" | No | Do not add 78 sections. One guide: `/de/ratgeber/tarot-zeitangaben/`, H1 `Tarot Zeitangaben: wann tritt etwas ein?` |
| finanzen / geld | Not observed as its own modifier | Covered inside Beruf | Nothing |

**Title rule for all 78 card pages** (current pattern: "<Karte> Tarot: Ja oder Nein, Gefühle & Jahreskarte"):
- If it fits in 60 characters: `<Karte> Tarot Bedeutung: umgekehrt, Liebe & Ja oder Nein` (Der Turm: 57 characters).
- Otherwise: `<Karte> Tarot Bedeutung: umgekehrt & Liebe` (longest names: Das Rad des Schicksals 57, Königin der Schwerter 56).
- Description pattern, written per card, not templated word for word: `<Karte> im Tarot: Bedeutung aufrecht und umgekehrt, in Liebe, Beruf und Gesundheit, als Tageskarte, als Person und bei Ja-oder-Nein-Fragen.`

The four additions (Zukunft, Kombination, Astrologie, and Persönlichkeitskarte on 22 cards) are about 256 new sections. Each must say something specific to the card. If they are generated from one prompt and read alike, they add scaled-content risk and no value; a reviewed batch of 22 Major Arcana first is the sensible test.

### 5.2 The 12 zodiac signs

Checked against `/de/sternzeichen/skorpion/`, `/de/horoskope/heute/skorpion/` and `/de/horoskope/woche/skorpion/`.

| Modifier | Evidence [AC] | Covered? | Recommended heading or action (German) |
|---|---|---|---|
| eigenschaften | "skorpion eigenschaften", "sternzeichen skorpion eigenschaften" | Partly: section is called "Persönlichkeitsprofil"; the word is only in the title | Rename H2 to `Eigenschaften des Sternzeichens <Sternzeichen>` |
| stärken und schwächen | "skorpion stärken und schwächen" | Partly: H3 "Stärken" and "Herausforderungen" | Rename to one H3 pair under `Stärken und Schwächen` |
| negativ | "skorpion eigenschaften negativ" | Partly (inside Herausforderungen) | Covered by the rename above |
| mann | "skorpion mann", "skorpion sternzeichen mann", "skorpion mann eigenschaften" (2nd suggestion for every sign tested) | **No** | `<Sternzeichen>-Mann: Eigenschaften und Liebe` |
| frau | "skorpion frau (eigenschaften)", "jungfrau frau eigenschaften" | **No** | `<Sternzeichen>-Frau: Eigenschaften und Liebe` |
| datum / zeitraum | "skorpion sternzeichen datum", "sternzeichen widder datum" | Partly: date badge "23.10 – 21.11" and a paragraph, no heading | `<Sternzeichen> Datum: von wann bis wann?` |
| element / symbol | "skorpion sternzeichen element", "symbol" | Partly: badge "Element Wasser", essay section | `Element, Planet und Symbol` (three lines, factual) |
| dekaden | "skorpion dekaden", "skorpion 3 dekade charakter" | Yes: H3 "Drei Dekane im Wasser" | Rename to `Die drei Dekaden des <Sternzeichen>` (users type "Dekade", not "Dekan") |
| liebe / beziehung | "skorpion eigenschaften liebe / beziehung" | Yes: "Liebe & Beziehungen" | Keep |
| beruf / berufe | "skorpion berufe", "berufe skorpion frau" | Yes: "Beruf & Karriere" | Rename to `Beruf: passende Berufe für <Sternzeichen>` |
| kind | "skorpion eigenschaften kind" | No | Optional later: `<Sternzeichen> als Kind` |
| was passt zu / partner | "was passt zu skorpion (frau / mann / am besten)", "was passt nicht zu skorpion", "welche sternzeichen passen zu skorpion" | Yes: "Kompatibilität" with Beste Partner / Gute Verbindungen / Herausfordernd | Rename H2 to `Welches Sternzeichen passt zu <Sternzeichen>?` |
| <A> und <B> | "skorpion und löwe" (all pairs) | Partly: the comparison tool; no text per pair on the sign page | Under the compatibility H2, one line per other sign (11 lines) linking to the comparison tool with the pair preselected |
| <A> mann und <B> frau | "skorpion mann und krebs frau" (ten suggestions each way, for every sign tested) | No | **No 264 pages.** Mention in the Mann and Frau sections which pairings are discussed most, linking to the comparison tool. Revisit only if Search Console shows impressions. |
| aszendent | "skorpion aszendent", "skorpion aszendent schütze" | **No** | `<Sternzeichen> und Aszendent` (three sentences and a link to the calculator) |
| mondzeichen <sign> | "mondzeichen skorpion (bedeutung / frau / mann)" | On `/de/mondzeichen/` as 12 short profiles | Give each profile on the moon-sign page an anchored H3 `Mondzeichen <Sternzeichen>: Bedeutung` |
| aszendent <sign> | "aszendent skorpion (bedeutung / frau / mann / aussehen)" | On `/de/aszendent-berechnen/` under "Die 12 Aszendenten im Überblick" | Anchored H3 `Aszendent <Sternzeichen>: Bedeutung und Wirkung` |
| horoskop heute | "skorpion horoskop heute", "horoskop skorpion heute" | Yes: daily page, linked from the sign page | Keep |
| horoskop morgen | "horoskop skorpion morgen", "skorpion morgen (liebe / beruf)" | **No** | On the daily page: `Horoskop morgen für <Sternzeichen>` |
| diese woche / nächste woche | "skorpion horoskop diese woche", "horoskop skorpion nächste woche" | Partly: this week only | Title fix in #23; "nächste Woche" only with a real second text |
| monat | "skorpion horoskop monat", "horoskop skorpion november 2026" | **No** | New monthly page (section 6, idea 6) |
| 2027 | "horoskop skorpion 2027", "skorpion liebe 2027", "skorpion beruf 2027" | **No** | New yearly page (section 6, idea 1); link from the sign page as `Jahreshoroskop 2027 für <Sternzeichen>` |
| liebe heute / liebeshoroskop | "skorpion liebeshoroskop (heute)" | Partly: weekly love page | Title fix in #24 |
| beruf heute / finanzen / gesundheit | "horoskop skorpion morgen finanzen / gesundheit / beruf" | Yes as weekly pages (about 260 words each) | Keep; consider merging per the gap analysis |

### 5.3 Other multiplying patterns

| Pattern | Evidence [AC] | Where to answer it | How |
|---|---|---|---|
| Birthday → sign: "sternzeichen 22.10", "sternzeichen dezember 21" | One suggestion per date | `/de/sternzeichen/` | One date table and a date input. Not 366 pages. |
| Birth year → Chinese sign: "chinesisches horoskop 1979", "chinesisches sternzeichen 1997" | Ten different years in two suggestion lists | `/de/chinesisches-horoskop/` | One full year table 1930 to 2031 with element and the exact New Year date, each year an anchor. The animal pages already list their years in the description. |
| Numbered cards: "tarot jahreskarte 16", "geburtskarte 8", "persönlichkeitskarte 11", "große arkana 7" | Many numbers per calculator | Calculator pages, Major Arcana hub | The number in the heading of each card block |
| Month + year: "vollmond januar 2027", "neumond dezember 2026", "mondkalender dezember 2026" | Each month | Month pages (exist) | Template retitle in #33 |
| Animal + 2027: "chinesisches horoskop 2027 hase" | All 12 animals | Animal pages (exist) | New section per #34 |
| Year: "merkur rückläufig 2027", "rückläufige planeten 2027" | Yes | `/de/ruecklaeufige-planeten/2027/` (exists, title already good) | Keep. Change the hub title to 2027 on 1 January. |

### 5.4 Where repetition becomes keyword stuffing: what "safe" means

Google's spam policy defines keyword stuffing as "filling a web page with keywords or numbers in an attempt to manipulate rankings", where the keywords often "appear in a list or group, unnaturally, or out of context", with the examples "Blocks of text that list cities and regions that a web page is trying to rank for" and "Repeating the same words or phrases so often that it sounds unnatural" ([Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies), fetched 7 Dec 2026). The same document defines scaled content abuse ("many pages are generated for the primary purpose of manipulating search rankings and not helping users") and doorway abuse ("Creating substantially similar pages that are closer to search results than a clearly defined, browseable hierarchy"). Those two are the larger risk for this site, as the gap analysis explains.

Safe:

| Do | Reason |
|---|---|
| One heading per real question, containing the modifier once, followed by text that answers it for this card or sign | That is a normal reference page. The current lexicon pages are built this way. |
| The modifier in the title only if the page has that section | A title that lists what the page contains is a description, not stuffing. |
| At most three modifiers in a title | More turns a title into a keyword list. |
| Natural variants once ("umgekehrt", "auf dem Kopf") | Covers the variant without repetition. |
| Tables for dates, years and numbers that a visitor would look up | They are the content. |

Crosses the line:

| Do not | Why |
|---|---|
| A block at the bottom such as "Der Turm Liebe, Der Turm Beruf, Der Turm Zukunft, Der Turm Ja Nein…" | Keywords in a list, out of context: the policy's first description. |
| "Skorpion Mann und Krebs Frau, Skorpion Mann und Löwe Frau…" as a text paragraph, or 264 near-identical pair pages | The list form is stuffing; the page form is doorway and scaled content. |
| Repeating the exact phrase in every sentence ("Die Tageskarte Tarot kostenlos ist eine kostenlose Tarot Tageskarte…") | "so often that it sounds unnatural". |
| Hidden text, or the same phrases in alt texts and title attributes of every image | Hidden text is its own spam policy. |
| A new URL per modifier (card × modifier, sign × modifier) | This is exactly the matrix that already hurt the site. |
| Sections that say the same thing for every card with the name swapped | Fails "adding value"; no keyword placement rescues it. |
| City lists ("Kartenlegen Zürich, Bern, Basel, Luzern…") | Named in the policy as an example. One honest section about Switzerland is fine. |

One thing to watch on the existing pages [Live]: every one of about 20 H2s on a lexicon page begins with the card's name ("Der Turm als Gefühle", "Der Turm als Person"…). That is defensible because each heading is a question people search, but it is the ceiling. New sections should not also repeat the full name in every paragraph, and the duplicated "Ja oder Nein?" H2 should go.

## 6. New page ideas, ordered by expected traffic against effort

| # | Page | Proposed slug, title, H1 | Evidence | Effort | Deadline |
|---|---|---|---|---|---|
| 1 | Jahreshoroskop 2027: hub and 12 sign pages | `/de/horoskope/2027/` · `Jahreshoroskop 2027: alle 12 Sternzeichen im Überblick` · H1 `Jahreshoroskop 2027` · sign pages `/de/horoskope/2027/<sign>/` · `Jahreshoroskop 2027 <Sternzeichen>: Liebe, Beruf & Geld` · Outline per sign: year in three sentences; Liebe 2027; Beruf und Geld 2027; first and second half-year; key dates from real transits; how the text was made. Description for the hub: `Jahreshoroskop 2027 für alle 12 Sternzeichen: Liebe, Beruf und Geld, die wichtigen Zeiträume des Jahres und wie die Texte berechnet wurden.` | "horoskop 2027" is the second suggestion for bare "horoskop"; every sign appears for both "horoskop 2027" and "jahreshoroskop 2027"; astrolantis, astrowoche, desired, web.de all have it | High: 13 pages with transits checked against an ephemeris (the site already computes retrogrades and moon data) and human review | **Now.** Demand runs from November to February; each week of delay costs. Keep the URL pattern for 2028. |
| 2 | Mondkalender 2027 / Vollmond 2027 Schweiz (year page) | `/de/mondkalender/2027/` · `Mondkalender 2027 Schweiz: Vollmond, Neumond & Mondphasen` · H1 `Mondkalender 2027 für die Schweiz` · Description: `Mondkalender 2027 für die Schweiz: alle Vollmonde und Neumonde mit Datum und Uhrzeit (MEZ/MESZ), Finsternisse und Mondzeichen. Zum Ausdrucken.` · Outline: table of all 12 full moons (date, time, sign); all new moons; eclipses and supermoons; links to the 12 month pages; print stylesheet or PDF | "mondkalender 2027", "…2027 schweiz", "…zum ausdrucken", "vollmond 2027 (januar / februar…)", "neumond 2027"; sterngucker and starwalk have year pages, both for Germany | **Low:** the data is already computed for the month pages | Before 31 Dec 2026 |
| 3 | Liebestarot | Section 4.1 | Strongest missing cluster | In progress | Before 14 Feb 2027 at the latest |
| 4 | Tarot-Geburtskarte | Section 4.2 | Five name variants, numbered suggestions | In progress | None |
| 5 | Chinese horoscope 2027 per animal (sections on 12 existing pages, plus hub fixes) | Row 34 | All 12 animals in autocomplete; astrowoche published in October | Medium: 12 reviewed sections | Live by 15 Jan 2027; New Year is 6 Feb 2027 |
| 6 | Monatshoroskop | `/de/horoskope/monat/<sign>/` (current month, year-free URL) · `Monatshoroskop <Sternzeichen> <Monat> <Jahr>: Liebe & Beruf` · H1 `Monatshoroskop <Sternzeichen>: <Monat> <Jahr>` | "monatshoroskop dezember 2026", "horoskop januar 2027" + every sign | Medium, recurring: 12 texts a month that must differ in substance, or it repeats the fake-freshness problem | First issue for January 2027, live by 28 Dec |
| 7 | Tarot Neujahrslegung / Silvester-Orakel | `/de/legesysteme/neujahrslegung/` · `Tarot Neujahrslegung 2027: 12 Karten für 12 Monate` · H1 `Tarot Neujahrslegung: 12 Karten für das neue Jahr` | "tarot neujahrslegung", "neujahrs tarot legen", "silvester orakel 2027 / kostenlos" | Low: reuses the spread template and the Rauhnächte draw | **By 20 Dec 2026**; otherwise next year |
| 8 | Lebenszahl-Rechner | `/de/lebenszahl-berechnen/` · `Lebenszahl berechnen: Numerologie-Rechner mit Bedeutung` · H1 `Lebenszahl berechnen` · Description: `Lebenszahl berechnen: Geburtsdatum eingeben, Rechenweg sehen und die Bedeutung der Zahlen 1 bis 9 sowie der Meisterzahlen 11, 22 und 33 lesen.` · Outline: calculator with steps; nine anchored number sections (`Lebenszahl 7: Bedeutung`); Meisterzahlen; difference to Schicksalszahl; limits | "lebenszahl berechnen", "lebenszahl 1" to "9", "numerologie rechner gratis" | Low: date arithmetic like the year card | None |
| 9 | Nächster Vollmond | `/de/vollmond/` · `Nächster Vollmond: Datum & Uhrzeit für die Schweiz` · H1 `Wann ist der nächste Vollmond?` · Outline: countdown, date, time, sign; next 12 full moons; link to the month page | "nächster vollmond (schweiz / zürich)", "vollmond heute (schweiz / bern / zürich)" | Low | None |
| 10 | Engelszahlen (one page) | `/de/engelszahlen/` · `Engelszahlen Bedeutung: 111 bis 999, 1111 & Uhrzeiten` · H1 `Engelszahlen und ihre Bedeutung` | "engelszahl 444 / 222 / 333 / 1111", "engelszahlen bedeutung uhrzeit" | Low to medium; off-core, publishers rank | None. Do last, and only as one page. |

Not recommended now: Lenormand (large demand, but a second deck, 36 texts and a tool), Krafttier, Kipper, Human Design, Geburtshoroskop (astro.com and astroschmid own it), and anything in the Dualseele or "Ex zurück" family.

Dates in this table that I verified or took from the November research: Chinese New Year 6 Feb 2027, Fire Goat (verified there against the Hong Kong Observatory). Full-moon times for 2027 were seen only in search summaries of starwalk and smart-rechner; the site's own calculation is the source to trust.

## 7. Other languages (existing page types only)

Autocomplete, 7 Dec 2026, each language queried for its main country (en: US, es: ES, it: IT, fr: FR, tr: TR). Volume unknown. Under the gap analysis, most non-German pages should stay out of the index until reviewed; these are the queries to aim the surviving tool pages at.

| Language | Top 5 queries worth targeting | Existing page type |
|---|---|---|
| English | free tarot reading (online) · yes or no tarot (free / accurate / cards list) · tarot card meanings (list / cheat sheet / upright and reversed) · tarot year card calculator 2027 · daily tarot card | home · yes/no · lexicon · year card · daily card. Also "tarot birth card calculator" once the German page exists. |
| Spanish | tarot gratis (3 cartas / tirada completa) · tarot sí o no (gratis / 1 carta) · tirada de tarot gratis · tarot del amor gratis (3 cartas) · carta del día tarot | home, 3-card reading · yes/no · reading · love page when built · daily card. "Los arcanos" in the suggestions is a competitor brand. |
| Italian | tarocchi gratis (amore / online) · tarocchi sì o no (risposta secca / una carta) · tarocchi significato delle carte · tarocchi amore gratis · carta del giorno tarocchi | home · yes/no · lexicon · love page when built · daily card |
| French | tirage tarot gratuit · tarot gratuit 3 cartes · tarot oui non (gratuit / réponse immédiate / 1 carte) · tarot amour gratuit · signification carte tarot | home · 3-card reading · yes/no · love page when built · lexicon. French users expect the Tarot de Marseille; a Rider-Waite site should say so. |
| Turkish | tarot falı bak (ücretsiz / tek kart / 3 kart) · evet hayır tarot (falı / kartı seç) · tarot kartları anlamları (ters düz / kısaca) · günlük tarot falı · yükselen burç hesaplama | home, first card, 3-card reading · yes/no · lexicon · daily card · ascendant calculator ("yükselen burç hesaplama" is the strongest calculator query seen in any language) |

Horoscope head terms in these languages ("horóscopo hoy", "oroscopo oggi", "horoscope du jour", "burç yorumları") belong to national media brands named in the suggestions (Paolo Fox, Branko, RTL, Esperanza Gracia, Hande Kazanova) and are not realistic.

## 8. Order of work [Inferred]

1. Today: the title and description changes in section 3 that need no content change (rows 1, 3, 5, 6, 7, 12 to 15, 17, 23, 24, 32, 33, 34, the card title rule, and the three small retitles). Fix the listed defects in section 1.
2. By 20 Dec: Rauhnächte additions (row 16), Neujahrslegung (idea 7), Mondkalender 2027 (idea 2).
3. By 31 Dec: Jahreshoroskop 2027 (idea 1), first Monatshoroskop (idea 6) if the texts can be made distinct.
4. By 15 Jan: Chinese 2027 sections (idea 5).
5. January: sign-page sections (5.2), Mondzeichen calculator embed (row 31), comparison table (row 28), then the card-page additions on the 22 Major Arcana (5.1).
6. Measure in Search Console per URL before repeating any pattern on all 78 or all 12 pages. This document has no demand figures; the Performance report is the only place they will appear.
