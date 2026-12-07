# Content quality and Google policy: does 4mytarot's content model trigger Google's quality systems (as of 19 Nov 2026)?

Method note (applies to every section). Google documentation was downloaded with curl on 19 Nov 2026 and quoted from the raw page text, so quotes are verbatim. "Last updated" dates come from each page footer. The Search Quality Rater Guidelines (QRG) PDF was downloaded from the official URL and converted with pdftotext. Local measurements were run with small Node scripts over the committed build in `i:/4mytarot/dist`; that build is 1 day behind live for dated pages (dist "today" pages say 4 Nov 2026, live says 5 Nov 2026). The scripts take the text inside `<main>` with `<nav>`, `<header>`, `<footer>` and all `<a>` link text removed, so related-card link lists do not inflate overlap. Similarity metrics: "shared sentences" = exact normalised sentences (4+ words) present in both pages, divided by the smaller page's sentence count; "5-gram Jaccard" = word 5-gram set overlap. Labels: **[Verified]** = read in a primary source or measured locally; **[Inferred]** = my reasoning from verified facts.

## 1. What do Google's current docs (2025–2026) say about scaled content abuse, helpful content, site-wide signals, AI content, doorways and the "not indexed" statuses?

### Takeaway
Google's current docs (spam policies updated 28 Aug 2026, people-first content 5 Oct 2026, gen-AI guidance 1 Oct 2026) judge pages on value added, not on how they were made. Ranking is page-level, but Google also uses site-wide signals and says new pages are presumed to match the domain's overall quality. The helpful content system became part of core ranking in March 2024. Google staff said in July and Nov 2026 that mass "Crawled/Discovered – currently not indexed" usually means its quality systems are "unconvinced about your site", and that just making the site smaller does not by itself fix this.

