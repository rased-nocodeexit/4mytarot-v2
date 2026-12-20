# 4mytarot app (iOS / Android)

The native app of 4mytarot.com: daily card (offline), interactive spreads (shuffle by touch,
pick from a fanned deck, turn the cards over one by one with haptics), a personal tarot journal
(notes, moods, recurring cards), the personal AI interpretation, daily reminder, account with
sign-in, registration, password reset and in-app account deletion. Six languages (de, en, es,
fr, it, tr), device language by default.

Expo SDK 58, React Native 0.88, TypeScript, expo-router. It lives in `mobile/` of the website
repository but is a separate package: own `package.json`, `node_modules`, TypeScript, lint and
tests. The website ignores this folder (root `tsconfig.json` exclude, root eslint ignore).

## Run

```bash
cd mobile
npm install
npx expo start            # Expo Go / dev build; press a / i / w
npx expo start --web      # quick browser preview (no notifications, haptics, Apple sign-in)
```

Expo Go is enough for most screens. Apple / Google sign-in and push need a development build:
`npx expo run:ios` / `npx expo run:android` or `npx eas-cli build --profile development`.

## Checks

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm test            # jest-expo: daily card, draw, content, API client, i18n, journal sync, premium rules, paywall,
                    # reading flow + result gating, For you gating, compatibility, Rauhnaechte, life path, share payloads, library
npx expo-doctor
npx expo export --platform android   # / ios / web: bundles without a device
```

## Build and release (EAS)

`eas.json` has three build profiles:

| Profile | What it is | Distribution | EAS environment / update channel |
|---|---|---|---|
| `development` | dev client (`expo-dev-client`) for a real device: Apple / Google sign-in, purchases, push | internal (ad hoc / APK) | `development` |
| `development-simulator` | the same for the iOS simulator | internal | `development` |
| `preview` | release build for testers (TestFlight-free ad hoc on iOS, APK on Android) | internal | `preview` |
| `production` | store build (AAB / IPA); build numbers are kept by EAS (`appVersionSource: remote`, `autoIncrement`) | store | `production` |

Values come from **EAS environment variables** (each profile names its `environment`), never
from files in the repository. Everything prefixed `EXPO_PUBLIC_` ends up in the app bundle;
only public identifiers belong there (RevenueCat public SDK keys and OAuth client ids are public).

**Over-the-air updates.** `expo-updates` is included with `runtimeVersion: { policy: 'appVersion' }`:
an update published with `eas update` reaches only builds of the same `version` (1.0.0), so a JS
or text fix ships in minutes, while anything native (new library, permission, SDK upgrade) needs
a new store build with a new `version` in `app.config.ts`. Updates are switched on only when
`EAS_PROJECT_ID` is set (until then the app runs the bundle it was built with). We chose
`appVersion` over `fingerprint` because it is predictable for a small team and works the same
on Windows; remember to bump `version` with every native change.

### First iOS and Android build and submission (exact sequence)

Needs: the client's Apple Developer account (App Store Connect app record) and Google Play
Console account, and access to the Expo account that will own the project. Run everything in
`mobile/`.

```bash
# 0. once: tools and login (Expo account of the client or the agency)
npx eas-cli@latest login

# 1. create the EAS project and note its id (it is printed and stored on expo.dev)
npx eas-cli@latest init --non-interactive --force   # or interactively: npx eas-cli@latest init
#    → add it as EAS_PROJECT_ID to all three environments (step 2)

# 2. environment variables (repeat per environment: development, preview, production)
npx eas-cli@latest env:create --environment production --name EAS_PROJECT_ID --value <project-id> --visibility plaintext
npx eas-cli@latest env:create --environment production --name APP_BUNDLE_ID --value com.fourmytarot.app --visibility plaintext   # TODO(client): final id
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_REVENUECAT_IOS_KEY --value appl_xxx --visibility plaintext
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_REVENUECAT_ANDROID_KEY --value goog_xxx --visibility plaintext
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value <web>.apps.googleusercontent.com --visibility plaintext
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID --value <ios>.apps.googleusercontent.com --visibility plaintext
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID --value <android>.apps.googleusercontent.com --visibility plaintext
npx eas-cli@latest env:list --environment production   # check

