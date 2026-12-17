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
npm test            # jest-expo: daily card, draw, content, API client, i18n, journal
npx expo-doctor
npx expo export --platform android   # / ios / web: bundles without a device
```

## Build and release (EAS)

1. `npx eas-cli@latest login`, then `npx eas-cli init` (creates the EAS project; set its id as
   `EAS_PROJECT_ID`, push tokens need it).
2. `npx eas-cli build --platform ios|android --profile production` (add an `eas.json` with the
   profiles first: `npx eas-cli build:configure`).
3. `npx eas-cli submit`. Store listings, screenshots and privacy labels are not prepared yet.

## Environment

Read at build time by `app.config.ts` (nothing secret; the file ships with the repository):

| Variable | Purpose | Default |
|---|---|---|
| `EXPO_PUBLIC_API_BASE` | Website / API origin | `https://4mytarot.com` |
| `EAS_PROJECT_ID` | EAS project, needed for Expo push tokens | unset: server push off, local reminder only |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google sign-in (server client id); shows the Google button | unset: hidden |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | Google sign-in on iOS | unset |
| `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` | adds the Google config plugin (`com.googleusercontent.apps.…`) | unset: plugin off |

## How it is put together

- `src/app/` routes (expo-router): onboarding, tabs (today, draw, spreads, journal, settings),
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

## Placeholders (to confirm before the first store build)

- Bundle id / package `com.fourmytarot.app` (`app.config.ts`, TODO): the client must confirm.
- App icon, adaptive icon and splash: generated from the website favicon (`assets/images`).
- URL scheme `fourmytarot://` (a scheme cannot start with a digit; the server's
  `4mytarot://daily-card` link is routed by its path inside the app).
- Google sign-in client ids (button hidden until set); Apple sign-in needs the capability
  on the App ID (`usesAppleSignIn` is set) and `APPLE_BUNDLE_ID` on the server.
- No `eas.json`, no EAS project, no store accounts yet.
- RevenueCat / in-app purchases: not included. Premium spreads show "coming soon in the app";
  the app never links to the website checkout.

## Milestone 2

- In-app purchases with RevenueCat (`react-native-purchases`): paywall, `Purchases.logIn(user.id)`
  after sign-in, re-read `/api/me` after a purchase, unlock premium spreads (and
  `subscriptionOnly` ones only with a subscription), restore purchases.
- Astrology linked to readings (sun / moon sign in the profile and in the interpretation).
- Store assets: final icon and splash, screenshots, privacy nutrition labels / data safety,
  review notes (demo account).
- Consent screen before any analytics / tracking SDK (none is included today).
- Journal: moods for account readings are kept on the device only (the API has no mood
  field yet); notes of account readings are sent with `PATCH /api/readings/[id]`, but
  `GET /api/readings` does not return them yet, so a note written on the website is not shown.
- New Year spread and the single-purpose tools (yes/no, love tarot, year card) in the app.
