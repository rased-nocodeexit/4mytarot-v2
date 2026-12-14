# Market research TR, IT, FR: where organic traffic can come from (December 2026)

Research date: 14 December 2026. Same method and honesty rules as `docs/seo/KEYWORD-RESEARCH-2026-12.md` (German). Builds on `COMPETITOR-RESEARCH-2026-11.md`, `RANKING-GAP-ANALYSIS-2026-11.md` and `research-2026-11-19/content_quality_policy.md`. No code was changed.

## 0. How to read this

**Almost no search volumes exist in this document.** Two third-party figures were found and are labelled; everything else is ranked by observed evidence.

| Label | Meaning |
|---|---|
| **[AC]** | Google autocomplete, public suggest endpoint, 14 Dec 2026. TR `hl=tr&gl=tr`, IT `hl=it&gl=it`, FR `hl=fr&gl=fr`, plus `gl=be`, `gl=ch`, `gl=ca` for a subset. Seeds were expanded A–Z (Turkish and French alphabets incl. ç, ğ, ı, ö, ş, ü). Shows that people type a query, not how many. Brand names inside suggestions show who users already ask for. |
| **[Pub]** | A volume estimate published by a third party. Only two were found: Semrush public overview pages, database Italy and France, Nov 2026: **"calcolo ascendente" 110,000/month** ([oroscopo.grazia.it overview](https://www.semrush.com/website/oroscopo.grazia.it/overview/), where Grazia ranks 6th) and **"horoscope de demain" 60,500/month** ([cabinet-kld-voyance.fr overview](https://www.semrush.com/website/cabinet-kld-voyance.fr/overview/)). Semrush figures are model estimates, not Google data. |
| **[Live]** | Fetched from 4mytarot.com on 14 Dec 2026: title, description, robots, h1/h2, words in `<main>` (raw HTML, incl. buttons and link lists; compare orders of magnitude only). |
| **[Comp]** | A competitor page fetched on 14 Dec 2026 with the same script, or found via WebSearch. |
| **[Inferred]** | My judgement. |

Limits:
- **No Google results page was seen.** WebSearch is US-based; for TR/IT/FR queries it returned a mix of real local publishers and US/aggregator noise. "Competitor" means "established local site with a dedicated page for this query, observed in search results and/or as a brand in autocomplete", not a measured position.
- **Google Trends was not usable**: the explore API returned HTTP 429. No free relative-demand series was obtained.
- **No per-language Search Console data** exists in the repo. Nothing here says how the TR/IT/FR pages perform today.
- Some competitors block scripted fetches (virgilio.it 403, astrosofa.com Cloudflare, cnnturk.com, journaldesfemmes.fr). Their structure is described from search snippets only.
- Evidence strength used below: **A** = the query family appears in the base suggestion list and expands across every sign/card/number tested; **B** = clear suggestions but few variants; **C** = thin.

Raw autocomplete dumps (JSON, one file per language) are in the session scratchpad only, not in the repo.

## 1. Verdict per market

### 1.1 Turkish: "burç yorumları" is huge, and almost none of it is reachable

**[AC]** The base list for `burç yorumları` contains four personal brands and one media brand in the top ten: *mine ölmez, nuray sayarı, hande kazanova, onedio*. A–Z expansion adds about 30 more names: astrologers (Dinçer Güner, Filiz Özkol, Can Aydoğmuş, Aygül Aydın, Zeynep Turan, Öner Döşer, Demet Baltacı, Şenay Devi, Nilay Dinç…) and outlets (hürriyet/mahmure, milliyet, cumhuriyet, posta, habertürk, ntv, mynet, elle, indigo, kadınlar kulübü, beyaz tv). The same is true for `günlük`, `haftalık` and `aylık burç yorumları`. Many suggestions carry a date ("günlük burç yorumları 23 ekim 2025", "haftalık burç yorumları 14 20 aralık 2026").

**[Comp]** Daily results are dated news articles and photo galleries from national publishers (milliyet.com.tr/galeri/…, halktv.com.tr/yasam/…-gunluk-burc-yorumu, ntv.com.tr/astroloji-ve-burclar/galeri-…, cumhuriyet.com.tr/astroloji/…). Hürriyet runs per-sign hubs (`/mahmure/astroloji/koc-burcu/`, ~1,040 words, title still "Koç Burcu 2026").

**[Inferred]** This is a news and personality market. A daily per-sign text of ~320 words on a 10-month-old foreign domain, without a named Turkish astrologer and without Google News eligibility, will not rank for `burç yorumları`, `günlük burç yorumları` or `koç burcu günlük yorum`. The volume is real, the reachable share is close to zero for 12+ months. **Do not invest in the daily/weekly TR horoscopes as a traffic bet.**

What *is* reachable in Turkish is the evergreen long tail around the same audience, where users ask about a sign, a pairing, an ascendant or a number rather than a person:

| Family | Evidence [AC] | Why reachable [Inferred] |
|---|---|---|
| Sign traits | `koç burcu özellikleri` is the **first** suggestion for bare `koç burcu`, followed by `hangi ay`, `kadını özellikleri`, `erkeği özellikleri`, `yükseleni nedir` (same for akrep, ikizler…). 250 A–Z variants for `koç burcu` (çocuk, doğal taşı, elementi, gezegeni, anlaştığı burçlar…) | Evergreen, no personality brand in these suggestions |
| Ascendant per sign | `yükselen akrep özellikleri / kadını / erkeği / fiziksel özellikleri / saat kaç`; same for every sign tested | One URL per sign can own a family of ~8 queries |
| Moon sign | `ay burcu hesaplama` (+ tablosu, ücretsiz, doğum saati olmadan, yurtdışı), `ay burcu koç özellikleri / kadını / erkeği` | Tool intent; our ascendant engine already returns the moon sign |
| Compatibility pairs | `koç ve <x> uyumu` for all 11 partners; `akrep erkeği <x> kadını uyumu` and `koç kadını <x> erkeği uyumu` for all partners; `koç ve akrep anlaşır mı / evlilik uyumu / arkadaşlık uyumu`; `burç uyumu hesaplama (yüzde / yükselenli)` | Largest long-tail pool in Turkish; CNN Türk and Milliyet hold it with templated pages |
| Mirror hours / angel numbers | `saat anlamları` (11.11, 23.23, 00.00, 17.17, 14 14, 18.18, 20 20; "2026", "aşk"); `aynı saatlerin anlamı`; `melek sayıları` (111…555, 2222, "saat anlamları") | No dominant brand seen in the suggestions |
| Numerology | `numeroloji` (256 variants), `numerolojide 7 sayısının anlamı`, `yaşam yolu sayısı 1–11`, `kader sayısı hesaplama / 9 olanların özellikleri`, `kişisel yıl sayısı (hesaplama, 1–9)` | Calculator already live |
| Tarot | `tarot falı bak (tek kart / 3 kart / ücretsiz / evet hayır)`, `evet hayır tarot (kartı seç / anlamları)`, `<kart> tarot evet hayır` for ~20 cards, `tarot kartları anlamları (ters düz / kısaca)` | Tools exist; competitors are small sites (tarotika) and forums |
| 2027 yearly | `2027 burç yorumları` + every sign; `koç burcu 2027 (yorumları / neler bekliyor / kariyer)` | Seasonal, Nov–Feb. **[Live]** Hürriyet's yearly pages still said 2026 on 14 Dec |

Turkish-specific signals:
- Religious modifiers appear on almost every family: `burç yorumları caiz mi / günah mı / dinen uygun mu`, `tarot falı haram mı`, `numeroloji caiz mi diyanet`. See section 5.
- Turkish card names differ from the site's: users type **Joker** (site: Deli), **Azize** (site: Başrahibe), **Aziz** (site: Başrahip), **Araba** (site: Savaş Arabası). Mahkeme and Kule match the site. All of these expand to `anlamı / aşk / evet hayır / ters` [AC]; the site's own names are searched too, with fewer variants. `tarot joker kartı` is in the base list for bare `tarot`.
- Weak in Turkish: `yarınki burç yorumu` (no A–Z expansions; `koç burcu yarın` has 3 suggestions), `çin burcu 2027` (one expansion), `ocak 2027 burç yorumları` (nothing).
- `kahve falı` is large (`kahve falı bak / ücretsiz / baktır ücretsiz / promptu`) but is a photo-reading app market. Assessed in section 5: not for this site.

### 1.2 Italian: brand market at the top, ascendant and 2027 below it

**[AC]** `oroscopo` heads are owned by names: Paolo Fox (incl. "latte e miele", "ai fatti vostri", "classifica"), Branko, Barbanera, Simon and the Stars, Ginny, Ada Alberti, Antonio Capitani, Blasting News "stelline", fanpage, Grazia, Elle, Sorrisi e Canzoni. `oroscopo oggi`, `oroscopo domani`, `oroscopo settimana prossima` each have 165–186 A–Z variants, most of them branded.

Italian-specific formats:
- **Classifica**: `classifica segni zodiacali oggi / prossima settimana / 2027`, `segni fortunati 2027 (classifica / paolo fox / branko)`, `oroscopo 2027 segni fortunati / sfortunati`. A ranking of the 12 signs is a standard Italian product ([Comp] oroscopo.it has `/classifica-dei-segni/` updated daily).
- **Decadi**: `oroscopo 2027 gemelli prima / seconda / terza decade`.
- **Ascendente**: `calcolo ascendente` is the largest single non-brand astrology query found in any of the three markets (**110,000/month [Pub]**). `ascendente <segno> caratteristiche / donna / uomo / discendente / caratteristiche fisiche` for every sign tested; `segno ariete ascendente <x>` for 9 partners.
- **Luna**: `luna nel segno (oggi / calcolo / significato)`, `segno lunare (calcolo / <segno>)`, `calcolo luna e ascendente`.
- **Ore doppie**: `numeri angelici (doppi / 17 17 / da 0 a 100)`, `ore doppie 17 17 / 19 19 / 22 22 / 11 11`, `orari doppi`, `11 11 significato (in amore / fiamme gemelle / lavoro)`.
- **Affinità**: `ariete e <x> vanno d'accordo` for 9 partners; `ariete e scorpione (amore / amicizia / coppia / litigio)`; `affinità di coppia segni zodiacali (percentuale / date di nascita / tabella)`.
- **Tarocchi names**: Italians search Marseille names alongside Rider-Waite: `il bagatto` and `il mago`, `il papa` (far more variants than `ierofante`), `la papessa`, and `jodorowsky` / `gabriella` / `marsiglia` modifiers. The site already uses "Il Papa" in titles. `significato` is the first modifier for every card tested.
- Weak in Italian: `numerologia 2027` returns Portuguese/Spanish suggestions; `anno personale 2027` nothing.

**[Inferred]** Italy offers the least for a newcomer on horoscopes. The ascendant cluster and the 2027 seasonal window are the realistic entries.

### 1.3 French: the richest long tail, four countries

**[AC]** Heads are branded too: RTL/RTL2, France Bleu (Catherine Viguié), Christine Haas, Evozen, Asiaflash, Astrocenter, Elle, Femme Actuelle, Figaro, 20 Minutes; plus Belgium (Bel RTL, Patricia Millis), Switzerland (20 minutes, Femina), Canada (Noovo, Ginette Blais).

But French has the widest set of non-brand per-entity families:

| Family | Evidence [AC] |
|---|---|
| Tomorrow | `horoscope demain` + all 12 signs, `+ amour / travail / femme / homme / 3ème décan`, `horoscope après demain`; **"horoscope de demain" 60,500/month [Pub]** |
| 2027 | `horoscope 2027` + every sign, `+ 1er / 2eme / 3eme décan`, `+ femme`, `horoscope année 2027`, `horoscope 2027 mois par mois` (CH) |
| Mirror hours | `heure miroir` + 10 hours in the base list alone (22h22, 11h11, 21h21, 17h17, 13h13, 18h18, 23h23, 12h12, 19h19…), `11h11 signification (amour / argent / travail / célibataire)`, `heure miroir ange gardien / amour / argent / bon ou mauvais signe`; same in BE, CH, CA |
| Numerology | `chemin de vie 1…11` in the base list; `chemin de vie 7 (en amour / en 2027 / compatibilité / femme)`; **`année personnelle 2027`, `calcul année personnelle 2027`, `année personnelle 1…9 en 2027`**, `numérologie 2027 (année 2 / calcul gratuit)` |
| Ascendant / moon | `calcul ascendant (fiable / et signe lunaire / belgique / suisse / québec)`, `ascendant <signe> (femme / homme / physique / compatibilité)`, `signe lunaire <signe> (femme / homme / en amour / compatibilité)` |
| Compatibility | `bélier et <x>` for 10 partners, `compatibilité bélier <x>`, `bélier et scorpion (amitié / amour / femme / au lit / au travail)`, `compatibilité signe de feu et de terre` |
| Chinese 2027 | `horoscope chinois 2027` + all 12 animals (incl. both `buffle` and `boeuf`), `signe chinois 2027`, `année de la chèvre de feu 2027` |
| Moon | `pleine lune décembre 2026 (date / signe / belgique)`, `pleine lune janvier 2027 (québec)`, `pleine lune février / avril 2027` |
| Tarot | `tirage tarot gratuit (amour / oui non / 3 cartes / en ligne réponse immédiate)`, `tarot oui non (gratuit / 1 carte / fiable)`, `signification carte tarot <carte>`; Marseille names dominate: `bateleur`, `maison dieu`, `le pape`, `papesse`, `deniers`, and `combinaison` / `association` as modifiers |
| Signs by date | `signe astrologique décembre / du 13 décembre / fin novembre`, `signe astrologique <signe> femme / homme / caractère` |

**[Comp]** mon-horoscope-du-jour.com is the structural leader across these families: per-sign tomorrow pages (~1,410 words: humeur, amour, argent, travail, loisirs, lucky numbers, decan, top/flop, celebrity synastry), per-pair compatibility pages (~1,250 words, four gender sections), per-hour mirror-hour pages (~1,100 words, angel + tarot interpretation), and a 2027 personal-year page. Its yearly per-sign 2027 URL returned 404 on 14 Dec; it publishes 2027 as articles and monthly pages. noovomoi.ca (Canada) published per-sign 2027 pages on 2 Dec with a named astrologer.

**[Inferred]** French is the best market for 4mytarot: four countries, the most non-brand modifiers, and families (mirror hours ↔ tarot arcana, personal year ↔ year card) that fit a tarot site better than a horoscope site. The site's French tarot naming already follows Marseille (Le Bateleur, Le Mat, La Maison Dieu, Deniers), which is right for this market.

### 1.4 One cautionary competitor

my-zodiac-ai.com, a multilingual AI astrology site, surfaced in WebSearch for TR, IT and FR 2027 yearly queries and per-pair compatibility, but its `/tr|it|fr/horoscope-2027/<sign>` URLs returned **410 Gone** on 14 Dec [Live]. The cause is unknown. It is consistent with the scaled-AI-content risk described in `content_quality_policy.md`, and is the pattern 4mytarot must not repeat.

## 2. What 4mytarot has today in TR/IT/FR [Live]

420 URLs per language are in the sitemaps (437 German). All checked pages return 200, `index, follow`, self-canonical.

| Page type | TR | IT | FR | Observation |
|---|---|---|---|---|
| Home | 1,616 w, title "Ücretsiz Tarot Falı Online – Kartını Çek" | 1,962 w | 2,091 w | H1 in all three is a slogan ("Yolun için netlik – Kartını çek.") with no search term |
| Horoscope hub | title "Burç Yorumları **2026**…" (64 ch) | "Oroscopo **2026**…" (65 ch) | "Horoscope **2026**…" | Still 2026; titles too long |
| Daily per sign | 320 w | 417 w | 411 w | Today's date correct; TR title has no "bugün" |
| Weekly per sign | 281 w, title 65 ch | 327 w | 357 w | Thin |
| Life-area per sign | 250 w (love) | — | — | Thin, weekly text |
| Monthly per sign | 643 w, January 2027, "Bu metinler nasıl hazırlanıyor" section | 738 w | 799 w | Best astrology template in these languages; already shows January |
| Yearly 2027 | **404** (`/tr/burclar/2027/`) | none | none | German only (`src/routes/yearly.ts`) |
| Sign profile | **271 w**, H1 "Koç" | 312 w, H1 "Ariete" | 318 w, H1 "Bélier" | Far below the competitor pages for the biggest evergreen family; H1 is the bare sign name |
| Signs hub | 203 w | — | — | No date table, no "which sign am I" lookup |
| Ascendant calculator | 1,135 w, real tool, FAQ | 1,392 w | 1,487 w | Good; 12 ascendants only in an overview list |
| Moon signs | **370 w, no calculator** | 472 w, no calculator | 489 w, no calculator | The ascendant tool already computes the moon sign |
| Compatibility tool | 1,312 w, table, H1 "Burç Karşılaştırması" | 1,425 w | 1,460 w | Title is good; H1 uses the internal word, not "uyumu / affinità / compatibilité" |
| Chinese hub | 1,068 w | 1,143 w | 1,218 w | First H2 "2026 – Yılı At" / "2026 – Anno del/della Cavallo" / "2026 – Année du/de la Cheval": stale year and template slip in all three |
| Chinese animal | 900 w, H1 "Keçi" | 1,174 w | 1,339 w | No 2027 section (`chineseHoroscope2027.ts` is German only) |
| Life path calculator | 3,712 w | 4,625 w | 4,948 w | Strong; per-number sections exist |
| Next full moon | 429 w | 497 w | 534 w | Times in CET/CEST only (wrong for Québec) |
| Moon calendar month | title "Ay Takvimi Ocak 2027: Ay Evreleri ve Burçlar" | — | "Calendrier lunaire janvier 2027 : phases et signes" | "Dolunay / luna piena / pleine lune" not in the title |
| Retrogrades 2027 | 585 w, title has "Merkür Retrosu" | 630 w | 700 w | Good |
| Yes/no tarot | 425 w | 556 w | 587 w | Good structure |
| Love tarot | 1,043 w | 1,313 w | 1,430 w | Good |
| Lexicon hub | 612 w, H1 "Tarot Sözlüğü" | 693 w | 660 w | One content H2; H1 is not the search term |
| Lexicon card | 1,762 w (Deli), 672 w (Başrahip) | 2,244 w | 2,135 w | FR shows the H2 "L'Étoile : oui ou non ?" **twice** (same defect as German) |
| 404 page | German text "Seite nicht gefunden" on `/tr/…` | | | Wrong language |

Other defects seen:
- **TR card slugs lost the dotless ı**: `/tr/sozluk/savas-arabas-tarot-lexikon/`, `kader-cark-…`, `as-lan-adam-…`, `as-klar-…`, `y-ld-z-…`. Not worth a migration now; do not copy the pattern into new slugs (`src/routes/astro.ts` `slugify` handles ı correctly).
- TR Chinese slugs `oekuez`, `koepek` (German transliteration) are still in the sitemap.
- Guide slugs in all three languages are German (`/fr/guide/erste-legung-tipps/`, `/it/guida/tarot-fuer-anfaenger/`).

## 3. Top opportunities per language

Score = **D × F × E** (max 27). D = demand evidence (A 3, B 2, C 1). F = feasibility for a young, low-authority domain (3 high, 2 medium, 1 low). E = effort (3 low, 2 medium, 1 high). Seasonal items get a deadline column; a high score with a missed deadline is worth nothing until next year.

Rules that apply to **every** new page below (from `content_quality_policy.md` and section 5):
- Write from facts the site computes (ephemeris, dates, numbers) and from **reviewed German originals translated and reviewed by a native speaker**, not separately generated per language. Translation of reviewed originals is the safe case in the policy research; separate AI generation per language is the risk case.
- Each page carries the "how these texts are made" section the monthly pages already have.
- No page goes live without a native read. If no TR/IT/FR reviewer is available, ship fewer pages.

### 3.1 Turkish

| # | Opportunity (evidence) | Target URL | Title / H1 | Content requirements | Competitors to beat | D·F·E | Deadline |
|---|---|---|---|---|---|---|---|
| T1 | **Tarot card names users type** [AC: joker, azize, aziz, araba + anlamı / aşk / evet hayır / ters] | existing `/tr/sozluk/<kart>-tarot-lexikon/` | e.g. `Deli (Joker) Tarot Kartı Anlamı: Ters, Aşk, Evet Hayır` (54) · H1 `Deli (Joker) Tarot Kartı Anlamı` | Put the common alias in title, H1 and first sentence for Deli (Joker), Başrahibe (Azize), Başrahip (Aziz), Savaş Arabası (Araba); `/tr/sozluk/hierophant-tarot-lexikon/` is only 672 words against ~1,760 for Deli, so bring it to the same depth | tarotika (brand in AC), forums | 3·3·3 = **27** | none |
| T2 | **Moon sign calculator** [AC: ay burcu hesaplama + 96 variants; ay burcu <burç> özellikleri / kadını / erkeği] | existing `/tr/ay-burclari/` | `Ay Burcu Hesaplama: Ücretsiz ve 12 Ay Burcunun Anlamı` (53) · H1 `Ay Burcu Hesaplama` | Embed the ascendant calculator component with the moon sign shown first; "doğum saati olmadan" note (the moon changes sign every ~2.5 days, so say when the time matters); 12 anchored H3 `Ay Burcu Koç: Özellikleri` with kadın/erkek paragraphs | astro-seek, astrokora, hesaplama.net, yorumcu, burcistan, onedio (all in AC) | 3·2·3 = **18** | none |
| T3 | **Signs by date** [AC: burçlar ve tarihleri, hangi burç hangi ay, 22 kasım hangi burç akrep mi yay mı, bugün doğanların burcu] | existing `/tr/burc-isaretleri/` (203 w) | `Burçlar ve Tarihleri: Hangi Burç Hangi Ay?` (42) · H1 `Burçlar ve Tarihleri` | One date table month → signs with cusp days; a date input "Hangi burçsun?"; cusp section ("22 kasım akrep mi yay mı?") explaining the yearly shift | hürriyet, milliyet, listelist | 3·2·3 = **18** | none |
| T4 | **Life path / kader sayısı / kişisel yıl** [AC: yaşam yolu sayısı 1–11, kader sayısı hesaplama / 9 olanların özellikleri, kişisel yıl sayısı hesaplama / 1–9] | existing `/tr/yasam-yolu-sayisi-hesaplama/` | `Yaşam Yolu (Kader) Sayısı Hesaplama ve Anlamları` (48) | Number in every H3 (`Yaşam yolu sayısı 7: anlamı`); a section `Kişisel yıl sayısı 2027` with its own small calculator (day + month + 2027, reduced) | numerology blogs | 3·2·3 = **18** | personal-year part by 31 Dec |
| T5 | **Yearly 2027: hub + 12** [AC: 2027 burç yorumları + every sign; koç burcu 2027 neler bekliyor / kariyer] | `/tr/burclar/2027/`, `/tr/burclar/2027/koc/` (route exists for `de`; add `tr` to `YEARLY_HOROSCOPE_YEARS`) | Hub `2027 Burç Yorumları: 12 Burç İçin Yıllık Yorum` (46) · Sign `Koç Burcu 2027 Yorumu: Aşk, Kariyer ve Para` (43) · H1 `Koç Burcu 2027 Yıllık Yorumu` | Translate `src/core/data/yearlyHoroscope/de-2027.ts` (transits are computed and test-checked); native review; keep "how made" section | Hürriyet/Mahmure (still 2026 on 14 Dec), Milliyet, astrosofa.com/tr (2026), named astrologers in AC | 3·2·2 = **12** | **live by 22 Dec**; demand runs to Feb |
| T6 | **Sign profile pages, rebuilt** [AC: `koç burcu özellikleri` is the 1st suggestion; kadını, erkeği, hangi ay, yükseleni nedir, anlaştığı burçlar, elementi, gezegeni, doğal taşı] | existing `/tr/burc-isaretleri/<burc>/` (271 w) | `Koç Burcu Özellikleri: Kadını, Erkeği ve Tarihleri` (50) · H1 `Koç Burcu Özellikleri` | ≥1,200 words of sign-specific text: tarih (hangi ay), element/gezegen/nitelik, genel özellikler, güçlü/zayıf yönler, **Koç kadını**, **Koç erkeği**, aşk ve uyumlu burçlar (11 lines linking to the pair tool), kariyer, yükselen ve ay burcu (link to tools), sık sorulanlar | Hürriyet, Habertürk, Milliyet, listelist, gazeteoksijen | 3·2·2 = **12** | none |
| T7 | **Ascendant per sign (12 pages)** [AC: yükselen <burç> özellikleri / kadını / erkeği / fiziksel özellikleri / saat kaç, for every sign tested] | `/tr/yukselen-burc/akrep/` (new folder; hub = the calculator) | `Yükselen Akrep Özellikleri: Kadını, Erkeği, Görünüşü` (52) · H1 `Yükselen Akrep Özellikleri` | Per ascendant: genel, kadın, erkek, dış görünüş (careful: tendencies, not physiognomy claims), 12 "Güneş X + yükselen Y" short paragraphs (the Milliyet pattern), which birth hours tend to give it (computed for Istanbul), link to calculator | [Comp] Milliyet `/pembenar/astroloji/yukselen-burc-hesaplama/akrep-burcu/` (2,932 w, 12 sun+asc H2s), Habertürk, CNN Türk | 3·2·2 = **12** | none |
| T8 | **Mirror hours (saat anlamları)** [AC: saat anlamları 11.11 / 23.23 / 00.00 / 17.17 / 14 14 / 18.18 / 20 20; 22.22 anlamı aşk; aynı saatlerin anlamı; melek sayıları] | `/tr/saat-anlamlari/` | `Saat Anlamları: 11.11, 22.22 ve Tüm Aynı Saatler` (48) · H1 `Aynı Saatlerin Anlamı` | One hub with 24 anchored H2/H3 (`11.11 saat anlamı`), each with number meaning and the Major Arcana card of the same number (the site's own lexicon), an honest "neden sürekli aynı saati görüyorum?" (attention bias) section; melek sayıları 111–999 as a section | no dominant brand in AC; content farms | 3·2·2 = **12** | none |
| T9 | **Compatibility per pair (78)** [AC: koç ve <x> uyumu ×11; akrep erkeği <x> kadını uyumu ×10; koç ve akrep anlaşır mı / evlilik / arkadaşlık] | `/tr/burc-karsilastirma/koc-ve-akrep/` | `Koç ve Akrep Uyumu: Aşk, Evlilik ve Arkadaşlık` (46) · H1 `Koç ve Akrep Burç Uyumu` | One page per unordered pair (78 incl. same sign), with H2s for aşk, evlilik, arkadaşlık, **Koç kadını–Akrep erkeği** and **Akrep kadını–Koç erkeği** (no separate gendered URLs), element/modality logic from `zodiacCompatibility.ts`, the tool preselected | [Comp] CNN Türk (one page per man/woman pair), Milliyet burç uyumu (2,117 w), Posta/Sabah galleries | 3·2·1 = **6** | Phase 2 (after T6/T7); Valentine's if ready |
| T10 | Full moon / new moon months [AC: dolunay ne zaman, ocak 2027 dolunay, dolunay aralık 2026] | existing `/tr/ay-takvimi/ocak-2027/`, `/tr/dolunay/` | Month: `Ocak 2027 Dolunay ve Yeniay: Tarih, Saat, Ay Burcu` (50); `/tr/dolunay/`: `Dolunay Ne Zaman? Sonraki Dolunay Tarihi ve Saati` (49) | Show Turkey time (UTC+3, no DST) next to CET, since the audience is in Turkey | ntv, haber sites | 2·2·3 = **12** | Jan template by 20 Dec |

Not worth it in Turkish now: tomorrow horoscope (B·1·2 = 4: a "Yarın" box on the daily page at most), Chinese 2027 per animal (C/B: only a hub section `2027 Çin yılı: Keçi yılı`), doğum haritası (astro-seek / astro.com own it).

### 3.2 Italian

| # | Opportunity (evidence) | Target URL | Title / H1 | Content requirements | Competitors to beat | D·F·E | Deadline |
|---|---|---|---|---|---|---|---|
| I1 | **Lexicon retitle** [AC: `significato` first modifier for every card; il papa, il bagatto/il mago, la papessa + amore / sì o no / rovescio / abbinamenti] | existing `/it/lessico/<carta>-tarot-lexikon/` | Rule: `<Carta> tarocchi: significato, amore e sì o no` e.g. `Il Papa tarocchi: significato, amore e sì o no` (46) | Add "(il Bagatto)" alias to Il Mago in H1/intro; delete duplicate "sì o no" H2 if present; `abbinamenti` heading only where the page links to combinations | tarot portals, Gabriella/Jodorowsky brands | 3·3·3 = **27** | none |
| I2 | **Numero del destino per number** [AC: numerologia numero del destino 2…11; numerologia 7 / 4 / 6] | existing `/it/calcolo-numero-del-destino/` | keep title | The number in each H3 (`Numero del destino 7: significato`), anchors linkable from the lexicon | blogs | 3·3·3 = **27** | none |
| I3 | **Moon sign calculator** [AC: luna nel segno (oggi / calcolo / significato), segno lunare calcolo / <segno>, calcolo luna e ascendente] | existing `/it/segni-lunari/` | `Segno lunare: calcolo gratis e significato dei 12` (49) · H1 `Calcolo del segno lunare (Luna nel segno)` | Embed the calculator; 12 anchored H3 `Luna in Scorpione: significato`; one line "La Luna oggi è in …" linking to the moon calendar (catches `luna nel segno oggi`) | astro-seek, Astra, Grazia | 3·2·3 = **18** | none |
| I4 | **Chinese 2027 per animal** [AC: oroscopo cinese 2027 + all 12 animals; anno della capra di fuoco (significato)] | existing `/it/zodiaco-cinese/<animale>/`, hub `/it/oroscopo-cinese/` | Hub `Oroscopo cinese 2027: anno della Capra di Fuoco` (47) · animal `Oroscopo cinese 2027 Topo: amore, lavoro e anni` (47) | Translate `chineseHoroscope2027.ts` (DE, reviewed); fix the hub H2 "2026 – Anno del/della Cavallo"; animal H1 `Segno cinese Topo: oroscopo 2027` | astrosofa.com/it (2026 pages), thechinajourney.com/it, dilei.it | 3·2·3 = **18** | **live by 15 Jan** (New Year 6 Feb) |
| I5 | Full moon months [AC: luna piena dicembre 2026 / gennaio 2027 / febbraio 2027 / del 24 dicembre / calendario 2027] | existing `/it/calendario-lunare/<mese>-<anno>/` | `Luna piena gennaio 2027: data, ora e calendario` (47) | Template retitle; one line "Luna piena in Leone" | ilmeteo-type sites, starwalk | 3·2·3 = **18** | Dec/Jan pages now |
| I6 | **Yearly 2027: hub + 12** [AC: oroscopo 2027 + every sign; + amore / lavoro / prima-terza decade; segni fortunati 2027 (classifica)] | `/it/oroscopi/2027/`, `/it/oroscopi/2027/ariete/` | Hub `Oroscopo 2027: previsioni per tutti i 12 segni` (46) · sign `Oroscopo 2027 Ariete: amore, lavoro e fortuna` (45) · H1 `Oroscopo Ariete 2027` | Translate DE yearly; add a hub section `I segni favoriti dal cielo del 2027` only if derived from the computed transits (Jupiter in Leone until 26 Jul, then Vergine; Saturno in Ariete all year) and the method is stated; add a 3-sentence "per decade" note per sign where Saturn/eclipse degrees make the decades differ | Virgilio `/oroscopo/anno/`, Sky TG24 (still 2026 on 14 Dec), fanpage, Grazia; Paolo Fox/Branko/Simon in AC | 3·2·2 = **12** | **live by 22 Dec** |
| I7 | **Ascendant per sign (12)** [AC: ascendente <segno> caratteristiche / donna / uomo / discendente / caratteristiche fisiche; segno ariete ascendente <x>; **calcolo ascendente 110,000/month [Pub]**] | `/it/ascendente/scorpione/` | `Ascendente Scorpione: caratteristiche, donna e uomo` (51) · H1 `Ascendente Scorpione: caratteristiche` | As T7; include the descendant (`ascendente scorpione discendente toro` is a suggestion) | Grazia (6th for "calcolo ascendente" [Pub]), Donna Moderna, Vanity Fair, Astra | 3·2·2 = **12** | none |
| I8 | **Ore doppie / numeri angelici** [AC: numeri angelici (doppi / 1111 / 17 17 / da 0 a 100), ore doppie 17 17 / 11 11 / 22 22, orari doppi, 11 11 significato in amore] | `/it/ore-doppie/` | `Numeri angelici e ore doppie: 11:11, 17:17 e altri` (50) · H1 `Ore doppie e numeri angelici: significato` | As T8 (24 hours + tarot arcana) | Astrocenter (in AC), spiritual blogs | 3·2·2 = **12** | none |
| I9 | Sign profile pages, rebuilt [AC: segno ariete caratteristiche / donna / uomo / date / da quando a quando / con chi va d'accordo / ascendente <x>] | existing `/it/segni-zodiacali/<segno>/` (312 w) | `Segno Ariete: caratteristiche, donna, uomo e date` (49) · H1 `Segno zodiacale Ariete: caratteristiche` | As T6 | Grazia, Donna Moderna, oroscopo.it | 3·2·2 = **12** | none |
| I10 | Tomorrow per sign (12) [AC: oroscopo domani + all signs, oroscopo oggi e domani, + amore / lavoro] | `/it/oroscopi/domani/ariete/` | `Oroscopo domani Ariete: amore, lavoro e Luna` (44) | Publish tomorrow's daily text one day early (same generator, no second text); tomorrow's Moon and card | Virgilio, notizie.it, centrometeoitaliano, fanpage, Blasting, Predire, Barbanera | 3·1·2 = **6** | test after FR (F7) |
| I11 | Affinità per pair (78) [AC: ariete e <x> vanno d'accordo ×9; ariete e scorpione amore / amicizia / coppia] | `/it/confronto-segni/ariete-e-scorpione/` | `Ariete e Scorpione: affinità in amore e amicizia` (48) | As T9 | astrosofa.com/it pair pages, matrimonio.com, dilei | 3·2·1 = **6** | Phase 2 |

Not now in Italian: daily "classifica" (brand-owned, needs a defensible daily method), tema natale (astro-seek / astro.com), carte napoletane / tarocchi della zingara (other decks).

### 3.3 French (France, Belgium, Switzerland, Canada)

| # | Opportunity (evidence) | Target URL | Title / H1 | Content requirements | Competitors to beat | D·F·E | Deadline |
|---|---|---|---|---|---|---|---|
| F1 | **Lexicon retitle** [AC: `signification carte tarot <carte>`; bateleur, maison dieu, le pape, papesse + signification / amour / combinaison / à l'envers / oui non / travail] | existing `/fr/lexique/<carte>-tarot-lexikon/` | Rule: `<Carte> tarot : signification, amour, oui ou non` e.g. `La Maison Dieu tarot : signification, amour, oui ou non` (55) | "signification" is missing from today's titles (e.g. "Le Pape Tarot : oui ou non, sentiments et carte de l'année"); remove the duplicated "oui ou non" H2. The Marseille names are already right (Le Pape, Le Bateleur, La Maison Dieu) | tarot portals, Femme Actuelle | 3·3·3 = **27** | none |
| F2 | **Chemin de vie per number** [AC: chemin de vie 1…11 in the base list; + en amour / en 2027 / compatibilité / femme 7 et homme 5] | existing `/fr/calcul-chemin-de-vie/` | keep title | Number in each H3 (`Chemin de vie 7 : signification`); add H2 `Chemin de vie et compatibilité amoureuse` (a 9×9 table with a short line per family of pairs, not 81 texts) | Evozen, France Minéraux (AC) | 3·3·3 = **27** | none |
| F3 | **Année personnelle 2027** [AC: année personnelle 2027, calcul année personnelle 2027, année personnelle 1…9 en 2027, numérologie 2027 année 2 / calcul gratuit, année universelle 2027] | `/fr/calcul-annee-personnelle/` (year-free URL, year in title) | `Année personnelle 2027 : calcul et signification` (48) · H1 `Calcul de l'année personnelle 2027` | Calculator (day + month of birth + 2027, reduced, steps shown; state that some schools count from the birthday, since sources disagree [Comp]); année universelle 2027 = 11/2; nine anchored H2 `Année personnelle 7 en 2027`; link to year card (`carte-de-l-annee-tarot`) and chemin de vie | [Comp] mon-horoscope-du-jour `/numerologie/numerologie-annee-personnelle-2027/`, elle.be | 3·2·3 = **18** | **live by 27 Dec** (peaks around New Year) |
| F4 | **Moon sign calculator** [AC: signe lunaire calcul / et ascendant / <signe> femme / homme / en amour / compatibilité] | existing `/fr/signes-lunaires/` | `Signe lunaire : calcul gratuit et signification` (47) · H1 `Calcul du signe lunaire` | As T2 | Astrotheme, Evozen (AC) | 3·2·3 = **18** | none |
| F5 | **Chinese 2027 per animal** [AC: horoscope chinois 2027 + all 12 (buffle and boeuf), signe chinois 2027, année de la chèvre de feu 2027] | existing `/fr/zodiaque-chinois/<animal>/`, hub `/fr/horoscope-chinois/` | Hub `Horoscope chinois 2027 : année de la Chèvre de Feu` (50) · animal `Horoscope chinois 2027 Rat : amour, travail, années` (51) | Translate DE 2027 texts; fix the hub H2 "2026 – Année du/de la Cheval"; mention "Buffle (Bœuf)" in the Ox H1 | Asiaflash (AC on every animal), Elle, Femme Actuelle | 3·2·3 = **18** | **live by 15 Jan** |
| F6 | Full moon months + Canada [AC: pleine lune décembre 2026 (date / signe / belgique), pleine lune janvier 2027 (québec), février / avril 2027] | existing `/fr/calendrier-lunaire/<mois>-<annee>/`, `/fr/pleine-lune/` | `Pleine lune janvier 2027 : date, heure et signe` (47) · H1 `Pleine lune et calendrier lunaire janvier 2027` | Template retitle; add a column with **Montréal time (ET)** next to CET (Paris, Bruxelles, Genève share CET); "Pleine lune en Lion" line | starwalk, calendrier sites, Québec media | 3·2·3 = **18** | Dec/Jan pages now |
| F7 | **Tomorrow per sign (12)** [AC: horoscope demain + all signs, + amour / travail / femme, horoscope après demain; **60,500/month for "horoscope de demain" [Pub]**] | `/fr/horoscopes/demain/belier/` | `Horoscope demain Bélier : amour, travail, Lune` (46) · H1 `Horoscope de demain Bélier : <date>` | Tomorrow's daily text published a day early (no second generator; the text then becomes "aujourd'hui" unchanged); tomorrow's Moon sign and card; date in H1; link today ↔ tomorrow. Do not add filler (lucky numbers, "top/flop") to compete on length | [Comp] mon-horoscope-du-jour `/horoscopes/lendemain/belier.htm` (1,410 w, decan, lucky numbers), Evozen, Asiaflash, Astrocenter, Femme Actuelle, Elle, KLD | 3·1·2 = **6**, but the largest [Pub] figure in this study, so test it in FR first | none |
| F8 | **Heures miroirs (hub + per-hour pages)** [AC: 10 hours in the base list; 11h11 signification amour / argent / travail; same in BE/CH/CA] | `/fr/heures-miroirs/` and `/fr/heures-miroirs/11h11/` (24 doubled hours; reversed hours like 12h21 only as a hub section) | Hub `Heures miroirs : signification de 00h00 à 23h23` (47) · hour `Heure miroir 11h11 : signification et arcane du tarot` (53) · H1 `Heure miroir 11h11 : signification` | Per hour: number meaning, the Major Arcana of the same number (11h11 → La Force in Marseille numbering, a link competitors make [Comp]), love/work lines, an honest "pourquoi je vois toujours la même heure" (attention bias) note; no angel-name lists copied from Doreen Virtue sources | [Comp] mon-horoscope-du-jour per-hour pages (1,099 w, angel + tarot), Evozen, Astrocenter, Esteban Frédéric (AC), demotivateur, consoglobe, topito | 3·2·2 = **12** | none |
| F9 | **Yearly 2027: hub + 12** [AC: horoscope 2027 + every sign, + 1er/2e/3e décan, + femme, mois par mois (CH)] | `/fr/horoscopes/2027/`, `/fr/horoscopes/2027/belier/` | Hub `Horoscope 2027 : les prévisions des 12 signes` (45) · sign `Horoscope 2027 Bélier : amour, travail, argent` (46) · H1 `Horoscope Bélier 2027` | Translate DE yearly; per-sign `Par décan` paragraph derived from transit degrees; link to the January/February monthly pages ("mois par mois") | [Comp] noovomoi.ca (2027 per sign, 2 Dec, named astrologer), mon-horoscope-du-jour (2027 articles + monthly), Elle, Femme Actuelle, Christine Haas, Evozen | 3·2·2 = **12** | **live by 22 Dec** |
| F10 | Ascendant per sign (12) [AC: ascendant <signe> femme / homme / physique / signification / descendant / compatibilité] | `/fr/ascendant/scorpion/` | `Ascendant Scorpion : caractère, femme, homme` (44) | As T7; also mention `calcul ascendant belgique / suisse / québec` once on the calculator page (time-zone history is handled) | Astrotheme, Evozen, Elle | 3·2·2 = **12** | none |
| F11 | Sign profile pages + signs by date [AC: signe astrologique <signe> femme / homme / caractère; signe astrologique décembre / du 13 décembre / fin novembre] | existing `/fr/signes-zodiacaux/<signe>/` (318 w), hub `/fr/signes-zodiacaux/` | Sign `Signe Bélier : caractère, femme, homme et dates` (47) · hub `Signes astrologiques : dates, mois et caractère` (47) | As T6 and T3 | Femme Actuelle, Elle, Journal des Femmes | 3·2·2 = **12** | none |
| F12 | Compatibility per pair (78) [AC: bélier et <x> ×10, compatibilité bélier <x>, + amitié / amour / femme / au travail] | `/fr/comparaison-signes/belier-et-scorpion/` | `Bélier et Scorpion : compatibilité amoureuse` (44) | As T9 | [Comp] mon-horoscope-du-jour (1,248 w, 4 gender sections), marriage.com/fr, findyourfate | 3·2·1 = **6** | Phase 2 |

### 3.4 The ten best bets across the three markets

Ranked by score, with deadlines pulled forward.

1. **Yearly horoscope 2027 in TR/IT/FR** (T5, I6, F9): translate the reviewed German texts, add the three locales to `YEARLY_HOROSCOPE_YEARS`. All three have A-strength demand, and the big publishers had not updated yet on 14 Dec (Hürriyet and Sky TG24 still showed 2026). Live by 22 Dec.
2. **Lexicon retitles with the words users type** (T1, I1, F1): add "anlamı / significato / signification" and the local card names users type (Joker, Azize, Aziz, Araba; Il Bagatto). 234 pages, title/H1 changes only. Fix the duplicated yes/no H2 at the same time.
3. **Moon sign calculator on the three moon-sign pages** (T2, I3, F4): the engine already exists on the ascendant page. These pages are 370–489 words with no tool today.
4. **Année personnelle 2027 (FR) and kişisel yıl 2027 (TR)** (F3, T4): a small calculator with a hard seasonal peak around New Year, and a natural link to the year card.
5. **Chinese horoscope 2027 per animal in IT and FR** (I4, F5): translate the German 2027 texts, fix the "2026 – Anno del/della" hub H2 in all three languages. Live by 15 Jan.
6. **Sign profile rebuild, Turkish first** (T6, then I9, F11): the largest evergreen family in Turkish (`<burç> özellikleri / kadını / erkeği` lead every sign's suggestions). Today these pages are ~270–320 words with H1 = sign name.
7. **Ascendant per sign, 12 pages per language, Turkish first** (T7, I7, F10): an 8-query family per sign; the Italian ascendant cluster is the largest non-brand figure found (110,000/month [Pub]).
8. **Mirror hours: FR heures miroirs (hub + 24), TR saat anlamları, IT ore doppie** (F8, T8, I8): the strongest off-core family; the tarot-arcana angle fits this site better than competitors' angel lists.
9. **Full-moon month titles + local time zones + signs-by-date tables** (T10, I5, F6, T3, F11 hub): template retitles plus Turkey time and Montréal time. Cheap and seasonal every month.
10. **French "horoscope demain" (12 pages), as a measured test** (F7): weak feasibility against Evozen/Asiaflash, but the largest [Pub] figure here and almost free to build if the next day's daily text is published early. Extend to IT only if FR shows impressions after 6–8 weeks.

Phase 2, after the above have Search Console data: per-pair compatibility pages (T9 Turkish first, then F12, I11).

## 4. Quick wins on existing pages (title/H1/section changes)

All proposed titles ≤ 60 characters (counted).

| Lang | URL | Now [Live] | Change |
|---|---|---|---|
| TR | `/tr/` | H1 "Yolun için netlik – Kartını çek." | H1 `Ücretsiz Tarot Falı Bak: Kartını Çek`; title `Ücretsiz Tarot Falı Bak: Tek Kart veya 3 Kart \| 4mytarot` (56) only if a 3-card draw is reachable from the page |
| TR | `/tr/burclar/` | "Burç Yorumları 2026: Günlük, Haftalık, Aşk ve Kariyer \| 4mytarot" (64) | `Burç Yorumları: Günlük, Haftalık, Aylık ve 2027` (47) once T5 is live; until then drop "2026" |
| TR | `/tr/burclar/bugun/<burc>/` | "Koç Burcu Günlük Yorumu: Ay ve Günün Tarot Kartı" | `Koç Burcu Bugün: Günlük Burç Yorumu ve Tarot Kartı` (50) (`koç burcu bugün` is a base suggestion) |
| TR | `/tr/burclar/hafta/<burc>/` | 65 characters | `Koç Burcu Haftalık Yorum: Bu Hafta Neler Bekliyor?` (50) |
| TR | `/tr/burc-karsilastirma/` | H1 "Burç Karşılaştırması" | H1 `Burç Uyumu: Hangi Burçlar Uyumlu?` (title is already right) |
| TR | `/tr/sozluk/` | H1 "Tarot Sözlüğü" | H1 `Tarot Kartları Anlamları: 78 Kart`; add the alias names in the list |
| TR | `/tr/cin-burclari/` | H2 "2026 – Yılı At" | H2 `2027: Keçi Yılı (6 Şubat 2027'den itibaren)`; title `Çin Burçları 2027: Keçi Yılı ve Burç Hesaplama` (46) |
| TR | `/tr/ay-takvimi/` | "Ay Takvimi 2026: …" | Switch to 2027 on 1 Jan |
| TR | 404 template | German "Seite nicht gefunden" | Localise |
| TR | `/tr/yasam-yolu-sayisi-hesaplama/` | — | Add "kader sayısı" to title (T4) |
| IT | `/it/` | H1 slogan | H1 `Tarocchi gratis online: estrai le tue carte` |
| IT | `/it/oroscopi/` | "Oroscopo 2026: del giorno, settimanale, amore e lavoro \| 4mytarot" (65) | `Oroscopo 2027, oggi, settimana e mese \| 4mytarot` (48) once I6 is live |
| IT | `/it/calcolo-ascendente/` | "Calcolo ascendente gratis e preciso \| 4mytarot" | `Calcolo ascendente e Luna gratis \| 4mytarot` (43): `ascendente calcolo e luna` / `calcolo ascendente e luna gratis` are suggestions and the tool returns the Moon |
| IT | `/it/oroscopo-cinese/` | H2 "2026 – Anno del/della Cavallo" | I4 |
| IT | `/it/confronto-segni/` | H1 "Confronto tra segni zodiacali" | H1 `Affinità di coppia tra segni zodiacali` |
| IT | `/it/lessico/` | H1 "Lessico dei tarocchi" | H1 `Significato delle carte dei tarocchi` |
| FR | `/fr/` | H1 slogan | H1 `Tirage tarot gratuit en ligne` |
| FR | `/fr/horoscopes/` | "Horoscope 2026 : …" | `Horoscope 2027, du jour, de la semaine \| 4mytarot` (49) once F9 is live |
| FR | `/fr/comparaison-signes/` | H1 "Comparaison des signes" | H1 `Compatibilité des signes astrologiques` |
| FR | `/fr/lexique/` | H1 "Lexique du tarot" | H1 `Signification des cartes du tarot` |
| FR | `/fr/horoscope-chinois/` | H2 "2026 – Année du/de la Cheval" | F5 |
| FR | `/fr/calendrier-lunaire/` | "Calendrier lunaire 2026 : …" | Switch to 2027 on 1 Jan; add Montréal time |
| FR | `/fr/calcul-chemin-de-vie/` | — | F2 |
| all | Retrograde hubs | 2026 in titles | Switch to 2027 on 1 Jan; the 2027 year pages are already good (`Merkür Retrosu`, `Mercurio retrogrado 2027`, `Mercure rétrograde` all in titles) |
| all | Lexicon card pages | duplicated yes/no H2 (seen on FR L'Étoile) | Keep one |

## 5. Seasonal calendar, December 2026 to March 2027

Astronomical dates are the site's own calculations ([Live] `/fr/pleine-lune/`, and `src/core/data/yearlyHoroscope/de-2027.ts`), CET.

| When | Event | TR | IT | FR | Action |
|---|---|---|---|---|---|
| now – 22 Dec | Year-end demand for 2027 forecasts begins | 2027 burç yorumları | oroscopo 2027, segni fortunati 2027 | horoscope 2027, année personnelle 2027 | T5, I6, F9, F3 live |
| 24 Dec 02:28 | Full moon in Cancer, supermoon | dolunay aralık 2026 | luna piena del 24 dicembre | pleine lune décembre 2026 | Retitle Dec month pages now |
| 24 Dec – 6 Jan | New Year spreads | yılbaşı açılımı (weak) | stesa di capodanno | tirage du nouvel an | Existing spread pages; link from home and hub |
| 28 Dec | February monthly issue should be reviewed; January issue already live | aylık | oroscopo gennaio 2027 | horoscope janvier 2027 | — |
| 1 Jan | Year switch | | | | Moon calendar, retrograde and horoscope hub titles to 2027 |
| 10 Jan – 1 Apr | Mars retrograde (Virgo → Leo) | | | | Section on the retrograde 2027 pages |
| by 15 Jan | Chinese New Year content | hub section only | I4 | F5 | Live |
| 22 Jan 13:17 | Full moon in Leo, supermoon | ocak 2027 dolunay | luna piena gennaio 2027 | pleine lune janvier 2027 | Month titles (T10, I5, F6) |
| 6 Feb | Chinese New Year, Fire Goat; annular solar eclipse in Aquarius | 2027 çin yılı hangi hayvan, keçi yılı 2027 | anno della capra di fuoco | année de la chèvre de feu | — |
| 9 Feb – 3 Mar | Mercury retrograde (Pisces → Aquarius) | merkür retrosu 2027 ne zaman | mercurio retrogrado febbraio 2027 | mercure rétrograde 2027 dates | Existing year pages; internal links from monthly Feb |
| 14 Feb | Valentine's Day | burç uyumu, aşk tarotu | affinità, tarocchi amore | compatibilité, tarot amour | Love tarot pages exist; pair pages only if Phase 2 is ready |
| 21 Feb 00:24 | Full moon in Virgo, penumbral lunar eclipse | | | | Month pages |
| ~25 Feb | March monthly issue due | | | | Monthly pipeline |
| 22 Mar 11:44 | Full moon in Libra | | | | Month pages |

## 6. Things NOT to do

| Do not | Why |
|---|---|
| Chase `burç yorumları`, `günlük burç yorumları`, `oroscopo oggi`, `oroscopo paolo fox`, `horoscope du jour` with more daily text | News and personality markets (section 1). The 72 daily/weekly/life-area pages per language are already the thinnest part of the site (250–420 words) |
| Generate TR/IT/FR texts separately per language with AI and publish without a native review | The policy research identifies this as the scaled-content risk; translate reviewed German originals instead. The 410 on my-zodiac-ai.com's 2027 pages is the warning |
| Create separate URLs per gender pair (`akrep-erkegi-koc-kadini`), per sign × modifier, or per decan | Doorway/scaled pattern. Put gender and decan as sections on the pair, sign or yearly page |
| Build 78 pair pages in three languages at once | Ship one language (TR), measure, then extend |
| Publish a "classifica dei segni" or "segni fortunati 2027" ranking without a stated method | It would be invented. A ranking is acceptable only if it is derived from computed transits and says how |
| Copy angel-number name lists or "flamme jumelle / ikiz alev / fiamme gemelle" promises | Distress-driven queries; the Dualseele rule from the German research applies |
| Answer `caiz mi / günah mı / dinen uygun mu` | Religious rulings are not the site's to give. At most one neutral FAQ line: "4mytarot is a reflection tool, not a religious or predictive authority" |
| Build kahve falı | Requires photo upload and image reading of a cup; the market is apps (AC suggests "promptu", "ücretsiz baktır"); off-core and a privacy burden |
| Build doğum haritası / tema natale / thème astral as a full chart | astro-seek, astro.com, Astrotheme own it; needs a full house/aspect engine |
| Add Lenormand, carte napoletane, tarocchi della zingara, tarot de Belline, oracle Gé | Each is another deck (FR/IT AC shows demand), but each is a new image set, 36–52 texts and a new tool |
| Rename existing TR slugs with broken ı (`as-lan-adam`, `savas-arabas`) now | A 301 migration of indexed URLs for cosmetic gain; fix only if a broader slug cleanup happens |
| Put "berechnen / hesaplama / calcolo / calcul" in a title before the page has the tool | The German doc's rule; applies to the moon-sign pages until T2/I3/F4 ship |
| Show only CET on moon pages for Turkey and Québec | Wrong times for those readers; add local time instead of a second page |

## 7. Order of work [Inferred]

1. **This week (by 22 Dec):** quick wins in section 4 that need no new text; yearly 2027 in TR/IT/FR from the German texts (T5, I6, F9); December/January full-moon titles.
2. **By 27 Dec:** année personnelle 2027 (F3) and the kişisel yıl section (T4).
3. **By 15 Jan:** Chinese 2027 per animal in IT/FR (I4, F5); moon-sign calculator embeds (T2, I3, F4); lexicon retitles (T1, I1, F1).
4. **January–February:** Turkish sign profiles (T6) and ascendant pages (T7); French heures miroirs (F8); French tomorrow test (F7).
5. **March:** read Search Console per folder and language. Extend sign/ascendant pages to IT/FR and start pair pages (T9) only where impressions appear.