# 3. credentials: let EAS create and keep them (distribution certificate, provisioning
#    profile, push key on iOS; upload keystore on Android). Sign in with the client's Apple ID
#    when asked. Then copy the Android SHA-1 (eas credentials → Android → Keystore) into the
#    Google Cloud Android OAuth client, and the Play App Signing SHA-1 after the first upload.
npx eas-cli@latest credentials --platform ios
npx eas-cli@latest credentials --platform android

# 4. a development build on a phone first (sign-in, purchases with sandbox testers, push)
npx eas-cli@latest build --profile development --platform all
npx expo start --dev-client

# 5. store builds
npx eas-cli@latest build --profile production --platform ios
npx eas-cli@latest build --profile production --platform android

# 6. submission
npx eas-cli@latest submit --profile production --platform ios --latest       # asks for the App Store Connect app (ascAppId) the first time → TestFlight
npx eas-cli@latest submit --profile production --platform android --latest   # Play "internal" track as a draft (eas.json); the very first
#    Android upload must be done once by hand in the Play Console (create the app, upload the AAB from step 5),
#    and EAS needs a Google service account key: eas credentials → Android → Google Service Account
```

Then in the stores (texts, privacy answers, review notes: `docs/app/store/`):

- **App Store Connect:** in-app purchase subscriptions `premium_monthly`, `premium_yearly` in one
  subscription group; listing, screenshots, App Privacy, age rating, review notes with the demo
  account; submit the TestFlight build for review.
- **Play Console:** subscriptions with the same ids, store listing, Data safety, content rating
  (IARC), target audience 18+, the account deletion URL, app access (demo account); promote
  internal → closed testing (new personal developer accounts need 12 testers for 14 days) → production.
- **RevenueCat:** project with both apps (App Store Connect shared secret / in-app purchase key,
  Play service account), entitlement `premium` with both products, an offering marked current
  with monthly and annual packages; webhook to `https://4mytarot.com/api/app/v1/billing/revenuecat`
  with `REVENUECAT_WEBHOOK_SECRET` (server env, docs/app/API.md).
- **Server env:** `GOOGLE_IOS_CLIENT_ID`, `GOOGLE_ANDROID_CLIENT_ID`, `APPLE_BUNDLE_ID` (= the
  bundle id), `REVENUECAT_WEBHOOK_SECRET`; `npm run db:indexes` after deploying.

Later releases: bump `version` for native changes and run steps 5–6; for JS/text fixes on the
same version: `npx eas-cli@latest update --channel production --message "…"`.

## Environment

Read by `app.config.ts` at build time (EAS environment variables, or a local `.env` for
`npx expo start`). Nothing secret: the file ships with the repository.

