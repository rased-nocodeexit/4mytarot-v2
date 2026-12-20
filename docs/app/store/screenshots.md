# Screenshots, feature graphic and store artwork

## Required sizes (checked December 2026)

### App Store (iPhone and iPad: `supportsTablet: true` since milestone 3, so an iPad set is required)

| Display group | Portrait sizes (px) | Needed? |
|---|---|---|
| **iPhone 6.9"** (Dynamic Island, large: iPhone 14 Pro Max … 18 Pro Max, Air) | **1320 × 2868** (recommended), 1290 × 2796, 1260 × 2736 | Recommended: upload this set. |
| iPhone 6.5" (Face ID, large: iPhone 11 Pro Max, XS Max, 14 Plus …) | 1284 × 2778, 1242 × 2688 | "Required if app runs on iPhone and screenshots for iPhone with Dynamic Island (large display) aren't provided." Not needed if you upload 6.9". |
| 6.3", 6.1", 5.5" and smaller | — | Scaled automatically from the larger sets. |

- **iPad 13"** (iPad Pro M4/M5, iPad Air 13"): **2064 × 2752** portrait (or 2048 × 2732). Required for an app that runs on iPad; the smaller iPad sizes are scaled from it.
- 1 to 10 screenshots per size and language; `.png` / `.jpg`; **no alpha channel or transparency**.
- Up to 3 optional app previews (video) per language; not planned.
- Apple notes **iPhone Duo** screenshots (1398 × 2034 outer / 2007 × 2853 inner) become required in April 2027 for apps built with the iOS 27.1 SDK or later; not needed now.
- Source: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications

### Google Play

| Asset | Spec |
|---|---|
| **Phone screenshots** | 2 to 8; PNG or JPEG up to 8 MB; each side 320–3840 px; longest side at most 2.3× the shortest. For promotion in recommendations: **at least 4 screenshots, at least 1080 px**, portrait **1080 × 1920** (9:16) or larger. Recommended: **1080 × 1920** (or 1440 × 2560). |
| **Feature graphic** | **1024 × 500**, JPEG or 24-bit PNG, **no alpha**. Required. |
| **App icon** | 512 × 512, 32-bit PNG with alpha, max 1024 KB; no badges or text such as "#1", "free", "new". |
| Tablet screenshots | Optional (min. 4, 1080–7680 px, 16:9 / 9:16). Not made yet: the iPad set (3:4) does not fit Play's 16:9 / 9:16 rule. |

- The iPhone 6.9" images (ratio 2.17) are within Play's 2.3 limit, but a 9:16 set looks better in Play's layout: render a separate **1080 × 1920** set (same screens, a bit more crop / padding).
- Source: https://support.google.com/googleplay/android-developer/answer/9866151

## Ready-made sets

All three sets exist in all six languages, 8 images each, in the shot order below:

| Set | Size (px) | Folder |
|---|---|---|
| iPhone 6.9" | 1320 × 2868 | `mobile/store/screenshots/iphone/<lang>/` |
| iPad 13" | 2064 × 2752 | `mobile/store/screenshots/ipad/<lang>/` |
| Android phone | 1080 × 2400 (ratio 2.22, within Play's 2.3) | `mobile/store/screenshots/android/<lang>/` |

Files: `01-today.jpg` … `08-reminder.jpg`, sRGB JPEG (quality 90, 4:4:4, sRGB profile embedded, no
alpha channel; both stores accept JPEG). `mobile/` is not part of the website's deploy archive. Each
image is the caption (Instrument Serif, gold, from the table below, at most two balanced lines;
item 7 with its Premium line) above a plain device frame on the night background with the gold aura.

| # | File | What the image shows |
|---|---|---|
| 1 | `01-today.jpg` | Today tab: the day's card already turned over (The Empress, large), "same card as on 4mytarot.com", keywords, the start of its meaning, a 12-day streak |
| 2 | `02-shuffle.jpg` | Love Cross ritual: the deck after four shuffles ("Shuffled 4×") |
| 3 | `03-fan.jpg` | The fanned deck, "2 of 5 chosen", two cards in the tray |
| 4 | `04-board.jpg` | The Love Cross board with three cards turned over (Queen of Cups, King of Cups, Two of Cups) and two still face down |
| 5 | `05-cards.jpg` | The result, card by card: position, card image, suit and element, keywords, meaning, "for your topic" and the advice (written texts, no AI) |
| 6 | `06-journal.jpg` | Journal: recurring cards (The Empress and Queen of Cups 3×, …), filters and the newest readings with their question, mood and note mark, in the image's language |
| 7 | `07-spreads.jpg` | Draw tab, spread list: free spreads and the Love Cross / Celtic Cross with their **Premium** badge (iPad: all spreads) |
| 8 | `08-reminder.jpg` | Settings: language choice, birth data, the daily reminder switched on at 08:00 |

### How they are made (`mobile/scripts/store-shots/`)

The real app screens from the web preview (same code as the store build) against a **local**
server, captured at each device's CSS size and pixel density (less the status bar, which the
frame draws: 9:41, full battery and signal), then composed at the exact store size:

