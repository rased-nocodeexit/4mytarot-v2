# Design inspiration: what the best tarot and astrology sites do, and what Lumen should take from them

Research for the 4mytarot redesign (Nov 2026). It adds to [`DESIGN.md`](./DESIGN.md) (Lumen) and does not replace it.
Lumen's tokens, primitives and hard rules still apply: one h1, no changes to text, URLs or SEO, CLS 0, CSS/inline-SVG
decoration only, no gold except the logo, WCAG 2.2 AA in both themes.

**Screenshots** are in `.data/inspo/` (git-ignored, so they exist only on the local machine). To make them again, run
`npx tsx .data/inspo/shoot.mts` (main list), `… shoot.mts extra` and `… shoot.mts extra2`.
File names follow `<site>-<page>-<width>[-full].png`, at 1440 px for desktop and 390 px for mobile. A full-page shot is
cut off at 6000 px.

Sites reviewed: Co–Star, The Pattern, Labyrinthos, CHANI (home + app), Nebula, Sanctuary, astrology.com (horoscope,
sign, compatibility), tarot.com (home, card), horoscope.com, Cafe Astrology, Astrostyle (home, horoscope),
The Tarot Guide, Trusted Tarot, ASTROWOCHE (DE), Headspace (home and pricing), Notion (pricing) and Oura.
These sites blocked the headless browser, so there are no screenshots of them: Biddy Tarot, viversum.de, questico.de
and calm.com.

---

## 1. Top 12 concepts to adopt (ranked)

