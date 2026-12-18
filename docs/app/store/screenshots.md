# Screenshots, feature graphic and store artwork

## Required sizes (checked December 2026)

### App Store (iPhone only: `supportsTablet: false`, so no iPad screenshots)

| Display group | Portrait sizes (px) | Needed? |
|---|---|---|
| **iPhone 6.9"** (Dynamic Island, large: iPhone 14 Pro Max … 18 Pro Max, Air) | **1320 × 2868** (recommended), 1290 × 2796, 1260 × 2736 | Recommended: upload this set. |
| iPhone 6.5" (Face ID, large: iPhone 11 Pro Max, XS Max, 14 Plus …) | 1284 × 2778, 1242 × 2688 | "Required if app runs on iPhone and screenshots for iPhone with Dynamic Island (large display) aren't provided." Not needed if you upload 6.9". |
| 6.3", 6.1", 5.5" and smaller | — | Scaled automatically from the larger sets. |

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
| Tablet screenshots | Optional (min. 4, 1080–7680 px, 16:9 / 9:16). Skip for now; the app is designed for phones. |

- The iPhone 6.9" images (ratio 2.17) are within Play's 2.3 limit, but a 9:16 set looks better in Play's layout: render a separate **1080 × 1920** set (same screens, a bit more crop / padding).
- Source: https://support.google.com/googleplay/android-developer/answer/9866151

## Shot list and order (8 screenshots, same order in both stores and all languages)

Device frames are optional. Recommended layout: dark "Noir & Or" background from the app theme, caption at the top in Instrument Serif (gold), the screen below, optionally inside a plain device frame. Keep captions inside the safe top 20 %.

| # | Screen | How to capture | What must be visible |
|---|---|---|---|
| 1 | **Today**: daily card turned over | Today tab, tap the card | The card large, its name, keywords, "Works offline" badge |
| 2 | **Shuffle** | Draw tab → 3-card spread → "Shuffle the cards", mid-swipe | The deck, "Shuffled 5×" counter, the hint text |
| 3 | **Fan pick** | After "Spread the cards" | The fanned deck with 1–2 cards lifted, "1 of 3 chosen" |
| 4 | **Reveal / result** | Turn the cards one by one; capture with 2 revealed, 1 face down, or the full result | Positions labels, upright/reversed |
| 5 | **Personal interpretation** | Signed in with the demo account, after "Get personal interpretation" | Interpretation text, the reflection question, the disclaimer line under the reading |
| 6 | **Journal** | Journal tab with 6–10 saved readings (demo account) | Mood chips (calm, hopeful …), a note, the "Recurring cards" row |
| 7 | **Spreads list** | Spreads tab, "All" | Free spreads and spreads with the **Premium** badge (Celtic Cross, Horseshoe, Decision Mirror). Apple 2.3.2: screenshots must show clearly which items need a purchase, so the badge must stay readable. |
| 8 | **Settings → Daily reminder** | Settings (account button at the top right), reminder on, time set | The reminder switch and time, ideally with the notification banner composited on top |

The paywall itself is not shown; showing a price would date the screenshots and differ per country.

### Content rules for the screenshots

- **Card artwork, important.** Several bundled card images carry **garbled AI-generated titles or numbers**: for example The Magician reads "THE LAGIIAR" with the number 17, The High Priestess "HIGHPRIESTSS", The Lovers "WYTE OF COMOS", Judgement "GUIGEMENT", The Sun has unreadable corner text, Ten of Swords is numbered "015". Do not use these cards in screenshots. **TODO(client):** have all 78 images checked and fixed (or the title bands cropped or masked) before release: App Review judges the "meaningfully different or improved experience" of a fortune-telling app (guideline 4.3(b)) partly on visual quality, and users will notice misspelled card names.
- Avoid **The Star** (nudity), **Death**, **The Devil**, **Ten of Swords** and **Three of Swords** in screenshots: they work in the app, but they make a poor first impression and put the age-rating factors (`age-rating.md`) up front.
- Use cards with a clean title band once checked; the daily card shown in shot 1 is set by the date and the account/install, so capture on a day that gives a suitable card or use a test build that fixes the card. **TODO(dev)**: a debug-only switch for the daily card would make reproducible screenshots easier.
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
| 5 | A personal interpretation (25) | Deine persönliche Deutung (25) | Una interpretación personal (27) | Une interprétation personnelle (30) | Un’interpretazione personale (28) | Kişisel yorumun (15) |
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

**TODO(client):** the current icon and splash are generated from the website favicon (`mobile/README.md`). Provide the final icon: 1024 × 1024 for the App Store (no transparency, no rounded corners: iOS masks it), 512 × 512 for Play, and the Android adaptive icon (foreground + background layers, 108 dp with a 66 dp safe zone).
