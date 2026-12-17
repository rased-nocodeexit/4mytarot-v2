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
npm test            # jest-expo: daily card, draw, content, API client, i18n, journal sync, premium rules, paywall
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
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google sign-in: server audience (`GOOGLE_CLIENT_ID` of the website) | unset: Google hidden |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Google sign-in on iOS (also gives the config plugin's URL scheme) | unset: hidden on iOS |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Google sign-in on Android (the OAuth client registered with package + SHA-1; only checked for presence) | unset: hidden on Android |
| `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` | explicit `com.googleusercontent.apps.…` scheme (normally derived) | derived |
| `EXPO_PUBLIC_PAYWALL_PREVIEW` | `1`: web preview only, paywall with a made-up offering (screenshots); ignored on iOS / Android | unset |

Google sign-in is shown on a platform only when the web client id **and** that platform's
client id are set. Apple sign-in is always offered on iOS (rule 4.8).

## How it is put together

- `src/app/` routes (expo-router): onboarding, tabs (today, draw, explore, journal, settings),
  `draw/[spread]` (the ritual), `reading/[id]`, `account/*`, `daily-card` (deep link).
- `src/content/` the card and spread texts. `assets/content/<lang>.json` is the offline
  snapshot written by `npm run app:content` in the repository root (same shape as
  `GET /api/app/v1/content/[lang]`); the app shows it at once and swaps in a newer server copy
  in the background (stored per language with its version, `store.ts`).
  `cardImages.ts` is the one place that maps cards to image files (`assets/cards`, copied
  from `public/cards` by `npm run copy-cards`): to switch decks (e.g. 1909 Rider-Waite scans)
  replace those files or that module.
- `src/api/` typed client (bearer token in expo-secure-store, timeouts, offline detection,
  error codes → `errors.*` texts). Contract: `docs/app/API.md` (server branch).
- `src/i18n/strings/<lang>.ts` all UI texts; English defines the shape, TypeScript and
  `i18n.test.ts` enforce completeness and placeholders.
- `src/lib/` pure logic: daily card (deterministic per account or install and day), draw
  (Fisher–Yates, 30 % reversed, no duplicates), journal (recurring cards).
- `src/notifications/` daily reminder: registered with the server when signed in (the server
  pushes at the chosen time), otherwise a local daily notification. Both open the daily card.
- Design: the website's "Noir & Or" tokens (`src/ui/theme.ts`), Instrument Serif + Geist.
  Dark only. Reduced motion turns the flip / shuffle animations off; every control has a
  screen-reader label; text scales with the system font size.
- `metro.config.js` keeps Metro inside `mobile/` (the website's `node_modules` one level up is
  blocked), so React / React Native always come from `mobile/node_modules`.

## Premium, purchases and the journal (milestone 2)

- **Who opens what** (`src/lib/access.ts`, the website's rules): free spreads for everyone;
  premium spreads with a subscription (website / Stripe, App Store, Google Play, admin grant) or
  an unused single-reading credit from the website; subscription-only spreads (Decision Mirror)
  only with a subscription. A credit is used up by the server once per drawn reading
  (`POST /api/readings/unlock`, a stable key per reading, so a retry never costs a second credit).
  Entitlements come from `GET /api/me` (cached for offline starts, re-read on the Settings tab).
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

**Navigation (five tabs):** Today · Draw · Explore · Journal · Settings. *Draw* holds the quick
tools (yes/no, love tarot) and all spreads with the category filter (the former Spreads tab;
`4mytarot://spreads` opens it). *Explore* gathers the sign, horoscopes, Moon, signs, ascendant,
the card tools, the lexicon and the insights.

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

## Later

- Astrology in the interpretation itself (sun / moon sign passed to the personal reading).
- Analytics consent, should an analytics SDK ever be added (none today).
- New Year spread; Chinese signs and the compatibility check in the app.