| # | Concept | Seen at | Lumen translation (one line) |
|---|---|---|---|
| 1 | **Editorial calm: a huge serif headline next to tiny sans/mono labels, hairlines, a lot of air** | `costar-home-1440-full.png`, `pattern-home-1440-full.png`, `notion-pricing-1440.png`, `oura-home-1440.png` | Fraunces 400–500 at display sizes, `tracking-[-0.03em]`. Small uppercase labels (`text-[11px] tracking-[0.18em]`). Separate sections with `border-t border-line` instead of boxes. |
| 2 | **Intent tiles right under the hero** ("What kind of headspace are you looking for?") | `headspace-home-1440-full.png` | A 2×3 or 3×2 grid of the tools that already exist (love, yes/no, daily card, career, horoscope, compatibility). Each tile is a row: icon tile + label + chevron, `h-16 rounded-2xl ring-1 ring-line`. |
| 3 | **The zodiac medallion grid as the main way to navigate** | `astrostyle-home-390.png`, `astrowoche-home-390.png`, `sanctuary-home-1440-full.png` | 12 round medallions: an inline-SVG glyph on an element tint, then the name, then dates. 4 columns on mobile and 6 or 12 on desktop. On horoscope pages a snap-scroll strip variant sits at the top. |
| 4 | **The card is the hero of a card page**, with previous and next cards on either side | `labyrinthos-card-1440-full.png`, `tarotcom-card-1440.png` | The card image in front of an aurora blob on a `rounded-[2rem]` panel. A smaller, dimmed previous and next card sit at the sides and link to their pages. Under the card go the upright/reversed keyword chips. |
| 5 | **"At a glance" fact and keyword tables** before the long text | `labyrinthos-card-1440-full.png` (keyword table, love/career/finance table), `astrologycom-sign-1440-full.png` | A `dl` grid in a sunken well: element, planet, number, yes/no tendency. A two-column upright/reversed keyword card. Jump links to the h2s. |
| 6 | **Time tabs + day pills + follow-up question chips** on horoscopes | `horoscopecom-horoscope-1440.png`, `astrologycom-horoscope-1440-full.png`, `astrostyle-horoscope-1440-full.png` | A segmented control (yesterday, today, tomorrow, week), a row of weekday dots, and 3 "ask the AI" question chips that link to the AI reading. |
| 7 | **Energy and star meters, plus "today's matches"** | `horoscopecom-horoscope-1440-full.png` (Star Ratings, Today's Matches) | 4 meter rows (love, career, energy, mood). Each is 5 dots or a slim bar in `uv`/`ember`, with a label. Next to it, 3 sign medallions for "Heute harmoniert ihr mit". |
| 8 | **Radio-card plan picker, billing toggle, "Recommended" badge** | `headspace-pricing-390.png`, `headspace-pricing-1440-full.png`, `notion-pricing-1440.png` | Plans are selectable cards (`role=radio`) followed by one primary CTA. A monthly/yearly segmented control has a "save x %" note. Feature lists read "Everything in Basic, plus:". |
| 9 | **Product UI vignettes with floating notification chips** | `chani-app-1440-full.png`, `costar-home-1440-full.png`, `pattern-home-1440-full.png` | Dashboard and AI marketing built from real UI drawn in CSS: a tilted "phone" card with 2–3 floating `shadow-float` chips around it ("Vollmond heute", "Deine Tageskarte ist da"). No screenshots or photos. |
| 10 | **Line-art wheels and orbits as decoration** | `costar-natal-1440.png`, `pattern-home-1440-full.png`, `sanctuary-home-1440.png` | The existing `ZodiacWheel` and orbit rings drawn as `stroke-[var(--line)]` SVG behind heroes, with one slow rotation (`rd-spinSlow`). Planet dots in `uv-500` and `ember-500`. |
| 11 | **Forms written as sentences** ("I was born in __ on __ at __") | `costar-natal-1440.png`, `costar-home-1440-full.png` (bottom) | Astro profile, birth data and compatibility inputs sit inside one Fraunces sentence, using inline inputs with a dotted underline. A normal stacked form is the fallback at < 400 px. |
| 12 | **Trust as a calm stat band and press-style quote cards** | `headspace-pricing-1440-full.png` (4.9 Stars / 611.9K / 105M+), `costar-home-1440-full.png` (quote cards), `sanctuary-home-390.png` (laurel) | 3–4 `Stat` cards (serif number + muted label), a laurel-framed rating badge drawn in SVG, and quote cards with a big serif quotation mark. Use only claims that are real. |

---

## 2. Colour and typography trends: what fits Lumen

| Trend | Where | Verdict for Lumen |
|---|---|---|
| Cream / porcelain / off-white canvas | Co–Star (#f5f5f5 + grid lines), Oura (warm cream), Pattern (blush bands), Notion | **Adopt.** Lumen's `--surface` is already porcelain. Alternate section backgrounds as surface → `surface-sunken` → surface → one ink band. |
| Large editorial serif headlines, light weight | Co–Star, Pattern, Oura, Sanctuary (heavy display serif) | **Adopt.** Fraunces at `font-[450]` for display sizes, with `opsz` high and `SOFT` 50–100. Keep 500 for h2 and h3. Avoid the extra-bold "Sanctuary" look. |
| Monospace or uppercase micro-labels | Co–Star (mono caps), CHANI (mono body) | **Adopt for labels only** (eyebrows, meta, dates, card numbers). Use `font-sans font-semibold uppercase tracking-[0.16em] text-[11px]`. Never use them for body text: German compounds get too long. |
| One dark ink band per page | Co–Star "What is this", Pattern connections band, Headspace blue block | **Adopt.** `bg-ink-950 text-white rounded-[2rem]` with a radial ultraviolet glow. Use it once per page at most, usually for the CTA or the explainer. |
| Line-art glyphs and chart wheels | Co–Star, Pattern, ASTROWOCHE sign tiles, astrology.com compat circles | **Adopt.** Inline SVG at 1.25–1.5 px stroke in `currentColor`. This is the Lumen replacement for star-field photos. |
| Illustrated zodiac portraits | Astrostyle | **Take the layout, not the illustrations.** Lumen draws glyph medallions on element tints. There are no new images. |
| Grain and paper texture | CHANI (grid paper, torn paper) | **Optional and very subtle.** At most a 2 % SVG `feTurbulence` noise on the ink band. No torn-paper or collage cut-outs. |
| Deep night palettes with purple nebula photos | horoscope.com, The Tarot Guide, ASTROWOCHE heroes, Nebula | **Avoid.** It is the look the owner dislikes and it breaks the Lumen rule "no star-field images". Dark mode should be ink night with aurora glows, not nebula photos. |
| Gold-on-dark ornaments, filigree, "✦ ✦ ✦" dividers | Labyrinthos, The Tarot Guide | **Avoid gold.** Keep the idea of a small 3-dot divider and draw it in `text-highlight` (ember). |
| Saturated candy blocks (yellow, orange, blue) | Headspace | **Use only small accents.** `sun-200` and `ember-200` tints are fine on intent tiles and meters, never on full panels. Ultraviolet stays the only brand colour. |

**Type scale to standardise:**

| Role | Classes |
|---|---|
| Display (home h1) | `text-[2.75rem] sm:text-6xl lg:text-[5.5rem] leading-[0.95] tracking-[-0.035em]` |
| Page h1 | Keep the current `PageHero` scale. Add `tracking-[-0.03em]`. |
| h2 | `text-3xl sm:text-[2.6rem] leading-[1.05]` |
| h3 / card title | `text-xl sm:text-2xl font-serif` |
| Body | Manrope 17 px (`text-[1.0625rem] leading-[1.7]`) in Prose. Reading measure `max-w-[68ch]`. |
| Meta labels | 11–12 px, uppercase, tracked, `text-ink-muted` |

German compound words: add `hyphens-auto` to h1–h3 and to card titles (the `lang` attribute is set per locale). Keep
`text-balance`.

---

## 3. Recommendations by page type

### 3.1 Home hero
- **What the best sites do:** Co–Star puts one centred serif wordmark-size headline, one sentence and two buttons above a
  product visual (`costar-home-1440-full.png`). Sanctuary keeps a left-aligned headline, adds a trust laurel next to the
  CTA, and floats question bubbles around round images (`sanctuary-home-1440.png`). Headspace follows the hero directly
  with an intent picker (`headspace-home-1440-full.png`).
- **Why it works:** The visitor gets one promise and one action, and then learns where to click next.
- **4mytarot:**
  - **Layout:** Split hero, `lg:grid-cols-[1.1fr_0.9fr]`.
    - Left side: Eyebrow, display h1 with one `.lumen-gradient-text` word, a one-line lead, then `primary`
      ("Kostenlos Karten legen") + `secondary` buttons. A rating line follows: SVG laurel + "4,8 / 5" + a muted count,
      only if the data is real.
    - Right side: a **fan of three real card images** (`public/cards`, `rounded-2xl shadow-float`, rotated −8°/0°/8°).
      Behind it sit a `ZodiacWheel` line-art ring (`opacity-40`, `rd-spinSlow`) and aurora blobs. Two or three floating
      "question chips" sit around the fan, Sanctuary-style: "Liebt er mich?", "Neuer Job?" (from existing copy) in
      `bg-surface-raised/90 backdrop-blur rounded-2xl px-3 py-2 text-sm shadow-float`.
  - **Mobile:** Text first, then the fan scaled to `max-w-[300px]`. Hide the chips below `sm`.
  - **Intent tiles:** Directly under the hero, in a `-mt-8` overlapping row, 2 columns on mobile and 3 on desktop
    (concept 2).
  - **Motion:** The cards `animate-fade-up` with a 60 ms stagger. One `animate-float` on the middle card only.
  - **CLS:** Reserve the fan box with `aspect-[4/3]`.

### 3.2 Navigation / mega menu
- **What the best sites do:** Sanctuary uses a floating pill nav (`rounded-full bg-white` inset 24 px from the edges,
  `sanctuary-home-1440.png`). Co–Star and Pattern use a sparse header with 4–5 items in small caps. tarot.com shows how
  a too-dense menu and a second sign row become noise (`tarotcom-home-1440-full.png`). ASTROWOCHE puts a sign strip right
  under the header (`astrowoche-home-390.png`).
- **4mytarot:**
  - **Header:** Sticky and `h-16`. On scroll it becomes a floating pill:
    `mx-3 mt-2 rounded-full bg-surface-raised/80 backdrop-blur-xl ring-1 ring-line shadow-[var(--shadow-card)]`.
    Before scroll it is full-width and transparent over the hero. Use transform/opacity only, with no height change.
  - **Top-level items:** At most 5 (Tarot · Horoskope · Sternzeichen · Lernen · Premium), plus account and theme.
  - **Mega menu:** A `rounded-[1.75rem] shadow-float` panel in three zones.
    - Zone 1: a list of tools, each with an icon tile and a 1-line description.
    - Zone 2: a 12-sign mini medallion grid for Horoskope and Sternzeichen (`size-10` circles, 6×2).
    - Zone 3: a featured card, either today's card image or the premium teaser on `bg-ink-950`.
  - **Mobile:** A full-height sheet with accordion groups. The sign grid is 4×3. The primary CTA is pinned at the bottom
    with `pb-[env(safe-area-inset-bottom)]`.

### 3.3 Tarot reading flow (choose spread → shuffle → draw → result)
- **What the best sites do:** tarot.com shows three face-down backs with **position labels under each slot** ("Self /
  Situation / Challenges") and one CTA (`tarotcom-home-1440-full.png`). Labyrinthos captions decks like a museum plate
  ("fig. 1 — 1910 Rider Waite Smith", `labyrinthos-card-1440-full.png`).
- **4mytarot:**
  1. **Choose the spread:** Radio-cards (concept 8). Each shows a mini diagram of the layout, drawn as
     `rounded-[3px] bg-accent-soft` slots in CSS grid, plus the spread name, the card count and a duration chip.
  2. **Question:** A large single textarea styled like a sentence (`font-serif text-2xl`), with suggestion chips
     underneath.
  3. **Shuffle:** A stacked deck of backs (ultraviolet gradient + star glyph) using the existing `rd-shuffleLeft` and
     `rd-shuffleRight`. A progress stepper sits on top, as 4 dots joined by a hairline, with the active dot `bg-accent`.
  4. **Draw:**
     - Desktop shows a horizontal **fan of 22 or 78 backs**: `-ml-10` overlap, hover lifts `-translate-y-3`, and a
       selected card moves into the next free labelled slot.
     - Mobile shows a horizontally scrollable fan (`snap-x`) with a sticky slot bar at the bottom.
     - Keyboard: arrow keys move focus and Enter picks a card.
  5. **Result:**
     - Use the spread geometry: Celtic cross on desktop, a vertical list on mobile.
     - Each card flips (`rd-flip*`) one after another, then a **position caption** appears in museum-plate style:
       `text-[11px] uppercase tracking-[0.16em]` "Position 2 · Hindernis", then the card name in serif.
     - The interpretation sits in stacked panels. On desktop a sticky right rail shows the summary, "save reading" and
       "ask the AI".
- **Mobile:** Every step fits in one viewport with no scroll during selection. Touch targets are ≥ 44 px, and so are
  card hit areas even when the cards overlap: use an invisible `::before` that extends the hit area.

### 3.4 Daily card / yes-no / year card tools
- **What the best sites do:** tarot.com shows three labelled backs and one dark CTA. Co–Star's daily view
  (`costar-home-1440-full.png`, middle phone) gives the date, one serif sentence, then **Do / Don't** lists.
  horoscope.com adds "Card of the Day" with a short text.
- **4mytarot:**
  - **Tool panel:** A single centred panel, `max-w-xl`, with one big card back (`w-56 aspect-[7/12]`), a pulsing ring
    `ring-4 ring-accent/20` and the caption "Tippe, um deine Karte zu ziehen".
  - **Result:** The card flips and the result slides in below with the card name in serif and a 1-sentence essence.
    Then come three chips (theme, energy, yes/no), a **Do / Lass** two-column list with `Check` and `X` lucide icons
    on `accent-soft` and `ember-200` tiles, and the "Mehr zur Karte" link.
  - **Yes/no:** The answer is a giant serif word ("Ja" / "Nein" / "Vielleicht") with a 3-segment meter underneath. No
    colour-only meaning: show the word and an icon.

### 3.5 Card meaning page
- **What the best sites do:** Labyrinthos puts the card on a coloured panel with abstract blob shapes. Then it shows a
  keyword table (upright | reversed), a deck-comparison plate, a pull-quote in italic serif, a love/career/finance mini
  table, and h2/h3 sections with italic serif h3s (`labyrinthos-card-1440-full.png`). tarot.com has
  Upright/Reversed/Advice jump links and the previous/next cards flanking the card (`tarotcom-card-1440.png`).
- **4mytarot:**
  - **Hero:** `lg:grid-cols-[minmax(0,1fr)_420px]`. On the left: breadcrumbs, Eyebrow ("Große Arkana · 0"), h1, lead,
    and jump-link chips for each h2. On the right: the card at `w-64` in front of the aurora, with ghost previous/next
    cards at `scale-75 opacity-50 -rotate-6/rotate-6` (links with aria-labels).
  - **At a glance:** A two-column card. The upright side has a `Sun` icon and the reversed side a `RotateCcw` icon, and
    each has a keyword chip list. Under it sits a `dl` fact row: element, planet, zodiac, number, yes/no.
  - **Life areas:** A 3-up bento for love, career and finance. Each tile has a one-line essence, linking to the h2.
  - **Pull-quote:** Once per page, in `font-serif italic text-2xl text-accent` with a 3-dot ember divider above and
    below.
  - **Body:** Prose at 68ch. h3s in serif italic to give a softer rhythm. A sticky ToC on `xl` in the right column.
  - **End:** A "Nächste Karte" card strip (horizontal scroller of 6 card thumbnails), then the FAQ.
  - **Mobile:** The card comes first, centred, at `w-48`. Previous/next become a bottom bar
    ("← König der Münzen · Der Magier →").

### 3.6 Lexicon / index grid
- **What the best sites do:** Labyrinthos uses suit filter pills, an ink section intro per suit, and uniform tall
  tiles. Each tile has the card art, the name in serif, the upright/reversed keywords and "Full meaning"
  (`labyrinthos-index-1440-full.png`, `labyrinthos-index-390.png`).
- **4mytarot:**
  - **Filter bar:** A sticky, horizontal-scroll segmented control: Alle · Große Arkana · Stäbe · Kelche · Schwerter ·
    Münzen. Plus a search input (client filter, while the server-rendered list stays complete for SEO).
  - **Section intro per suit:** Element glyph + h2 + 2 lines + keyword chips, on `surface-sunken`, `rounded-[2rem]`.
  - **Grid:** 2 columns on mobile, 4 on `md`, 6 on `xl`. Each tile is the card image `aspect-[7/12]` + name + 3
    keywords, `line-clamp-1`. On hover the tile lifts and shows "upright · reversed" keywords. Show no more than one
    line of text per tile so the grid stays calm.

### 3.7 Guide / article page
- **What the best sites do:** Astrostyle and astrology.com use a clean 1-column body with a related-tags cloud
  (`astrostyle-horoscope-1440-full.png` "More About Aries" pills). CHANI article cards use a big visual, a short title
  and one button (`chani-home-1440-full.png`).
- **4mytarot:**
  - **Header:** An editorial header: Eyebrow (category) · h1 · lead · meta row (reading time, date, author) with
    hairlines above and below.
  - **Body:** Prose with a drop-cap first letter (`first-letter:font-serif first-letter:text-6xl first-letter:float-left`).
    Callouts sit in `accent-soft` wells.
  - **Related:** "Verwandte Themen" as a pill cloud, then a 3-up article grid.
  - **Article tiles:** No photos. Use a gradient "cover" made of aurora + an inline glyph per category.

### 3.8 Horoscope (daily, weekly, love) with a sign picker
- **What the best sites do:**
  - horoscope.com and astrology.com put Yesterday/Today/Tomorrow/Weekly tabs right under the title, a date, 1
    paragraph, then **3 follow-up questions** that lead into a paid or AI product. Below that come star ratings and
    "Today's matches" (`horoscopecom-horoscope-1440-full.png`, `astrologycom-horoscope-1440-full.png`).
  - Astrostyle has weekday pills (MON…WKN) and a related-pill cloud.
  - ASTROWOCHE has a line-art sign strip with type pills (Jahres-, Tages-, Wochenhoroskop) (`astrowoche-home-390.png`).
- **4mytarot:**
  - **Sign strip:** At the top, a 12 medallion strip (`snap-x` scroll on mobile, one row on desktop) with the active
    sign ringed in `ring-2 ring-accent`.
  - **Header row:** The medallion (large, `size-20`) + h1 + date + a segmented control (Gestern · Heute · Morgen ·
    Woche · Monat). These are links for SEO, not JS tabs.
  - **Text:** At reading size, plus a 3-dot divider.
  - **"Frag weiter":** 3 question chips with an arrow that link to the AI reading.
  - **Side rail on desktop, or stacked on mobile:**
    - Energy meters (concept 7): Liebe, Beruf, Energie, Stimmung.
    - Lucky number and colour as small stats.
    - "Heute harmoniert ihr mit": 3 mini medallions.
  - **Type switch:** "Mehr für Widder" as a pill cloud.

### 3.9 Zodiac sign profile page
- **What the best sites do:** astrology.com covers the sign at a glance (dates, symbol, element, modality, ruling
  planet), then strengths and challenges, likes and dislikes, best matches and the tarot card
  (`astrologycom-sign-1440-full.png`). The content is great but the layout is plain lists. Astrostyle opens the sign
  page with a huge editorial serif h1 under a small uppercase period sub-nav (Daily · Weekly · Monthly · Love · Money,
  `astrostyle-sign-1440.png`). That sub-nav works well as a sign "hub".
- **4mytarot:**
  - **Hero:** A large medallion with a slowly rotating line-art ring, then h1, dates, and an element-tinted aurora
    (fire uses ember, earth uses sun, air uses uv-300, water uses uv-600).
  - **Facts:** A bento of facts with 6 small stat tiles (element, modality, planet, symbol, opposite sign, tarot card
    with thumbnail).
  - **Traits:** Strengths and challenges as two columns of chips (a `+` icon on accent-soft, a `−` icon on ember
    tint).
  - **Compatibility:** A row of 12 mini medallions coloured by score (`bg-uv-500/…` opacity scale) that link to the
    compatibility pages.
  - **Tarot card:** A link-card with the card image.
  - **Navigation:** Previous and next signs as a footer bar.

### 3.10 Compatibility tool
- **What the best sites do:** astrology.com shows two circles with a `+` between them ("♈ + ?") on a tinted card
  (`astrologycom-sign-1440-full.png` bottom, `astrologycom-compat-1440.png`).
- **4mytarot:**
  - **Pickers:** Two big medallion pickers, `size-24`, side by side, with a `+` or a heart glyph between them. Tapping
    one opens a 4×3 sign sheet (a popover on desktop, a bottom sheet on mobile). Or use the sentence form (concept 11):
    "Ich bin [Widder] und mein Partner ist [Waage]".
  - **Result:** A large serif percentage inside an SVG ring gauge (stroke-dasharray, `uv-500` → `ember-400`
    gradient). Then 4 meters (Liebe, Kommunikation, Vertrauen, Alltag) and two columns ("Was euch verbindet",
    "Woran ihr arbeitet").
  - **Share:** A share row.

### 3.11 Pricing / premium
- **What the best sites do:** Headspace uses 2 large radio-cards. The selected one is filled with a check and a
  badge flag on its border ("Annual plan: 50% off"). Next come renewal fine print, one CTA, stats cards, quotes, and the
  same plan picker repeated at the bottom (`headspace-pricing-390.png`, `headspace-pricing-1440-full.png`). Notion uses
  a monthly/yearly segmented control with a "Save up to 20%" note, tier columns grouped into two panels, a
  "Recommended" pill and "Everything in Plus, and:" check lists (`notion-pricing-1440.png`).
- **4mytarot:**
  - **Billing toggle:** A segmented control with a `text-sm font-semibold text-accent` savings note.
  - **Plans:** As radio-cards. The selected card is `ring-2 ring-accent bg-accent-soft`, with a
    `-top-3 left-6 rounded-full bg-accent text-accent-ink text-xs px-3 py-1` flag badge. Price is
    `font-serif text-4xl`, period muted, billing line small.
  - **CTA:** One `primary lg` CTA below that follows the selection.
  - **Feature comparison:** "Alles aus Basis, plus:" check lists. A full table (Lumen table recipe) is collapsed
    behind "Alle Funktionen vergleichen".
  - **Trust:** A stat band, then quote cards, then the FAQ. Repeat the plan picker at the end.
  - **Mobile:** Stack the cards and keep a sticky bottom CTA bar showing the selected plan and price.
  - **Honesty:** Show a struck-through price only if it is a real former price (legal in DE: PAngV).

### 3.12 Member dashboard (and its marketing)
- **What the best sites do:** Co–Star's app shows "You" + Big Three chips, Updates/Chart/Saved tabs, a **date strip**
  (MON 10 · TUE 11 · TODAY 12 · THU 13) and "Power in / Pressure in / Trouble with" rows. CHANI's app opens with
  "Hi, Lauren", Today/This week/This year tabs, a 7-day forecast list and weekly tool tiles
  (`costar-home-1440-full.png`, `chani-app-1440-full.png`).
- **4mytarot dashboard:**
  - **Header:** A greeting in serif ("Guten Morgen, Anna"), a Big Three chip row (☉ Sonne · ☽ Mond · ↑ Aszendent) and
    a 7-day date strip. The strip uses `rounded-full size-11` day buttons, with today shown as `bg-ink-950 text-white`.
  - **Bento:**
    - Today's card (tall tile with the card image).
    - Daily horoscope (2-col tile).
    - Energy meters.
    - "Deine letzten Legungen" list.
    - AI reading tile (`bg-ink-950` + aurora: the one hero tile).
    - Astro profile completeness ring.
  - **Do / Lass:** Rows with icons, Co–Star style, under the daily card.
- **Marketing (home, premium):** Build "phone" frames in CSS: `rounded-[2.5rem] ring-8 ring-ink-950 bg-surface-raised`
  containing real component fragments. Two or three notification chips float around the frame. Mobile shows one frame
  and no tilt.

### 3.13 Footer
- **What the best sites do:** Co–Star has an ink footer with a birth-data sentence form, then sparse link columns.
  tarot.com has a huge purple link footer (good for SEO, heavy to look at) (`costar-home-1440-full.png`,
  `tarotcom-home-1440-full.png`).
- **4mytarot:**
  - **Top:** The existing CTA band, with the original logo at `tone="light"`.
  - **Links:** 4 link columns with small uppercase headings and links at `text-sm text-white/70 hover:text-white`.
  - **Bottom row:** A 12-sign medallion row as an SEO-friendly link strip (glyphs at `size-8`), then language,
    theme, legal and copyright.
  - **Mobile:** The columns become `<details>` accordions. The links stay in the server HTML.

---

## 4. Component patterns (Tailwind v4 + Lumen tokens)

**Zodiac medallion** (sign picker chip, large and small)
```tsx
<a className="group grid justify-items-center gap-2 text-center" aria-current={active ? 'page' : undefined}>
  <span className="grid size-16 place-items-center rounded-full bg-[var(--tint)] ring-1 ring-line
                   transition group-hover:-translate-y-0.5 group-aria-[current=page]:ring-2 group-aria-[current=page]:ring-accent">
    <Glyph symbol="♈" className="size-7 text-ink" />   {/* inline SVG, stroke 1.5 */}
  </span>
  <span className="text-sm font-semibold text-ink">Widder</span>
  <span className="text-[11px] text-ink-muted">21.3.–19.4.</span>
</a>
```
Grid: `grid grid-cols-4 gap-x-2 gap-y-5 sm:grid-cols-6 lg:grid-cols-12`. Strip: `flex snap-x overflow-x-auto gap-3
[scrollbar-width:none]` with `snap-start` items and a fade mask (`[mask-image:linear-gradient(90deg,#000_85%,transparent)]`).
Use the element tints from `features/astro/zodiac/tints.ts`.

**Intent tile**: `flex h-16 items-center gap-3 rounded-2xl bg-surface-raised px-4 ring-1 ring-line hover:ring-accent/40
hover:shadow-[var(--shadow-card)]`, then an icon tile at `size-10`, a label `font-semibold`, and `ChevronRight`
`ms-auto text-ink-muted`.

**Card tile (tarot)**: an `aspect-[7/12]` image box at `rounded-xl` with the Lumen card-art frame, then the title in
`font-serif text-lg`, then keywords at `text-xs text-ink-muted line-clamp-1`. The selected or drawn state adds
`ring-2 ring-accent ring-offset-2 ring-offset-surface`.

**Spread slot**: an empty slot is `aspect-[7/12] rounded-xl border-2 border-dashed border-line grid place-items-center`
with the position number in serif. A filled slot holds the card. The caption below is the museum-plate label.

**Energy meter**: `<meter>`, or a `div role="img" aria-label="Liebe: 4 von 5"`. 5 dots at `size-2.5 rounded-full`, filled
`bg-accent`, empty `bg-ink/10 dark:bg-white/15`. A bar variant is `h-1.5 rounded-full bg-surface-sunken` with a
`bg-gradient-to-r from-uv-500 to-ember-400` fill. Always show the label and value as text.

**Ring gauge (compatibility, profile completeness)**: an SVG circle with `stroke-dasharray` and `stroke-linecap="round"`,
track `stroke-[var(--line)]`, value as a gradient. The number in the centre is `font-serif text-5xl`. Animate
`stroke-dashoffset` over 800 ms, and skip the animation under reduced motion.

**Tabs / period switch**: the Lumen segmented control. When each tab is its own URL (horoscope periods), render `<a>`
links with `aria-current` rather than `role=tab`.

**Date strip**: `flex gap-1.5` of `size-11 rounded-full grid place-items-center text-sm font-semibold`. Weekday is
`text-[10px] uppercase` above the number. Today is `bg-ink-950 text-white dark:bg-white dark:text-ink-950`, others are
`hover:bg-surface-sunken`.

**Sentence form**: `font-serif text-2xl sm:text-3xl leading-relaxed text-ink`. Inline inputs are
`inline-block w-[9ch] border-0 border-b-2 border-dotted border-ink/30 bg-transparent px-1 text-accent
focus:border-accent focus:outline-none`. Each input keeps a visible `<label>` (`sr-only` is not enough if the sentence
doesn't read as a label, so wrap the sentence in `<label>` segments). Fall back to stacked fields below `sm`.

**Radio-card (plans, spreads)**: `<label class="relative block rounded-3xl p-5 ring-1 ring-line bg-surface-raised
has-[:checked]:ring-2 has-[:checked]:ring-accent has-[:checked]:bg-accent-soft">`, with
`<input type=radio class="sr-only peer">` and a check circle on the right that fills when checked. The flag badge is
absolutely positioned at `-top-3`.

**CTA hierarchy**: one `primary` per view. Pair it with `secondary` (light) or `ink` (dark band). Text links get an arrow
(`→`) and a `group-hover:translate-x-0.5` nudge, the Co–Star/Pattern style "Get your free natal chart →". Sticky mobile
CTA bar: `fixed inset-x-3 bottom-3 rounded-full bg-ink-950/95 backdrop-blur shadow-float p-1.5`, shown after the hero
leaves the viewport (IntersectionObserver, transform only).

**Testimonials / trust**:
- Quote card: `rounded-3xl bg-surface-raised ring-1 ring-line p-6`, with a big `“` in `font-serif text-6xl
  leading-none text-accent/30`, the quote in `font-serif text-xl`, then the name and source in small caps.
- Stat band: 3–4 `Stat` tiles.
- Laurel badge: an inline SVG of two branches around a serif number.
- Show no fake logos ("As seen in") unless they are true.

**FAQ**: Keep the native `<details>` from the `Faq` primitive. Restyle it to rows separated by `border-b border-line`,
with the question in `font-serif text-xl`, a `+` icon that rotates 45° when open, and the answer at `max-w-[68ch]`.

**Notification chip (marketing vignette)**: `inline-flex items-start gap-2.5 rounded-2xl bg-surface-raised/90
backdrop-blur px-3.5 py-2.5 shadow-[var(--shadow-float)] ring-1 ring-line text-sm`. It holds a logo mark `size-5`, a
bold title and a muted line. Float it with `animate-float` and a different `animation-delay` per chip, and use only
`aria-hidden` copies of real text.

**Divider**: three dots `size-1 rounded-full bg-highlight` with `gap-2`, centred. It replaces the "✦ ✦ ✦" and gold
ornaments.

**Section rhythm per page**: surface (hero) → `surface-sunken` band (tools or facts) → surface (content) → ink band
(one CTA or explainer) → surface (FAQ) → footer. Section padding is `py-16 sm:py-24`. The container stays as it is.

---

## 5. Avoid list

1. **Star-field and nebula photos, purple-black gradients and glowing moons**: the look of horoscope.com, The Tarot
   Guide and Nebula (`tarotguide-card-1440-full.png`, `horoscopecom-horoscope-1440-full.png`). The owner dislikes it and
   it breaks Lumen.
2. **Gold ornaments and gold-on-dark text** (Labyrinthos, The Tarot Guide). Gold is reserved for the logo artwork.
3. **Interstitials that gate content**: newsletter or "first reading free" modals over the content
   (`horoscopecom-horoscope-390.png`, `nebula-home-1440-full.png`). They hurt trust, CLS and INP, and Google penalises
   intrusive interstitials on mobile.
4. **Ad-sidebar layouts with 3 competing CTAs per screen** (astrology.com, tarot.com). One primary action per view.
5. **Dense link walls inside content** (tarot.com guide grids). Group the links, use medallions and pills, and push the
   long lists to the footer.
6. **Auto-rotating hero carousels** (CHANI). Use a static hero. Carousels are only for optional extras, they always need
   manual controls, and they never auto-play.
7. **Collage, torn paper and cut-out photography** (CHANI). It needs bespoke images and does not fit Lumen's clean
   system.
8. **Stock photos of people and psychics** (Sanctuary, Nebula, Astrostyle). Use cards, glyphs and UI fragments instead.
9. **All-caps or monospace body copy and tiny 12 px text** (Co–Star, CHANI). It is unreadable with German compounds and
   fails accessibility.
10. **Letter-spaced uppercase display headings** ("T H E  P A T T E R N"). They break on long German words.
11. **Fake urgency and price anchors** ("80 % OFF", invented strike-through prices, countdowns). This is a legal risk in
    the EU and erodes trust.
12. **Dark-mode-only design.** Lumen is light-first. Every pattern above must pass AA in both themes, with the ink
    band identical in both.
13. **Layout-shifting extras**: top promo bars injected after load, consent banners that push content, and lazy hero
    images without dimensions.

---

## 6. Implementation order (suggested)

1. Tokens and type: the display scale, `hyphens-auto`, the meta-label style, the 3-dot divider and the section-rhythm
   helpers (globals.css and primitives).
2. New primitives: `ZodiacMedallion`/`SignStrip`, `IntentTile`, `EnergyMeter`, `RingGauge`, `DateStrip`, `RadioCard`,
   `QuoteCard`, `NotificationChip`, `CardFan`. Each needs a Storybook-like demo on an admin page, with light and dark
   variants.
3. Pages in order of traffic: home → card meaning → daily horoscope → reading flow → lexicon → zodiac sign → compatibility
   → pricing → dashboard → guides → footer and nav.
4. For each page, check: one h1, the same text and links, Lighthouse CLS 0, axe clean in both themes, and no horizontal
   scroll at 360 px.
