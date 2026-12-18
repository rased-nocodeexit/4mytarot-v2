# Store pack: App Store and Google Play

Everything needed to fill in App Store Connect and Google Play Console for the first release (version 1.0, milestone 2: journal sync with moods, RevenueCat subscriptions, Apple/Google/email sign-in). Written from the code in this repository and the milestone 2 facts; every statement about data is traceable to a file listed in the "Sources" sections.

## Files

| File | Use it for |
|---|---|
| [`listing.de.md`](listing.de.md), [`listing.en.md`](listing.en.md), [`listing.es.md`](listing.es.md), [`listing.fr.md`](listing.fr.md), [`listing.it.md`](listing.it.md), [`listing.tr.md`](listing.tr.md) | Store texts per language: name, subtitle, short description, keywords, promotional text, full description, release notes. Each field has its character count. |
| [`app-review-notes.md`](app-review-notes.md) | App Store "App Review Information → Notes" (paste-ready), Google Play "App access", and quick answers for Play's other App content declarations. |
| [`privacy-apple.md`](privacy-apple.md) | App Store Connect → App Privacy (nutrition label), with reasoning. |
| [`data-safety-google.md`](data-safety-google.md) | Google Play → Data safety form, including the account deletion section. |
| [`age-rating.md`](age-rating.md) | Apple's 2025 age rating questionnaire and Google Play's IARC questionnaire, with the recommended ratings. |
| [`screenshots.md`](screenshots.md) | Screenshot sizes, shot list, captions per language, feature graphic, icon. |

## How to use it