1. Local stack, never the production API or database: a local MongoDB (e.g. the git-ignored
   `.data/db` on its own port), `next dev` with `MONGODB_URI`/`MONGODB_DB` pointing at it, a CORS
   proxy in front of it, and the web preview: `EXPO_PUBLIC_API_BASE=<proxy> npx expo start --web --port 8082`
   (`mobile/`). No AI service is needed: nothing in the eight screens is generated text.
2. `npm run seed:store` (repository root, same `MONGODB_URI`/`MONGODB_DB`): one premium demo account
   per language, `store.<lang>@4mytarot.test` (password of the demo seed), with eight saved readings
   whose questions, topic labels and notes are in that language, moods, a daily-card streak and
   today's card. It removes and recreates only these six accounts; the QA accounts of `npm run seed`
   stay as they are (and a later `npm run seed` removes the store accounts: run `seed:store` again).
   Today's card and the streak are relative to the day of the run, so seed and capture on the same day.
3. `sh scripts/store-shots/run.sh` (from `mobile/`; `PLATFORMS=` / `LANGS=` narrow it; flags
   `--app` / `--api` of `capture.cjs` for other ports). `capture.cjs` signs in as the language's
   store account, sets the app language, draws a Love Cross through the whole flow and screenshots
   the eight screens; `compose.cjs` adds caption and frame, fails if a caption does not fit in two
   lines, and writes the JPEGs into `mobile/store/screenshots/`. Raw captures go to `.data/store-raw/`.

**Card choice.** The deck is shuffled by the app as usual (a fixed random seed makes runs repeatable);
the capture script then reads the shuffled fan and taps the cards of a chosen set, first upright
option per position: Queen of Cups, Knight / King of Cups, Two of Cups, Strength, Ten of Cups (the
current runs: King of Cups, the Knight came up reversed). The store accounts' readings and daily
cards use the same kind of hand-picked, upright, recognisable Rider-Waite-Smith cards. None of the
cards the content rules below keep out of the store pictures appears in any shot.

**Shot 5 and AI (decided December 2026).** The earlier shot 5 showed the personal AI interpretation,
filled by the local AI stand-in of `scripts/e2e`: right shape, but not real Gemini output, so
the store page would have shown made-up "AI" text. It is replaced by the reading result card by
card, whose texts are the written card meanings of the reading tool (no AI involved), with the
caption "What each card tells you" (all languages below). This keeps the store page honest (every
word in the eight images is what a user gets) and shows the Rider-Waite-Smith artwork large.
The personal interpretation stays a feature of the app and is described in the store text, not
pictured. **TODO(client), optional:** once the production AI and real accounts exist, a screenshot
of a real personal interpretation (a development build on a device or the production web preview
with a test account) could be added as a 9th image (App Store allows 10, Play 8: replace one there).

Other notes:

- Only things the web preview cannot show (haptics, the system share sheet, a notification banner)
  are absent; shot 8 shows the reminder setting, no banner is composited.
- The account e-mail (`store.<lang>@4mytarot.test`) is scrolled out of view on the phones; on the
  iPad shot 8 the top of the account panel is cut off above the badges.

## Shot list and order (8 screenshots, same order in both stores and all languages)

Device frames are optional. Recommended layout: dark "Noir & Or" background from the app theme, caption at the top in Instrument Serif (gold), the screen below, optionally inside a plain device frame. Keep captions inside the safe top 20 %.

| # | Screen | How to capture | What must be visible |
|---|---|---|---|
| 1 | **Today**: daily card turned over | Today tab, card of the day already drawn | The card large, its name, keywords, "same card as on 4mytarot.com", the streak |
| 2 | **Shuffle** | Reading flow (love → current relationship → question) → Love Cross → "Shuffle the cards", four taps on the deck | The deck, "Shuffled 4×" counter, the hint text |
| 3 | **Fan pick** | After "Spread the cards", two cards picked | The fanned deck, "2 of 5 chosen", the tray |
| 4 | **Reveal** | "Turn the cards over", then "Turn over the next card" three times | Numbered positions, three faces and two card backs |
| 5 | **Card by card** | The result after "Show interpretation", scrolled to the first card | Position, card image, name, keywords, meaning, advice; written texts only (see "Shot 5 and AI") |
| 6 | **Journal** | Journal tab of the language's store account (8 saved readings), scrolled to "Recurring cards" (iPad: whole tab) | Mood chips (calm, hopeful …), a note, the "Recurring cards" row |
| 7 | **Spreads list** | Draw tab, spread list from the "All" chip (iPad: from its heading) | Free spreads and spreads with the **Premium** badge (Celtic Cross, Horseshoe, Decision Mirror). Apple 2.3.2: screenshots must show clearly which items need a purchase, so the badge must stay readable. |
| 8 | **Settings → Daily reminder** | Settings (account button at the top right), reminder on at 08:00, scrolled to "Language" | The reminder switch and time (no notification banner composited) |

The paywall itself is not shown; showing a price would date the screenshots and differ per country.