| Variable | Purpose | Default |
|---|---|---|
| `EXPO_PUBLIC_API_BASE` | Website / API origin | `https://4mytarot.com` |
| `APP_BUNDLE_ID` | iOS bundle id (and Android package unless `APP_ANDROID_PACKAGE`) | `com.fourmytarot.app` (placeholder) |
| `APP_ANDROID_PACKAGE` | Android package name | = `APP_BUNDLE_ID` |
| `EAS_PROJECT_ID` | EAS project: push tokens, builds, OTA updates | unset: server push and updates off, local reminder only |
| `EXPO_OWNER` | Expo account that owns the project | unset |
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | RevenueCat public SDK key per platform: turns in-app purchases on (paywall, "Discover Premium") | unset: purchases off, locked spreads show "coming soon" |
| `EXPO_PUBLIC_PARTNER_AREA` | `1` shows the partner programme (area, signup, affiliate terms) in the app. Off by default: commissions on website subscriptions could count as promoting purchases outside the app (App Store 3.1.1/3.1.3, Google Play payments). The client decides | unset: partner pages open on 4mytarot.com |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google sign-in: server audience (`GOOGLE_CLIENT_ID` of the website) | unset: Google hidden |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Google sign-in on iOS (also gives the config plugin's URL scheme) | unset: hidden on iOS |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Google sign-in on Android (the OAuth client registered with package + SHA-1; only checked for presence) | unset: hidden on Android |
| `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` | explicit `com.googleusercontent.apps.…` scheme (normally derived) | derived |
| `APP_LINK_DOMAINS` | Universal links / Android App Links: website pages open the app (`4mytarot.com`, comma separated). Turn it on once the website serves its association files (server: `APPLE_TEAM_ID` + `APPLE_BUNDLE_ID`, `ANDROID_PACKAGE` + `ANDROID_CERT_SHA256`) | unset: off |
| `EXPO_PUBLIC_PAYWALL_PREVIEW` | `1`: web preview only, paywall with a made-up offering (screenshots); ignored on iOS / Android | unset |

Google sign-in is shown on a platform only when the web client id **and** that platform's
client id are set. Apple sign-in is always offered on iOS (rule 4.8).

## How it is put together

- `src/app/` routes (expo-router): onboarding, tabs (today, draw, foryou, explore, journal),
  `reading/new` (the reading wizard), `draw/[spread]` (the ritual and result), `reading/[id]`,
  `settings/*`, `account/*` and the screens listed under milestone 4 below.
- `src/content/` the card and spread texts. `assets/content/<lang>.json` is the offline
  snapshot written by `npm run app:content` in the repository root (same shape as
  `GET /api/app/v1/content/[lang]`); the app shows it at once and swaps in a newer server copy
  in the background (stored per language with its version, `store.ts`).
  `cardImages.ts` is the one place that maps cards to image files (`assets/cards`, copied
  from `public/cards` by `npm run copy-cards`): to switch decks (e.g. 1909 Rider-Waite scans)
  replace those files or that module.
- `src/api/` typed client (bearer token in expo-secure-store, timeouts, offline detection,
  error codes → `errors.*` texts). Contract: `docs/app/API.md` (server branch).
- `src/i18n/strings/<lang>.ts` the core UI texts, `src/i18n/strings/features/<feature>.ts` the
  texts of each feature in all six languages (merged as namespaces: `t('forYou.title')`);
  English defines the shape, TypeScript and `i18n.test.ts` enforce completeness and placeholders.
- `src/lib/` pure logic: daily card (deterministic per account or install and day), draw
  (Fisher–Yates, 30 % reversed, no duplicates), journal (recurring cards).
- `src/notifications/` daily reminder: registered with the server when signed in (the server
  pushes at the chosen time), otherwise a local daily notification. Both open the daily card.
- Design: the website's "Noir & Or" tokens (`src/ui/theme.ts`), Instrument Serif + Geist, in
  both of the website's themes: night (default, like the website) and ivory, or "system"
  (Settings → Appearance). Components read the palette through `useTheme()` / `makeStyles()`
  (`src/ui/ThemeProvider.tsx`). Shared kit in `src/ui`: Screen (safe areas, pull to refresh,
  centred column / two columns on tablets), Panel, NavRow/RowGroup, Button/IconButton, Chip,
  Segmented, Badge, Notice, skeletons, empty and error states with retry, RemoteView, offline
  banner, score ring/bars, staggered entrances (`Appear`). Reduced motion turns movement off;
  every control has a screen-reader label; text scales with the system font size (up to 2.2×).
- `metro.config.js` keeps Metro inside `mobile/` (the website's `node_modules` one level up is
  blocked), so React / React Native always come from `mobile/node_modules`.

## Premium, purchases and the journal (milestone 2)

- **Who opens what** (`src/lib/access.ts`, the website's rules): free spreads for everyone;
  premium spreads with a subscription (website / Stripe, App Store, Google Play, admin grant) or
  an unused single-reading credit from the website; subscription-only spreads (Decision Mirror)
  only with a subscription. A credit is used up by the server once per drawn reading
  (`POST /api/readings/unlock`, a stable key per reading, so a retry never costs a second credit).
  Entitlements come from `GET /api/me` (cached for offline starts, re-read when Settings opens).
- **Purchases** (`src/purchases/`): RevenueCat, on only with the platform's public SDK key.
  The SDK is configured with our account id (`appUserID` / `Purchases.logIn(user.id)`) and
  reset on sign-out. Paywall (`src/app/paywall.tsx`): store price and period, introductory
  offers as the store reports them, auto-renew terms, restore, terms and privacy links; sign-in
  first (premium belongs to the account and also works on the website); no link to the
  website's checkout. After a purchase the app polls `/api/me` every 2 s for up to 60 s until
  `entitlements.premium` is true (the webhook), else it explains the delay and offers to check
  again. Entries: locked premium spreads and Settings → Premium.
- **Journal sync** (`src/lib/journalSync.ts`): note and mood of account readings live on the
  server (same as the website). A change is kept on the device as pending until the server
  confirms it, so it survives being offline; moods kept on the device by app 0.1 are sent once.
  Readings drawn signed out stay on the device; after sign-in the journal offers to move them
  into the account (with note, mood and the time they were drawn).
- **Notifications:** permission is asked only when the user picks a reminder (onboarding) or
  turns it on (Settings); denied → explanation and a button to the system settings. Start-up
  sync never prompts. Signed in, the device registers with `POST /api/app/v1/push` (the server
  pushes at the chosen time); otherwise a local daily notification.

## Placeholders (to confirm before the first store build)

- Bundle id / package `com.fourmytarot.app` (`APP_BUNDLE_ID`): the client must confirm.
- App icon, adaptive icon and splash: generated from the website favicon (`assets/images`).
- URL scheme `fourmytarot://` (a scheme cannot start with a digit; the server's
  `4mytarot://daily-card` link is routed by its path inside the app).
- Google OAuth clients (iOS, Android, web), Apple sign-in capability on the App ID
  (`usesAppleSignIn` is set) and `APPLE_BUNDLE_ID` on the server.
- EAS project, store accounts, RevenueCat project and keys, store products.
- Store texts, privacy answers, review notes and screenshot plan: `docs/app/store/`
  (open items marked TODO(client) there).

## Astrology, tools, lexicon, insights (milestone 3)

**Navigation:** see milestone 4 (Settings moved behind the account button; insights are in *For you*).

| Screen | Route / deep link | Data | Offline |
|---|---|---|---|
| Today: Moon + sign teaser | `/` | moon month, day horoscope | Moon computed on the device (`src/lib/astro.ts`), teaser from the last copy |
| Horoscope (today … year, sign picker) | `/horoscope/<sign>`, `fourmytarot://horoscope/leo` | `GET /api/app/v1/horoscope` | last copy per sign and period, with its time |
| Zodiac signs | `/signs` | `GET /api/app/v1/signs` | after the first visit (kept a week) |
| Moon calendar (grid, main phases, days, retrogrades) | `/moon`, `fourmytarot://moon` | `GET /api/app/v1/moon` | months visited before; otherwise today's Moon computed |
| Rising sign | `/ascendant` | Nominatim (place, on the device) + `GET /api/app/v1/astro/ascendant` | needs a connection (says so) |
| Yes/No, Love tarot, Birth card, Year card | `/tools/*` | `assets/content/tools-<lang>.json` (+ newer copy from `/tools/<lang>`) | fully offline |
| Card lexicon (search, suit filter) | `/lexicon`, `/card/<0–77>`, `fourmytarot://card/16` | card content; long text `GET /api/app/v1/lexicon` | short texts always, long text after one online visit |
| Insights (month, bars, streak) | `/insights` | signed in: `GET /api/app/v1/insights`; otherwise computed from the device's readings and daily cards (`src/lib/insights.ts`) | device computation |
| Birth data | `/profile/birth` | signed in: the account's astro profile (`PATCH /api/me/astro`, shared with the website); signed out: the device | yes |

- Online data goes through `src/lib/remote.ts` (`useRemote`): the last answer per key is kept in
  AsyncStorage, shown at once and refreshed when stale.
- Birth card and year card are calculated on the device (`src/lib/tarotNumbers.ts`, the
  website's method; the documented test vectors are in `m3logic.test.ts`).
- Place search: OpenStreetMap Nominatim with an app User-Agent, only when the user taps "Find
  place", at most one request per second; only the place name is sent. The time zone is the
  device's, with one-tap choices and a free field (checked with `Intl`); the server says when
  the zone does not fit the place.
- Personal AI interpretation: a consent notice before the first one (what is sent, to whom, no
  advertising, can be turned off), stored per device and account, withdrawable in Settings
  (`src/lib/aiConsent.ts`, `src/features/AiConsentNotice.tsx`).

## Feature parity with the website (milestone 4)

**Navigation (five tabs):** Today · Draw · For you · Explore · Journal. Account and settings open
from the round account button at the top right of every tab (initials when signed in, a gem for
premium). Why: the five tabs are the five things people come back for (the day's card, a reading,
their personal texts, the sky and tools, their journal); settings are rarely used and belong to
the account, as in most iOS/Android apps. The website's account-deletion page describes this path.

| Tab | What it holds |
|---|---|
| Today | the account's daily card (`GET /api/journal/daily-card` `today`: the same card as on the website; device card when signed out or offline), streak badge, share as image, Moon and sign of the day |
| Draw | "Start your reading" (the wizard), quick answers (yes/no, love), New Year spread, Rauhnächte (German, in season), all spreads by category with their pages |
| For you | the personal premium texts (`/api/app/v1/personal/*`): morning impulse, daily / weekly / life-area horoscopes, tarot-astro fusion, weekly energy (chart), weekly impulse + archive, monthly message + archive, monthly outlook (heatmap), annual reading (yearly plan), synthesis, new badges; astro profile and insights. Free and signed-out users see each item's real structure and the premium entry |
| Explore | my sign, horoscopes (with a year picker), astro profile, signs and their essays, moon signs, moon calendar, full moon & retrograde year, ascendant (saved to the profile), compatibility, Chinese horoscope, tarot tools (yes/no, love, birth card, year card, life path, combinations), lexicon, articles |
| Journal | readings with search and filters by topic and spread, recurring cards, insights |

| Screen | Route | Data |
|---|---|---|
| Reading wizard: topic → subtopic → question → sun/moon sign → time perspective → spread | `/reading/new` (`?spread=` preselects) | `content.reading` (bundled + server) |
| Ritual and result: shuffle, fan, reveal on the spread's own board (diagram geometry: Celtic cross with the crossing card, horseshoe, tree …), every result section; paid sections locked with the website's texts; AI interpretation (also signed out, with consent); save, share image, PDF / print | `/draw/[spread]` | `POST /api/app/v1/reading/result`, `/reading/interpretation`, `POST /api/readings` |
| Spread page (copy, diagram, positions, example, FAQ) | `/spread/[id]` | `content.spreads[].detail/diagram` |
| New Year spread (12 + motto, upright, names) | `/new-year` | `content.newYearSpread` |
| Saved reading (board, note, mood, reflection, share, PDF) | `/reading/[id]` | `/api/readings` |
| Personal texts, archives | `/personal/[type]`, `/personal/archive` | `/api/app/v1/personal/*` |
| Astro profile (sun/moon/rising, element balance, sun–moon synergy, AI analysis, share) | `/astro` | `/api/app/v1/account/settings`, `/api/personal/astro-chart` |
| Compatibility hub, sun/moon, 12×12 table, Chinese, East-West analysis, saved analyses | `/compat`, `/compat/{western,table,chinese,analysis,saved}` | `/api/app/v1/compat/*`, `/api/compatibility-analyses` |
| Chinese horoscope (animals, year calculator, year texts, essays) | `/chinese`, `/chinese/[sign]` | signs bundle, `signs/{lang}/{animal}` |
| Sign page with essay, moon signs | `/sign/[sign]`, `/moon-signs` | `signs/{lang}/{sign}`, signs bundle |
| Full moons, moon year, retrogrades (countdown, supermoons, eclipses) | `/moon/year` (`?year=`, `?tab=retrogrades`) | `/api/app/v1/moon/{lang}/year` |
| Life path number | `/tools/life-path` | tools bundle `lifePath` |
| Rauhnächte (German; teaser from 17 Dec, open 24 Dec–6 Jan; one card per night per season, kept on the device) | `/rauhnaechte` | tools bundle `rauhnaechte` |
| Articles (guides, card meanings, blog) and the native reader | `/articles`, `/articles/[kind]/[slug]` | `/api/app/v1/articles/*` |
| Card combinations | `/combinations` | `/api/app/v1/combinations/{lang}` |
| Legal pages (privacy, terms, imprint, disclaimer, account deletion …) | `/legal`, `/legal/[page]` | `/api/app/v1/legal/{lang}/{page}` |
| Contact form, daily horoscope by e-mail (double opt-in) | `/contact`, `/newsletter` | `/api/app/v1/contact`, `/newsletter` |
| Settings: account (name, language synced with the app), subscription and payments, e-mail opt-ins + weekly theme, password, appearance, reminder, AI consent, legal | `/settings`, `/settings/{account,subscription,notifications,password}` | `/api/app/v1/account/settings`, `/api/me/*` |

- **Strictly native:** no WebView anywhere (`react-native-webview` is not installed; a test scans
  the sources). Legal texts, articles, essays and the explainer pages are rendered from blocks
  (`src/features/blocks`), in-text links open app screens (`src/lib/appLinks.ts`). The system
  browser is used only for genuinely external sites (`src/lib/external.ts`) and the stores'
  subscription management.
- **Sharing:** daily card, reading, astro profile and compatibility results are shared as a
  rendered picture (react-native-view-shot, always in the night palette) with the website link;
  readings also as a brand-styled PDF or print (expo-print + expo-sharing).
- **Age gate (18+):** before the first reading on a device (the website's texts); signed in, the
  account's flag counts and is kept in step (`POST /api/me/age-verified`).
- **Premium rules:** unchanged from milestone 2 (`src/lib/access.ts`); personal texts need
  `entitlements.premium`, the annual reading a yearly subscription (`src/features/premium`).
  Store subscriptions are managed in App Store / Google Play, website subscriptions on the
  website (text only, no checkout link in the app).

### Still needs the store accounts

Unchanged from the release checklist above: EAS project, bundle id, Apple / Google OAuth
clients, RevenueCat keys and products (until then purchases are off and locked places explain
that premium from 4mytarot.com already works in the app), store listings and screenshots.
Native-only behaviour that the web preview cannot show (haptics, the share sheet with a picture,
PDF sharing, notifications, Apple / Google sign-in) needs a development build on a device.

## Milestone 5: polish, AI texts, links, performance

- **Large titles:** a pushed screen shows its title once, large, at the top of its content; the
  native header keeps the back button and fades its own title in only once that large title has
  scrolled under it (`src/ui/LargeTitle.tsx`: `PageTitle` does it by itself, hero titles wrap
  `HeaderTitleAnchor`; reduced motion switches without the fade).
- **Long lists** (lexicon, journal, articles) are virtualized: `ScreenList` in `src/ui/Screen.tsx`.
- **AI texts** checked end to end against the local AI stand-in (`scripts/e2e/ai-answers.mjs`):
  reading interpretation, synthesis, astro analysis, all personal texts; key dates of the monthly
  outlook are shown as localized dates; French text keeps ? ! : ; with the word before them.
- **Icon set** regenerated from the brand motif (`scripts/make-icons.mjs`), store screenshots in
  `store/screenshots/` (`docs/app/store/screenshots.md`).

### Astrology parity with the website (milestone 5)

| What | Where | Data |
|---|---|---|
| Life-area horoscopes (love, career, finance, health): an area switch above the periods; an area is today's text with this week's Moon and card, as on the website's area pages; kept offline per area and day | `/horoscope/[sign]?area=` (website links to an area page open it) | `GET /api/app/v1/horoscope/{lang}/{sign}?area=` |
| Personal horoscope on the horoscope screen: on their own sign, premium members read their personal daily, weekly or area text first ("Personal / General"), write it when missing, refresh it; others see the public text with a premium hint | `/horoscope/[sign]` | `/api/app/v1/personal/{daily,weekly,life-area}-horoscope` |
| Signs chosen by hand (the website's manual mode): sun, moon, rising without birth data; the astro profile marks each sign "from your birth data" or "chosen by you". Saving birth data in automatic mode lets sun and moon follow the birth data again | `/profile/birth?mode=manual`, `/astro` | signed in `PATCH /api/me/astro` `signs` (the account's overrides), signed out on the device (`settings.signs`) |
| Zodiac wheel (sun, moon, rising lit, tap a sign) and the annual reading's energy chart (the website's card energy scores) in react-native-svg | `/astro`, `/personal/annual-reading` | `src/lib/chartLogic.ts` (tested) |

Pictures are hidden from screen readers (the wrapping View carries the accessibility props, never
the Svg) and read out as text; they size to their panel on phones and tablets.

### PDFs, quick draw, tool pages, About / FAQ / Why (milestone 5)

| What | Where | Data |
|---|---|---|
| PDF and print of every personal text (the website's PDF on each personal card): title, period, signs, the screen's sections from the same row, the cards with images, the website PDF's closing line | `/personal/[type]` (an open, written text) | `src/features/personal/pdf.ts` |
| PDF of the astro profile's AI analysis (website astro chart PDF) | `/astro` | `src/features/astroProfile/pdf.ts` |
| PDF of a compatibility result (free, as on the website) | `/compat/western`, `/compat/chinese`, `/compat/analysis` | `src/features/compat/pdf.ts` |
| Rauhnächte wish sheet (preview, print, PDF; 13 lines), moon calendar month, moon year | `/rauhnaechte`, `/moon`, `/moon/year` (year tab) | `src/features/rauhnaechte/pdf.ts`, `src/features/astro/pdf.ts` |
| Instant three-card draw (website "tarot reading online"): nine face-down cards, past / present / future turn over in place, then keywords, meaning, lexicon link, the way into the personal reading; age gate as in the other draws; offline | `/quick-draw` (entries: Draw tab "quick", Today after the card) | content bundle (spread `basic`, cards), `tools.quickDraw` |
| Yes/no table of all 78 cards and FAQ; love FAQ; birth-card table (2–22) with the 22 texts and FAQ; year-card list of the 22 themes for the chosen year (sums, the year's own card marked) and FAQ | `/tools/{yes-no,love,birth-card,year-card}` | tools bundle (`table`, `list`, `faq`), `src/lib/tarotNumbers.ts` (`possibleYearCards`, `yearCardFacts`) |
| About, FAQ, "Why 4mytarot" as native pages (table of contents, FAQ accordions, closing call to action) | `/pages/{about,faq,why-us}` (Settings → help, Explore → learn) | `GET /api/app/v1/pages/{lang}/{page}` |
| Advertising notice and affiliate terms in the legal menu and Settings | `/legal/ads-disclaimer`, `/legal/affiliate-terms` | `GET /api/app/v1/legal/{lang}/{page}` |

All printed documents share one frame (`src/features/share/pdfDoc.ts` on `brandDocument` in
`share.ts`, the reading PDF's ivory paper, serif headings and gold hairline) and one pair of
buttons (`src/features/share/PdfActions.tsx`: save as PDF through the share sheet, print).
Every text is escaped; card images are the website's (absolute URLs), other images are refused.

### Partner area (milestone 5)

The website's partner portal, native. Partners (role `partner` in `/api/me`) find it in Settings
(own group "Partner programme"); everyone else finds "Partner programme" under help, which explains
the programme and offers the application.

| Screen | Route | Data |
|---|---|---|
| Dashboard: pending / paid out, commission per month (12 columns), code and personal link (copy, share), redemptions, new customers, next payout, conversion mix, latest commissions; gate (pending, rejected, no code yet) and paused notice as on the website | `/partner` | `GET /api/app/v1/partner?lang=` (bearer) |
| Referrals (masked, commissioned or not) · commissions (type and status filters, total, release dates) · credit notes (paid / open totals, PDF: Quick Look or the share sheet) | `/partner/{referrals,commissions,statements}` | same answer; PDF `GET /api/partners/statements/{id}/pdf` with the bearer (expo-file-system download into the cache, `File.preview()` / expo-sharing) |
| Link & code: code and link, the share kit (posts and HTML embeds in the app language, copy or share), link builder (home, daily card, reading, horoscopes × six languages), programme terms | `/partner/promote` | `promote` of the same answer |
| Profile & payout, read only (payout method masked) + "Open on 4mytarot.com" | `/partner/account` | same answer, `web.account` |
| Application: the website's fields, checks (same order), affiliate terms (`/legal/affiliate-terms`), success and duplicate / existing-account messages | `/partner/signup` | `POST /api/app/v1/partner/register` |

- Copy uses `expo-clipboard`, files `expo-file-system` (both added in milestone 5: a new
  development / store build is needed).
- The partner answer stays in memory for a minute (`src/features/partner/usePartnerArea.ts`) and
  is never written to the device (earnings and customer lines), unlike the offline copies of
  `useRemote`. A credit-note PDF is kept in the cache folder only until the next one is opened.
- Left to the website, opened in the system browser: changing the profile or the payout method
  (needs the password and an e-mail confirmation; the app never receives the IBAN in clear) and
  setting the password from the approval mail (a one-time token that signs in with a cookie session).
- No purchase links: the link builder leaves out the pricing and premium pages.

## Universal links and Android App Links (milestone 5)

With `APP_LINK_DOMAINS=4mytarot.com` (EAS environment) the iOS build gets `applinks:` and
`webcredentials:` associated domains and the Android build one verified intent filter with the
claimed pages of all six languages (`app.config.ts`, from `src/lib/webRoutes.json`).

- Every incoming URL passes `src/app/+native-intent.tsx` (rules in `src/lib/incomingLinks.ts`): a claimed page opens its screen at once
  (`src/lib/webLinks.ts`, offline too); a page below a claimed folder (a card, a sign, an article)
  is resolved by `GET /api/app/v1/link` (old slugs and the site's 301s included), with the folder's
  screen when offline; a page the app has no screen for opens in the system browser. The app's own
  scheme (`fourmytarot://card/16`) and notification links are unchanged.
- Articles open in the page's language (`/articles/<kind>/<slug>?lang=fr`); the app's language stays.
- Shared analyses (`/de/astro-profil/<id>/`, `/de/kompatibilitaet-analyse/<id>/` in every language)
  open their native viewers `/shared/astro/<id>` and `/shared/compat/<id>` at once (matched in the
  app, no server round trip; the server's `/api/app/v1/link` knows them too). The data comes from
  `GET /api/app/v1/share/{kind}/{id}`, never cached on the device; unknown or withdrawn links show
  "Analysis not found". Sharing from the astro profile (premium analysis stored) and the East-West
  result (saved first if needed) offers "Share link" (`POST /api/share` with the bearer, then the
  system share sheet with the URL; "Disable link" withdraws it) next to "Share as image".
- Password reset: the reset mail links to the website's reset page with `?token=`; the app claims
  that page and opens `/account/reset` (new password twice, 8+ characters, then signed in via
  `POST /api/app/v1/auth/reset`). The token goes from the URL straight into memory
  (`src/lib/resetToken.ts`): never into a route or its params (a token arriving as a param, e.g.
  through the app's own scheme, is removed from the params at once), storage, logs or analytics, and
  only to that endpoint. Without the app the website's form works as before. Partner set-password
  links stay on the website.
- iOS opens universal links only when tapped (mail, Messages, Notes …): a link typed or pasted into
  Safari, or tapped on a 4mytarot.com page, stays in Safari (long-press → "Open in 4mytarot" works).
  Some mail apps open links in their own in-app browser first; the link then loads the website.
- If `GET /api/app/v1/link` is missing (an older server: 404) or unreachable, any page below a
  claimed folder opens the folder's own screen (`src/lib/incomingLinks.ts`, tested).
- The table comes from the website (`npm run app:web-routes` in the repository root; a website
  test fails when the copy is stale). Server side: docs/app/API.md "Universal links".
- To check on a device: iOS Notes / Messages with a link (long-press shows "Open in 4mytarot");
  Android `adb shell pm get-app-links com.fourmytarot.app` (state `verified`) and
  `adb shell am start -a android.intent.action.VIEW -d https://4mytarot.com/de/lexikon/`.

## Later

- Analytics consent, should an analytics SDK ever be added (none today).