1. Settle the **open items** below (client) and the **developer items** (before the store build).
2. App Store Connect: App Information (name, subtitle, category, age rating from `age-rating.md`, privacy policy URL per language) → App Privacy (`privacy-apple.md`) → Subscriptions (products `premium_monthly`, `premium_yearly` in one group) → version page per language (description, keywords, promotional text, support/marketing URL, screenshots) → App Review Information (`app-review-notes.md`).
3. Play Console: Store settings (category, contact email) → Main store listing per language (title, short and full description, graphics) → App content (privacy policy, app access, ads, content rating, target audience 18+, data safety, …) → Monetize → Subscriptions → release with the release notes.
4. Copy texts from the ```text blocks only. Counts were made with Node (`[...text].length`, i.e. Unicode code points; keywords also in UTF-8 bytes, because Apple counts **bytes** there). Re-count after any edit.
5. Never state prices in texts or screenshots: the stores show localized prices.

## Character counts (all within limits)

| Lang | Name ≤30 | Subtitle ≤30 | Short desc. ≤80 | Keywords ≤100 bytes | Promo ≤170 | Full desc. ≤4000 | Release notes ≤500 |
|---|---|---|---|---|---|---|---|
| de | 28 | 30 | 68 | 98 | 163 | 3180 | 344 |
| en | 28 | 29 | 77 | 97 | 161 | 2911 | 312 |
| es | 24 | 30 | 77 | 98 chars / 100 bytes | 150 | 3073 | 352 |
| fr | 27 | 28 | 78 | 98 chars / 99 bytes | 166 | 3286 | 347 |
| it | 27 | 30 | 80 | 100 | 166 | 3167 | 341 |
| tr | 25 | 26 | 73 | 84 chars / 91 bytes | 127 | 2810 | 305 |

App Store "What's New" is not shown for an app's first version, so the release notes are for Google Play now and for the first App Store update later.

## Open items for the client: TODO(client)

1. **Demo accounts.** Create `DEMO_EMAIL` / `DEMO_PASSWORD` (Premium granted in the website admin, or via a sandbox purchase) and ideally a free `DEMO_FREE_EMAIL` / `DEMO_FREE_PASSWORD`; fill some journal entries. Keep them alive for every future review. Details in `app-review-notes.md`.
2. **Prices and subscription setup** in App Store Connect and Play Console: prices per country, a free trial or not, subscription group name and localized display names/descriptions (e.g. "Premium monthly" / "Premium yearly"), Play base plans (`premium_yearly:annual` etc.).
3. **Support URL** per language. It "must lead to actual contact information (legal address, email address, telephone number), as may be required by local law" (Apple). Suggested: the contact pages `https://4mytarot.com/de/kontakt/`, `/en/contact/`, `/es/contacto/`, `/fr/contact/`, `/it/contatto/`, `/tr/iletisim/`, provided they show or link the legal address (imprint) and support@4mytarot.com.
4. **Marketing URL** per language (optional), e.g. `https://4mytarot.com/<lang>/`.
5. **Final icon, splash and screenshots** (`screenshots.md`). Today the icon comes from the website favicon.
6. **Card artwork:** many of the 78 card images show garbled AI-generated titles or numbers (e.g. "THE LAGIIAR", "HIGHPRIESTSS", "WYTE OF COMOS", "GUIGEMENT", "015"). Check and fix all of them before release (`screenshots.md`). Also confirm that you hold the rights to the artwork (App Store Connect "Content Rights" question: answer "No third-party content" only if so).
7. **Privacy policy** must cover the app before submission: RevenueCat, Expo push, Sign in with Apple / Google sign-in in the app, the on-device journal, AI interpretation for app readings (`privacy-apple.md`). The app's consent notice follows the website's Gemini section (question, cards, topic; Google Ireland Ltd. / Google LLC; name and email not sent), so today's wording is consistent. The website's legal text was not changed; additions the policy needs for the app (wording is the client's decision):
   - **Consent to the AI interpretation in the app:** asked once per device and account before the first interpretation, legal basis consent (Art. 6(1)(a) GDPR), withdrawable in Settings at any time; the app also sends the topic and the card positions; the app's interpretation sends no birth data.
   - **"Not used for advertising, not sold":** the notice says so; the policy's AI section should say it too.
   - **Sign in with Apple tokens:** on Apple sign-in a refresh token is stored encrypted, only to revoke it at Apple when the account is deleted.
   - **RevenueCat:** purchases in the app, app user id = account id, purchase history; deleted with the account (when the server key is set).
   - **Expo push service** (push token, language, time zone, reminder time) and **storage on the device** (signed-out journal, settings, the consent decision).
   - The app's **astrology features** (milestone 3): birth date, optional time and place saved in the account's astro profile when signed in (on the device otherwise); for the rising sign the typed place name goes from the phone to OpenStreetMap Nominatim (as on the website) and date, time and coordinates go to our server only for the calculation (not stored); horoscopes, moon calendar and lexicon are fetched without an account.
8. **Gemini on a paid tier.** If the API key is on the free tier, Google may use the questions to improve its products, and Play's Data safety must then declare *sharing* (`data-safety-google.md`).
9. **Terms / EULA.** Confirm the website Terms (minimum age 18, §3.1) apply to the app and cover App Store / Google Play subscriptions; otherwise use Apple's standard EULA. The descriptions link the Terms as "Terms of use", which Apple requires for auto-renewable subscriptions.
10. **Age:** accept the 18+ override and Play target audience 18+ (`age-rating.md`), and decide about an 18+ confirmation in onboarding and the US age-signal laws.
11. **Category:** suggested App Store primary **Lifestyle**, secondary **Entertainment**; Google Play **Lifestyle** (or Entertainment). Avoid "Health & Fitness" and "Medical".
12. **Bundle id / package** `com.fourmytarot.app` (`app.config.ts`) and the copyright line (e.g. "© 2026 <legal entity>").
13. **EU trader status (DSA)** in App Store Connect and the developer contact details in Play Console: the address, email and phone shown publicly.
14. **Turkish keyword "fal"** (fortune-telling): keep or remove (`listing.tr.md`).
15. Smaller judgement calls: listed in `privacy-apple.md` (time zone), `data-safety-google.md` (daily-card draws, Paywalls), `age-rating.md` (Health/Wellness, Unrestricted Web Access, Realistic Violence).

## Developer items before the store build: TODO(dev)

1. ~~**AI consent (Apple 5.1.2(i))**~~ done in milestone 3: before the first personal interpretation the app shows a notice in the user's language (what is sent: cards with positions, topic, question; to whom: our server, which has Google Gemini write the text; not used for advertising or sold; can be turned off) with "Agree and continue" / "Not now". Nothing is sent before consent; without it the static card texts show. Stored per device and account (`aiConsent.v1.<user id>` in AsyncStorage, versioned: a change of what is sent asks everyone again); Settings → "Personal interpretation (AI)" withdraws or gives it. Code: `mobile/src/lib/aiConsent.ts`, `mobile/src/state/aiConsent.tsx`, `mobile/src/features/AiConsentNotice.tsx`.
2. ~~**Subscription warning before deletion**~~ done in milestone 2: the delete screen shows the store-cancellation note *before* deletion whenever the account has a subscription (and the store-specific message after it).
3. ~~**Sign in with Apple token revocation**~~ done in milestone 3: the app sends the sheet's `authorizationCode` to `/api/app/v1/auth/native`; the server exchanges it at `appleid.apple.com/auth/token` (client id = bundle id) and keeps the refresh token AES-256-GCM encrypted (`SETTINGS_ENCRYPTION_KEY`) in `appleTokens`; account deletion (in the app, on the website and by the admin) revokes it at `appleid.apple.com/auth/revoke`, best effort and logged. The website's Apple sign-in stores its token the same way. **Deploy:** `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` (key with Sign in with Apple enabled for the app's App ID), `APPLE_BUNDLE_ID`, `SETTINGS_ENCRYPTION_KEY`; `npm run db:indexes`. Accounts that signed in with Apple before this release have no stored token until their next Apple sign-in.
4. ~~**RevenueCat customer on deletion**~~ done in milestone 3: `DELETE /v1/subscribers/{app_user_id}` from `deleteAccountData` when `REVENUECAT_SECRET_API_KEY` (v1 secret key) is set, best effort. **Deploy:** set the key; otherwise list "purchase records at RevenueCat" under "what is kept".
5. **Paywall:** built in milestone 2 (`mobile/src/app/paywall.tsx`): store price and period, introductory offer as reported by the store, auto-renewal terms, Restore Purchases, Terms and Privacy links, sign-in first. RevenueCat is configured only once an account is signed in (app user id = account id). Paths: Spreads → a locked premium spread → "Discover Premium", or Settings → Premium → "Discover Premium". Confirm on a sandbox build.
6. ~~**Privacy manifest**~~ done in milestone 3 (`ios.privacyManifests` in `mobile/app.config.ts`, details in `privacy-apple.md`). Still to do with the first release archive: Xcode → Organizer → **Generate Privacy Report** and compare. Android: `com.google.android.gms.permission.AD_ID` is listed in `blockedPermissions` (`mobile/app.config.ts`); still check the merged manifest of the first build.
7. Recommended: a "Report this text" link under the AI interpretation; a debug-only daily-card override for reproducible screenshots.

## Sources (overview)

- Apple: [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), [app information](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information), [platform version information](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information), [screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications), [app privacy details](https://developer.apple.com/app-store/app-privacy-details/), [age ratings](https://developer.apple.com/help/app-store-connect/reference/age-ratings), [offering account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
- Google Play: [data safety](https://support.google.com/googleplay/android-developer/answer/10787469), [account deletion](https://support.google.com/googleplay/android-developer/answer/13327111), [preview assets](https://support.google.com/googleplay/android-developer/answer/9866151), [content ratings](https://support.google.com/googleplay/android-developer/answer/9859655)
- RevenueCat: [Apple App Privacy](https://www.revenuecat.com/docs/platform-resources/apple-platform-resources/apple-app-privacy), [Google Play data safety](https://www.revenuecat.com/docs/platform-resources/google-platform-resources/google-plays-data-safety)
- Google: [Gemini API terms](https://aistudio.google.com/docs/terms)