### Content rules for the screenshots

- **Card artwork:** since milestone 5 the app uses the 1909 Rider-Waite-Smith scans (public domain), so the garbled titles of the earlier AI-drawn images are gone; every card shows cleanly, but not every card suits a store page (next point).
- Avoid **The Star** (nudity), **Death**, **The Devil**, **The Tower**, **Ten of Swords** and **Three of Swords** in screenshots: they work in the app, but they make a poor first impression and put the age-rating factors (`age-rating.md`) up front. The store run also leaves out the other cards with nude figures (The Lovers, The Sun, The World, Judgement) and the bleak ones (Five of Pentacles, Eight and Nine of Swords …), and shows cards upright.
- The daily card of shot 1 is the store account's card of the day, seeded by `npm run seed:store` (The Empress); the drawn cards are picked by the capture script (see "Card choice" above).
- Demo data only (the demo account's readings, notes and moods). No real user content, no real email addresses: the account screen shows "Signed in as …", so keep it out of shots or use the demo address.
- Status bar: 9:41, full battery and signal (Xcode simulator `xcrun simctl status_bar … override`, Android demo mode).
- Capture each language with the app set to that language (Settings → Language), so the UI matches the caption.

## Captions (≤ 30 characters each; counted with `[...text].length`)

| # | en | de | es | fr | it | tr |
|---|---|---|---|---|---|---|
| 1 | Your card for today (19) | Deine Karte für heute (21) | Tu carta de hoy (15) | Ta carte d’aujourd’hui (22) | La tua carta di oggi (20) | Bugünün kartı (13) |
| 2 | Shuffle the deck by touch (25) | Misch mit eigener Hand (22) | Baraja con tus manos (20) | Mélange du bout des doigts (26) | Mescola con le tue mani (23) | Desteyi kendi elinle karıştır (29) |
| 3 | Pick the cards that call you (28) | Wähl, welche Karte dich ruft (28) | Elige las cartas que te llaman (30) | Choisis celles qui t’attirent (29) | Scegli le carte che senti (25) | Seni çeken kartları seç (23) |
| 4 | Turn them over, one by one (26) | Deck sie nacheinander auf (25) | Descúbrelas una a una (21) | Retourne-les une à une (22) | Scoprile una alla volta (23) | Kartları tek tek çevir (22) |
| 5 | What each card tells you (24) | Was dir jede Karte sagt (23) | Lo que te dice cada carta (25) | Ce que chaque carte te dit (26) | Cosa ti dice ogni carta (23) | Her kartın sana söyledikleri (28) |
| 6 | Your journal, notes and moods (29) | Tagebuch, Notizen, Stimmungen (29) | Tu diario, notas y ánimo (24) | Ton journal, notes et humeurs (29) | Diario, note e stati d’animo (28) | Günlüğün, notların, ruh hâlin (29) |
| 7 | From 3 cards to Celtic Cross (28) | 3 Karten bis Keltisches Kreuz (29) | De 3 cartas a la Cruz Celta (27) | Jusqu’à la Croix Celtique (25) | Da 3 carte alla Croce Celtica (29) | 3 karttan Kelt Haçı’na (22) |
| 8 | A gentle daily reminder (23) | Sanfte tägliche Erinnerung (26) | Un recordatorio suave cada día (30) | Un doux rappel chaque jour (26) | Un promemoria gentile (21) | Nazik bir günlük hatırlatma (27) |

Optional small second line under caption 7 (purchase transparency, Apple 2.3.2):

| en | de | es | fr | it | tr |
|---|---|---|---|---|---|
| Some spreads need Premium | Einige Legesysteme mit Premium | Algunas tiradas con Premium | Certains tirages avec Premium | Alcune stese con Premium | Bazı açılımlar Premium ile |

## Google Play feature graphic (1024 × 500)

- Dark background, a fan of 3–5 face-down cards (the card back `mobile/assets/cards/back.jpg`) with one card turned over (a card with a clean title band), the app icon, the name "4mytarot" and one line of tagline.
- Keep text and key elements away from the outer ~15 % (Play crops and overlays the graphic in some layouts).
- Tagline per language:

| Lang | Tagline | Characters |
|---|---|---|
| en | Tarot as a mirror, not a prediction | 35 |
| de | Tarot als Spiegel, nicht als Vorhersage | 39 |
| es | El tarot como espejo, no como predicción | 40 |
| fr | Le tarot comme miroir, pas comme prédiction | 43 |
| it | I tarocchi come specchio, non come previsione | 45 |
| tr | Tarot bir ayna, kehanet değil | 29 |

## Icon

Milestone 5 reworked the icon from the brand motif (larger motif, gold aura, line-art monochrome layer; `mobile/scripts/make-icons.mjs`). **TODO(client):** confirm or provide a final icon; before that the icon and splash were generated from the website favicon (`mobile/README.md`). Provide the final icon: 1024 × 1024 for the App Store (no transparency, no rounded corners: iOS masks it), 512 × 512 for Play, and the Android adaptive icon (foreground + background layers, 108 dp with a 66 dp safe zone).