### Cited Findings
**Scaled content abuse (spam policy, page last updated 2026-08-28) [Verified]**
- "Scaled content abuse is when many pages are generated for the primary purpose of manipulating search rankings and not helping users. This abusive practice is typically focused on creating large amounts of unoriginal content that provides little to no value to users, no matter how it's created." — [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- Examples include "Using generative AI tools or other similar tools to generate many pages without adding value for users" and "Scraping feeds, search results, or other content to generate many pages (including through automated transformations like synonymizing, translating, or other obfuscation techniques), where little value is provided to users". — [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- The remedy Google states: "If you're hosting such content on your site, exclude it from Search." — [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- Enforcement: "We detect policy-violating practices both through automated systems and, as needed, human review that can result in a manual action. Sites that violate our policies may rank lower in results or not appear in results at all." — [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)

**Site-wide quality presumption [Verified]**
- In the site reputation section (EEA enforcement change, 28 Aug 2026), Google describes "the presumption that we generally apply globally — which is that individual pages (including new pages) match the overall quality of other pages on the domain". — [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies); changelog entry "Updated the site reputation policy", 28 Aug 2026, [Latest updates](https://developers.google.com/search/updates)
- "Our ranking systems are designed to work on the page level ... Site-wide signals and classifiers are also used and contribute to our understanding of pages. Having some good site-wide signals does not mean that all content from a site will always rank highly, just as having some poor site-wide signals does not mean all the content from a site will rank poorly." — [Ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide)
- The helpful content system is listed under "Retired systems": "In March 2024, it evolved and became part of our core ranking systems". — [Ranking systems guide](https://developers.google.com/search/docs/appearance/ranking-systems-guide)
- On recovery time, the core updates doc says it "could take several months for our systems to learn and confirm that the site as a whole is now producing helpful, reliable, people-first content in the long term." — [Core updates](https://developers.google.com/search/docs/appearance/core-updates)
- Smaller, unannounced core updates were documented on 9 Dec 2025: "site owners that make content improvements can see a rise in position in Google Search results without having to wait for the next major core update." — [Latest updates](https://developers.google.com/search/updates)

**Deleting or pruning [Verified]**
- "Deleting content is a last resort, and only to be considered if you think the content can't be salvaged. In fact, if you're considering deleting entire sections of your site, that's likely a sign those sections were created for search engines first, and not people. If that's the case for your site, then deleting the unhelpful content can help the good content on your site perform better." — [Core updates](https://developers.google.com/search/docs/appearance/core-updates)
- Caveat: the people-first page warns against "adding a lot of new content or removing a lot of older content primarily because you believe it will help your search rankings overall by somehow making your site seem "fresh?" (No, it won't)". The warning is about freshness, not about removing low-quality sections. — [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) (last updated 2026-10-05)

**People-first content and AI (pages updated 2026-10-05 and 2026-10-01) [Verified]**
- Warning-sign questions directly relevant here: "Are you using extensive automation to produce content on many topics?"; "Are you mainly summarizing what others have to say without adding much value?"; "Did you decide to enter some niche topic area without any real expertise, but instead mainly because you thought you'd get search traffic?"; "Are you changing the date of pages to make them seem fresh when the content has not substantially changed?" — [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- Effort definition used for raters: "automatically generating pages from feeds or using generative AI to produce large amounts of text without manual oversight or curation represents little to no effort. Attribution or giving credit to other sources doesn't replace the need for original effort." — [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- On authorship: "We strongly encourage adding accurate authorship information, such as bylines to content where readers might expect it." Also: "Fabricating creator profiles (such as by using AI-generated headshots, made-up names, or false credentials to make content appear as if it was written by human experts) is a form of deception ... and is a signal of a low-quality page." — [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- On disclosure: "Is the use of automation, including AI-generation, self-evident to visitors through disclosures or in other ways?" and "AI or automation disclosures are useful for content where someone might think "How was this created?"" — [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- Gen-AI page, updated 1 Oct 2026 "with information from the Search Quality Raters guidelines": "using generative AI tools or other similar tools to generate many pages without adding value for users may violate Google's spam policy on scaled content abuse." It points raters' sections 4.6.5 and 4.6.6. It also says: "It is critical to manually factcheck and review all AI-generated content for accuracy and trustworthiness before publishing. This review also applies to metadata like <title> elements, meta description elements, structured data, and alternate texts for images". — [Gen-AI content guidance](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content); [Latest updates, 1 Oct 2026](https://developers.google.com/search/updates)
- AI optimization guide: "While it might be tempting to create separate content for every possible variation of how people might search ... doing so primarily to manipulate rankings or generative AI responses in Google Search violates Google's scaled content abuse spam policy. This is also an ineffective long-term strategy, as a high quantity of pages doesn't make a website higher quality or more relevant to users." — [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

**Doorway abuse [Verified]**
- "Doorway abuse is when sites or pages are created to rank for specific, similar search queries. They lead users to intermediate pages that aren't as useful as the final destination." One example: "Creating substantially similar pages that are closer to search results than a clearly defined, browseable hierarchy". — [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)

**"Not indexed" statuses: official help text vs Googler statements [Verified]**
- Official help: "Crawled - currently not indexed: The page was crawled by Google but not indexed. Google doesn't index all pages across the web, so this is a common message for many sites and doesn't necessarily indicate an issue that needs attention." And "Discovered - currently not indexed: The page was found by Google, but not crawled yet. Typically, Google wanted to crawl the URL but this was expected to overload the site; therefore Google rescheduled the crawl." — [Page indexing report help](https://support.google.com/webmasters/answer/7440203)
- Mueller on Search Off the Record ("How to read the indexing report", reported 16 Jul 2026): "if our systems are seriously worried about the quality of a website, that they will reduce the number of pages that they index ... And then you'll see things like "crawled not indexed" or "discovered not indexed."" Also: "you almost need to take a step back and think about the quality overall", and "maybe if most of your website is AI generated ... people look at this AI-generated site and they're like, "Well, I can tell this is AI generated." There's nothing unique or valuable that is available here for me." — [SE Roundtable, 16 Jul 2026](https://www.seroundtable.com/google-crawled-not-indexed-quality-ai-content-41701.html) (secondary transcription of a Google podcast)
- Mueller on Bluesky (reported 11 Nov 2026): "Usually this is a sign that Google's quality systems are unconvinced about your site"; "Just making the site smaller doesn't significantly raise the overall quality of the site." — [SE Roundtable, 11 Nov 2026](https://www.seroundtable.com/google-crawled-discovered-currently-not-indexed-42507.html)
- Mueller on Bluesky (reported 16 Jul 2025): "If you're hosting your site on a strong hosting platform, in a technically valid way (which you can test for), and it's barely getting indexed, often that's a sign that our systems aren't convinced about the site overall." — [SE Roundtable, 16 Jul 2025](https://www.seroundtable.com/google-sites-barely-indexed-39769.html)
- Mueller (2018, older and possibly superseded): "We only look at the index pages when it comes to understanding the quality of a website." — reported via [SE Roundtable](https://www.seroundtable.com/google-site-quality-indexed-pages-25593.html). I saw this only in a search summary, not by fetching the page.
- Marie Haynes (SEO consultant, 16 Jul 2026; no dataset given) reports more "crawled – currently not indexed" cases since the March 2026 core update, which finished on 8 Apr 2026. She attributes them to "commodity content". She also suspects the June 2026 spam update played a part but says "I cannot prove this yet." — [PPC Land, 18 Jul 2026](https://ppc.land/google-buries-good-pages-as-commodity-content-loses-index-spot-haynes-finds/)
- Spam updates in 2026: a March spam update, and a June 2026 spam update that ran from 24 to 26 Jun 2026, applied to all languages and came with no policy change. — [SE Roundtable](https://seroundtable.com/google-june-2026-spam-update-done-41580.html), [Search Engine Land](https://searchengineland.com/google-june-2026-spam-update-done-rolling-out-481063) (seen in search results; I did not open the Status Dashboard myself)

### Inferences
- [Inferred] 4mytarot's Search Console baseline (17 Oct 2026) was 463 indexed URLs, 2,655 "Discovered – not indexed" and 652 "Crawled – not indexed" (`i:/4mytarot/docs/seo/SEO-TRACKER.md`). That matches Mueller's "barely indexed" description of a site that Google's systems are "not convinced about". The official help text blames "Discovered" on crawl load, but a static prerendered site of about 3.2K pages is unlikely to be load-limited. The quality explanation is the more likely one.
- [Inferred] Google presumes new pages match the domain's quality. So new seasonal pages (/de/rauhnaechte/, /de/tarot-jahreskarte/) start with the domain's weak quality signal, whatever their own merit. This explains why good new pages can still sit in "Discovered".
- [Inferred] Pruning alone is not the fix: Mueller says making the site smaller doesn't significantly help. Pruning is justified only for sections that are search-engine-first; for those, the core updates doc says removal "can help the good content on your site perform better". Both statements have to be applied together.

### Gaps
- Google publishes no threshold for how much weak content triggers a site-wide demotion.
- Whether noindexed pages still count toward site-level quality has no Google statement newer than 2018. The 2018 answer was "We only look at the index pages".
- I did not open the Search Status Dashboard incident pages myself. The 2026 update dates come from secondary sources.

## 2. Machine translation: what does Google say, and do 4mytarot's en/es/it/fr/tr versions look human-reviewed or templated?

### Takeaway
Since March 2024 and the June 2025 docs change, Google has no rule against translation as such. Translation is judged under scaled content abuse, by the value it adds. 4mytarot's non-German versions are not translations of the German pages. Each language appears to be **separately AI-generated** from the same outline, so they fall under the AI-content criteria rather than the translation criteria. Each article also carries modules that look templated, and at least one live raw-JSON defect was found that the project's own audit marked as passing.

### Cited Findings
**Google guidance [Verified]**
- On 11 Jun 2025 Google "Removed a section from our multilingual documentation about using robots.txt to block all automatically translated pages", stating "To align with our spam policy update in March 2024. This is a docs-only change, no change in behavior." — [Latest updates](https://developers.google.com/search/updates)
- The removed text read: "Automated translations don't always make sense and could be viewed as spam." Google told SER: "our policies do not strictly define content that has been translated by AI as spam", and pointed to the scaled content abuse policy's "automated transformations, including translations". — [SE Roundtable, 12 Jun 2025](https://www.seroundtable.com/google-softens-automated-translation-stance-39579.html)
- QRG (11 Sep 2025), on effort: "the automatic creation of thousands of pages by running existing freely available content through existing translation software without any oversight, manual curation, etc., would not be considered to have effort." — [QRG PDF](https://static.googleusercontent.com/media/guidelines.raterhub.com/en//searchqualityevaluatorguidelines.pdf), section 3.2
- "Localized versions of a page are only considered duplicates if the main content of the page remains untranslated." — [Localized versions / hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions)
- The multi-regional guide (last updated 2025-12-10) says to use one language per page: "Google uses the visible content of your page to determine its language. We don't use any code-level language information such as lang attributes, or the URL." — [Managing multi-regional sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- Glenn Gabe (GSQi, 5 May 2025, updated 11 Jun 2025) found no action against Reddit's AI-translated URLs (about 2.3M ranking in France). He concluded: "there is no clear answer about this" and "DO NOT simply scale AI-generated content to other languages." He reports unnamed brands that lost ground in spam updates or got manual actions tied to scaled machine translation, but gives no names or numbers. — [GSQi](https://www.gsqi.com/marketing-blog/auto-translating-content-google-scaled-content-abuse/)

**4mytarot samples (local dist, measured 19 Nov 2026) [Verified]**
- Inventory: 3,230 `index.html` files; de 539, en/es/it/fr/tr 538 each. Card × area articles are 312 per language (78 cards × 4 areas: Liebe, Beruf, Entscheidung, Spiritualität), 1,872 in total, about **58%** of the site. The five non-German languages together are about 2,690 pages, about **83%** of the site.
- Cross-language comparison of "The Tower / Der Turm × love" (de, en, es, it, tr):
  - The heading outlines differ by language. DE has "Die Karte Der Turm im Überblick / Bedeutung in der Liebe (Aufrecht) / Plötzliche Offenbarungen / Der notwendige Knall …". EN has "1. Understanding The Tower: The Collapse of Illusion / 2. The Upright Tower in Love: The Truth Breaks Through …". ES uses numbered h3s; IT uses "Una Panoramica della Torre: Oltre la Paura".
  - The intros are different texts, not translations.
  - Lengths differ: median words per card article are de 1,041, en 1,206, es 1,035, it 923, fr 912, tr 705 (TR min 525).
  - So the non-German pages are not straight translations; each language appears to be generated separately from the same outline. Source: `i:/4mytarot/dist/{de,en,es,it,tr}/…/der-turm|the-tower|la-torre|kule…`
- Every language shares the same tail of added modules: "Questions for Self-Reflection / What This Card Does NOT Mean / Typical Life Situations / Important Card Combinations". `i:/4mytarot/docs/seo/SEO-TRACKER.md` confirms these were injected into the prerender. On EN, ES and IT samples this creates a duplicate reflection block: EN Tower-love has both "Reflection Questions" (h3 under tips) and "Questions for Self-Reflection".
- **Live raw-JSON defect:** `/en/guide/cards/nine-of-swords-tarot-love/` contains, mid-article, the text "…nine heavy swords hangHer{ "title": "Nine of Swords in Love: Healing Anxiety & Nightmares", "metaDescription": …, "content": "# The Nine of Swords in Love…". I confirmed it on the live URL with curl on 19 Nov 2026: the string `metaDescription` is present. The project's audit lists this URL as "✅ PASS" (`i:/4mytarot/docs/seo/articles/en.md`, row 235). A scan of all 1,872 card articles and the de/en lexicon found no other raw-JSON patterns.
- Localization tell: the lexicon slugs in non-German languages keep the German word "lexikon", for example `/en/lexicon/the-tower-tarot-lexikon/` and `/tr/sozluk/kule-tarot-lexikon/`. Source: `i:/4mytarot/dist/en/lexicon/`, `i:/4mytarot/dist/tr/sozluk/`
- The About page says "4mytarot ist vollständig automatisiert" ("4mytarot is fully automated") and that card texts, lexicon and guides "sind in jeder Sprache verfügbar" ("are available in every language"). It does not disclose that the articles are AI-written or describe any review process. — [4mytarot Über uns (live)](https://4mytarot.com/de/ueber-uns/)

### Inferences
- [Inferred] The translation question is mostly moot. Google would assess these 1,560 non-German articles as AI-generated at scale on a commodity topic, under QRG 4.6.5/4.6.6, not as translations. Because they are separately generated, they cannot be treated as "translations of reviewed German originals", which is the Gizmodo-style safe case.
- [Inferred] For a site with near-zero authority, demand already served by large native-language tarot sites, and no native-speaker review, the five non-German card sets carry most of the scaled-content risk and bring little expected traffic.
- [Inferred] Visible defects such as raw JSON and duplicate reflection sections are exactly the "sloppy or hastily produced" signals in Google's self-assessment list. The audit's false pass shows the current QA cannot be relied on to certify the non-German sets.

### Gaps
- I could not measure Search Console indexing per language or section (no access to GSC exports). That breakdown is the deciding data point for pruning.
- I did not have native speakers judge the fluency of the IT, FR or TR text. Fluency was not assessed beyond structure and length.

## 3. Card × area articles: are they substantively different from each other and from the lexicon entry, or templates with swapped nouns?

### Takeaway
At string level they are **not** swapped-noun templates: shared sentences run 1–6% and 5-gram Jaccard is at most 1.8% across every sample. They are **outline-templated AI prose**. Every page follows the same fixed skeleton (overview → upright → reversed → practical tips → conclusion → reflection questions → "does NOT mean" → life situations → combinations), and the content is commodity card-meaning material. The risk is therefore QRG 4.6.6 "little to no originality / added value", not duplicate content.

### Cited Findings
**Sample measurements (local dist, 19 Nov 2026) [Verified]**

| Sample | Words | Shared sentences (range) | 5-gram Jaccard (range) |
|---|---|---|---|
| DE Der Turm × Liebe/Beruf/Entscheidung/Spiritualität + lexicon entry (10 pairs) | 872–1,100 (lexicon 1,803) | 2.4–4.8% | 0.2–1.4% |
| DE Liebe × Turm, Fünf der Schwerter, Königin der Kelche, Ass der Münzen, Narr (10 pairs) | 872–1,021 | 1.4–6.0% | 0.1–0.5% |
| EN Tower × love/career/decision + lexicon + Five of Swords love (10 pairs) | 1,141–1,888 | 0–3.8% | 0.1–1.5% |
| ES Torre amor/carrera + Cinco de Espadas amor | 968–1,168 | 5.5–6.1% | 0.5–1.8% |
| TR Kule aşk/kariyer | 685–735 | 3.4% | 0.1% |
| *Contrast:* DE daily horoscope Widder vs Stier vs Fische | 175–211 | 16.7–17.6% | 12.7–14.5% |

Sources: `i:/4mytarot/dist/de/ratgeber/karten/*`, `i:/4mytarot/dist/de/lexikon/der-turm-tarot-lexikon/`, `i:/4mytarot/dist/en/guide/cards/*`, `i:/4mytarot/dist/es/guia/cartas/*`, `i:/4mytarot/dist/tr/rehber/kartlar/*`

- Skeleton uniformity, DE 312 articles: h2 "Fazit" on 229 pages, "Praktische Tipps und Reflexionsfragen" on 184, "Die Karte im Überblick" on 154. Titles follow one pattern, "<Karte> Tarot <Bereich>: Bedeutung aufrecht & umgekehrt". EN, ES, IT, FR and TR show the same pattern with localized headings. [Verified, local]
- The DE sample opens with stock AI phrasing: "In der Welt des Tarots gibt es kaum eine Karte, die so …" (Acht der Kelche Liebe); "Kaum eine Karte im Tarot löst bei Ratsuchenden so viel Unbehagen aus wie …" (Turm Liebe). EN: "In the realm of Tarot, few cards evoke as much immediate reaction as …"; ES: "En el vasto universo del tarot, pocas cartas…"; IT: "Nel vasto panorama degli Arcani Maggiori, poche carte…". [Verified, local]
- Structured data: `"author":{"@type":"Organization","name":"4mytarot.com"}`, `datePublished` 2026-01-30, `dateModified` 2026-02-14. There is no visible byline and no AI or method disclosure on the article (live `/de/ratgeber/karten/der-turm-tarot-liebe/`). [Verified]
- Intent overlap with the lexicon: the DE lexicon title is "Der Turm Tarot: Gefühle, Jahreskarte & Liebe umgekehrt" and the EN one "The Tower Tarot: Reversed in Love, Year Card & Feelings". Both target "love" queries that the separate Liebe/love article also targets. [Verified, local]
- Google's test: "Does the content provide insightful analysis or interesting information that is beyond the obvious?" and "Does the content provide substantial value when compared to other pages in search results?" — [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). Commodity content "is often based on common knowledge" — [AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- QRG 4.6.5: "Pages and websites made up of content created at scale with no original content or added value for users, should be rated Lowest, no matter how they are created. Even if you are unsure of the method of creation ... you should still use the Lowest rating when you strongly suspect scaled content abuse after looking at several pages on the website." QRG 4.6.6 also says "the use of Generative AI tools alone does not determine the level of effort or Page Quality rating." — [QRG, 11 Sep 2025](https://static.googleusercontent.com/media/guidelines.raterhub.com/en//searchqualityevaluatorguidelines.pdf)

### Inferences
- [Inferred] Low lexical overlap protects against duplicate clustering ("Duplicate without user-selected canonical"), but not against the "anyone could have written this" judgment Mueller described. A rater who looks "at several pages" sees 312 pages per language with the same outline and stock openings. That is the pattern described in QRG 4.6.5.
- [Inferred] The four life-area variants per card are query-variation pages, the case in the AI optimization guide's "separate content for every possible variation" warning. Search demand probably exists for "<card> Liebe" (love), and maybe "Beruf" (career), but likely not for "<card> Entscheidung" (decision) or "Spiritualität" (spirituality). This should be checked against keyword data.
- [Inferred] The lexicon entry and the Liebe article compete for the same "<card> Liebe" queries, so Google has to pick one of two weak pages.

### Gaps
- I did not run per-URL keyword demand checks for each area (no keyword tool access in this task). The demand for "Entscheidung" and "Spiritualität" is unverified.
- I did not compare the pages against competitor pages for originality. The commodity judgment rests on Google's definition, not on a SERP diff.

## 4. Horoscopes: stale or dated content, and is a 72-page daily templated set a risk?

### Takeaway
The daily pages update the date but **not the core text**. The sign's "Tägliche Sternenbotschaft" (daily star message) was word-for-word identical on 30 Oct and 4 Nov 2026; only the moon line and the card change. That matches Google's explicit warning sign about "changing the date of pages to make them seem fresh". When the rebuild breaks, the title also shows a stale date (live: "5. November 2026" on 19 Nov).

### Cited Findings
- Warning sign: "Are you changing the date of pages to make them seem fresh when the content has not substantially changed?" — [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) [Verified]
- Live title on 19 Nov 2026: "Horoskop heute Widder: Tageshoroskop 5. November 2026" (curl of https://4mytarot.com/de/horoskope/heute/widder/). The dist version says 4 Nov 2026. [Verified]
- Git history of `dist/de/horoskope/heute/widder/index.html`: the versions of 30 Oct 2026 (commit 5d9b92b36) and 4 Nov 2026 (7c342e6a3) share the identical message "Dein inneres Feuer brennt heute besonders hell. Die Sterne laden dich ein, mutig voranzuschreiten und deine natürliche Führungsqualität einzusetzen." Overall, 11 of 19 sentences are identical and the 5-gram Jaccard is 37.1%; the changed parts are the moon line and the card of the day. [Verified, local]
- Thin and templated: the DE daily pages have 175–211 words of main content. Between signs, 16.7–17.6% of sentences are shared (moon-phase boilerplate). Widder "woche" (weekly) vs "liebe" (love) share 38.1% of sentences, because both show the same weekly moon list and the love page title says "Liebeshoroskop … heute" with a date. Section sizes: 6 horoscope types × 12 signs = 72 pages per language, about 432 site-wide; the "today" set is 12 × 6 = 72. [Verified, local]
- The weekly and love pages carry `datePublished`/`dateModified` "2026-11-02" while the visible date reads "Mittwoch, 4. November 2026". [Verified, local]
- QRG on astrology: pages should not be counted as Harmfully Misleading if they contain "Non-YMYL content created with a clear entertainment purpose, containing no hard claims of factual accuracy ... Examples include many types of fiction, satire or parody, astrology, folklore, myths, and urban legends." — [QRG, 11 Sep 2025](https://static.googleusercontent.com/media/guidelines.raterhub.com/en//searchqualityevaluatorguidelines.pdf) [Verified]
- `SEO-TRACKER.md` records a fix in the undeployed November branch: "Dated 'today' pages and horoscope hubs committed daily, so their date does not go stale." — `i:/4mytarot/docs/seo/SEO-TRACKER.md` [Verified]

### Inferences
- [Inferred] Committing daily fixes the stale title but not the bigger issue: a date-only refresh of static per-sign text is the "fake freshness" pattern. Big horoscope publishers rank on brand and author, and a low-authority site cannot compete on "horoskop heute <zeichen>" with about 200 words of recycled text.
- [Inferred] The life-area horoscopes (Liebe, Karriere, Finanzen, Gesundheit) for 12 signs in 6 languages (288 pages) are thin variations of one another. Gesundheit (health) and Finanzen (money) also touch YMYL areas (QRG "YMYL Health or Safety", "YMYL Financial Security").
- [Inferred] Removing a date from a title whose text never changes would make the page honest, but it also removes the "heute" (today) intent the page targets.

### Gaps
- I did not check whether the moon-sign computation is accurate (that is outside this policy scope).
- There is no Google statement specific to horoscope sites; the guidance applied here is general.

## 5. YMYL / E-E-A-T: is tarot or astrology YMYL in the current rater guidelines, and what trust signals does 4mytarot show?

### Takeaway
The current QRG is dated **11 September 2025**; the official PDF downloaded on 19 Nov 2026 still carries that date. It names astrology as non-YMYL entertainment content when it makes no hard factual claims. Tarot is not named. Pages that advise on health, money or major life decisions drift toward "YMYL Health or Safety / Financial Security / Other". 4mytarot's trust basics are present and honest: a named operator, address, a person responsible for content, an automation statement and a disclaimer. What it lacks is any authorship, method or AI disclosure on the articles themselves.

### Cited Findings
- QRG version header: "General Guidelines September 11, 2025". — [QRG PDF](https://static.googleusercontent.com/media/guidelines.raterhub.com/en//searchqualityevaluatorguidelines.pdf) [Verified]
- YMYL definition: topics that "could significantly impact the health, financial stability, or safety of people, or the welfare or well-being of society". Categories: "YMYL Health or Safety: Topics that could harm mental, physical, and emotional health …", "YMYL Financial Security", "YMYL Government, Civics & Society", "YMYL Other". "Many or most topics are not YMYL". — QRG section 2.3 [Verified]
- Astrology is listed among the non-YMYL "clear entertainment purpose" examples (QRG section on Harmfully Misleading Information; quoted in section 4 above). The only other niche mention is "best fortune teller sites", used as an example of site reputation abuse (QRG 4.6.4). The text search found no "tarot", "psychic" or "horoscope". [Verified]
- Who is responsible (QRG 2.5.2): "Every page belongs to a website, and it should be clear: Who ... is responsible for the website. Who ... created the content on the page you are evaluating." QRG 2.5.3 adds: "Some kinds of websites need fewer details ... humor websites may not need the level of detailed contact information we would expect from online banking websites." [Verified]
- Google: "Of these aspects, trust is most important"; "our systems give even more weight to content that aligns with strong E-E-A-T" for YMYL topics; "Rater data is not used directly in our ranking algorithms." — [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) [Verified]

**4mytarot live pages (curl, 19 Nov 2026) [Verified]**
- /de/impressum/: "Aare Beratung, Sägeweg 9, 2545 Selzach, Schweiz", "E-Mail: kontakt@4mytarot.com", "Verantwortlich für den Inhalt: Andrea Brotschi" (responsible for content). Title: "Impressum | 4mytarot.com – Schweizer Tarot-Plattform". — [Impressum](https://4mytarot.com/de/impressum/)
- /de/ueber-uns/ (about) names the operator and states: "4mytarot ist vollständig automatisiert. Es gibt keine Kartenlegerinnen, Medien oder Beraterinnen …" (fully automated; no human card readers, mediums or advisers). "Die Karten werden zufällig gezogen" (cards are drawn at random). Interpretations "folgen der Tradition des Rider-Waite-Smith-Tarots" (follow the Rider-Waite-Smith tradition). It states its principles ("Wir versprechen keine Ergebnisse und keine Treffsicherheit": no promised results or accuracy; "Kein Ersatz für Fachleute": no substitute for professionals) and links to a Haftungsausschluss (disclaimer). — [Über uns](https://4mytarot.com/de/ueber-uns/)
- The About page does **not** say who writes or reviews the Ratgeber/Lexikon texts, nor that they are AI-generated. The card articles have no byline; schema author is the Organization. — live `/de/ratgeber/karten/der-turm-tarot-liebe/`

### Inferences
- [Inferred] Tarot is close to astrology in the QRG's terms: non-YMYL entertainment and reflection content, which is not held to YMYL accuracy standards. The "Entscheidung" (decision) articles and the Gesundheit/Finanzen horoscopes are the parts closest to YMYL (emotional health, money). They need the existing disclaimer framing to be visible on the page.
- [Inferred] The automation statement is a strength under "Who/How/Why", because it is not deceptive. The cheapest trust fix with no visible redesign is a short method and AI-disclosure line: who curated and reviewed, how texts were produced, when they were last reviewed. It could go below the content or on the About page, and fits the client's no-UI-change rule. Inventing personas would breach the 2026 "Fabricating creator profiles" warning.
- [Inferred] Trust signals cannot offset scaled-content signals. The impressum is fine; the indexing problem comes from the volume and nature of the content.

### Gaps
- I did not find any Google statement after Sep 2025 changing the YMYL treatment of esoteric content. I also found no confirmation of a QRG revision in 2026; if one exists, it was not on the official URL on 19 Nov 2026.

## 6. Case studies (2024–2026): did sites recover by pruning or noindexing templated or translated sections?

### Takeaway
There is no rigorous, independently verified case study isolating the effect of noindexing a templated or translated section. The credible evidence is mixed. Google says removing search-first sections "can help". Mueller (Nov 2026) says just shrinking the site doesn't significantly help. A well-documented publisher (DMARGE) cut about 12K articles to about 3K and did not recover. Most "pruning worked" stories are self-reported agency or blog posts.

### Cited Findings
- DMARGE (Australian men's lifestyle publisher; reported by PPC Land on 25 May 2025 from the publisher's own Medium case study). It removed about 2,000 health articles and whole categories, deleted tag pages, and cut from about 12,000 to about 3,000 articles. It also added subject experts and spent about $200K (about $295K including owner time). Monthly uniques fell from about 8M to about 300K, and the post reports no visible recovery. Source quality: the publisher's own account, secondary report. — [PPC Land](https://ppc.land/publisher-spends-200-000-trying-to-recover-from-google-algorithm-changes/)
- Gizmodo ES: about 7K AI-translated articles, translated from articles by its own editorial staff, surged in Spain and Mexico. Reddit's AI-translated URLs also surged. Both suggest translation of genuinely valuable source content is tolerated. Source quality: a respected recovery consultant (Glenn Gabe), using Semrush visibility charts. — [GSQi, May/Jun 2025](https://www.gsqi.com/marketing-blog/auto-translating-content-google-scaled-content-abuse/)
- Gabe also reports, without naming sites, brands that "lost ground in spam updates or received manual actions tied to scaled machine translation". — [GSQi](https://www.gsqi.com/marketing-blog/auto-translating-content-google-scaled-content-abuse/)
- Pruning "success" posts found but **not verified**, all low quality (vendor or anonymous blogs, no methodology):
  - A Dev.to post claims sites that deleted or noindexed their weakest 20–30% recovered within 2–3 weeks after the Dec 2025 update. — [Dev.to](https://dev.to/synergistdigitalmedia/googles-december-2025-core-update-hit-different-recovery-strategies-that-actually-work-1g54)
  - Wild Creek Studio claims 90% of lost traffic regained after removing half the content (headline only seen). — [Wild Creek Studio](https://www.wildcreekstudio.com/case-study-how-we-helped-a-website-get-back-90-of-lost-traffic-by-removing-half-its-content/)
  - Treat both as anecdotal.
- Google on timing: "it could take several months", possibly "waiting until the next core update", though unannounced smaller core updates also count (docs change, 9 Dec 2025). — [Core updates](https://developers.google.com/search/docs/appearance/core-updates) [Verified]

### Inferences
- [Inferred] The evidence supports **combining** removal with improvement, not pruning alone. Pruning helps when the removed section is what makes the site look search-first. For 4mytarot that is plausible, because about 58% of the site is one AI-generated matrix and about 83% is non-German.
- [Inferred] Expected effect of noindexing the weakest sections, labelled [Inferred]: a faster crawl and evaluation of the remaining pages, and a cleaner site-level signal at the next core update. It will not produce immediate traffic, which is near zero anyway, so little is lost. Without better remaining pages, Mueller's warning applies: smaller is not better by itself.

### Gaps
- I found no credible 2024–2026 case on a small, low-authority site that noindexed a programmatic or AI matrix, with before/after Search Console indexing data. The most relevant evidence will come from 4mytarot's own Search Console data after a change.
- I could not open Seer Interactive's often-cited pruning case (it predates 2024 anyway).

## 7. Page-type recommendations: keep, improve, consolidate or noindex

### Takeaway
Concentrate indexable content on German pages with real tool value or editorial effort, and take the AI-generated matrices and thin dated variants out of the index (noindex plus removal from sitemaps; keep the URLs live so the UI is unchanged). Re-admit pages one section at a time, only after review. This follows Google's own instruction "If you're hosting such content on your site, exclude it from Search" for content at risk under scaled content abuse. It is the reversible option, consistent with Google's "deleting is a last resort".

### Cited Findings
(Grounds are the cited items in sections 1–6; this table is the application.)

| Page type (all 6 langs unless noted) | Approx. pages | Recommendation | Reasoning | Expected effect | Label |
|---|---|---|---|---|---|
| Home, free reading tools, Tageskarte, Ja-Nein-Tarot, Jahreskarte calculator | ~10–15 per lang | **Keep + improve (DE first)** | Interactive tools count as main content ("calculators, online tools", per [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)); they are the least commodity-like asset | Primary candidates to get indexed and rank; benefit most from a cleaner site signal | Inferred |
| 78-card lexicon | 78 per lang | **Keep DE + EN; improve** (a method note: RWS source, how meanings were compiled, review date). Retitle so it no longer targets "Liebe umgekehrt" (love, reversed) queries owned by the area article. Other langs: noindex unless reviewed | Canonical "card meaning" hub; currently commodity; cannibalises area pages | Consolidates card-query signals onto one URL per card | Inferred |
| Card × Liebe (love) | 78 DE | **Improve or consolidate into lexicon.** Either merge a love section into each lexicon entry and 301 the article, or keep only after human edit adding non-commodity value | Love is the area with likely demand; the article overlaps the lexicon | Fewer, stronger card pages | Inferred |
| Card × Beruf / Entscheidung / Spiritualität (career, decision, spirituality) | 234 DE | **Noindex (keep live)**, drop from sitemap and hreflang; candidates to merge as sections of the lexicon later | Query-variation matrix (AI optimization guide warning); AI prose with a fixed outline; QRG 4.6.5 "after looking at several pages" pattern | Removes ~44% of the DE indexable inventory that most resembles scaled content | Inferred |
| Card × area, en/es/it/fr/tr | 1,560 | **Noindex all** until native review. Fix nine-of-swords-love raw JSON now (live defect) | Separately AI-generated per language, no review disclosed, visible defects; Gabe: "DO NOT simply scale AI-generated content to other languages" | Biggest reduction in scaled-content exposure; negligible traffic loss (traffic ≈ 0) | Inferred (defect Verified) |
| Daily "heute/today" horoscopes | 72 | **Improve or noindex.** If the per-sign message stays static, drop the date claim or noindex. Index only if text changes daily in substance and the build cannot go stale | Matches "changing the date of pages to make them seem fresh" warning (verified identical text 30 Oct vs 4 Nov) | Avoids the fake-freshness pattern; ends stale-date SERP titles | Verified (pattern) / Inferred (action) |
| Weekly + life-area horoscopes (Liebe, Karriere, Finanzen, Gesundheit) | 360 | **Consolidate**: one indexable page per sign per language (DE first) with weekly and area sections; noindex the variants | ~200-word thin variants that share sentences (38% Woche vs Liebe); Finanzen/Gesundheit edge into YMYL | 360 → ≤72 indexable; stronger single sign pages | Inferred |
| Zodiac sign pages, Chinese zodiac pages | 13 + 13 per lang | **Keep DE (improve), noindex non-DE unless reviewed** | Evergreen, about 1K words, only 8.6% sentence overlap between signs; DE explainers added in Nov pass | Solid evergreen core for DE | Inferred |
| Guides (/de/ratgeber/…), e.g. "Kann Tarot die Zukunft vorhersagen?" | ~12 per lang | **Keep DE**; add a byline or editorial and method note; other langs only if reviewed | 0% overlap with each other; honest, non-commodity angles ("tarot-keine-vorhersage") | Best E-E-A-T carriers | Inferred |
| /de/rauhnaechte/, /de/tarot-jahreskarte/ (DE only) | 2 | **Keep**; make sure 2026/27 facts are human-checked (gen-AI guidance) | Seasonal and tool-like; distinct (0% overlap) | Index likelihood depends on site-level signal improving first | Inferred |
| Legal and trust pages (impressum, about, disclaimer) | ~10 per lang | **Keep; add an AI and method disclosure paragraph** to About (text only, no layout change) | "Who/How/Why"; honest automation statement already present | Removes ambiguity a rater would flag | Inferred |

Rough outcome for the DE-first scenario [Inferred]: about 539 DE pages minus about 234 area articles minus about 60 horoscope variants leaves about 240 indexable DE pages, plus a small reviewed EN set. That is down from about 3.2K indexable pages, against the 463 indexed today.

### Inferences
- [Inferred] Order of operations:
  1. Fix the live defects (raw JSON, duplicate reflection blocks, stale dates).
  2. Noindex the non-DE card sets and the DE non-love areas, and remove them from sitemaps and hreflang clusters at the same time. Hreflang must not point to noindexed alternates.
  3. Improve the lexicon, Liebe and guides with a disclosed review.
  4. Wait for re-evaluation, which may take months or a core update.
  5. Re-admit sections one at a time, tracking each in Search Console.
- [Inferred] Use noindex plus "keep live" rather than 404 or 301 for now. It is reversible, keeps the UI unchanged as the client requires, and follows Google's "exclude it from Search" wording. Use 301 consolidation only where content is merged.
- [Inferred] Measure success by indexing first: the share of submitted DE URLs indexed, and the fall in "Crawled – currently not indexed" for the kept set. Rankings come second.

### Gaps
- Without Search Console's per-section indexed counts, I cannot tell which of the 463 indexed URLs would be affected. Before noindexing, check that indexed pages with any impressions are not removed.
- I did not run keyword demand validation for each area and language. The Beruf (career) area may deserve the same "improve" treatment as Liebe if demand exists.
