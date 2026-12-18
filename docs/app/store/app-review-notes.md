# App Review notes (App Store) and App access (Google Play)

English only: App Review and Play review read English. Replace every `DEMO_EMAIL` / `DEMO_PASSWORD` and check every **TODO** before pasting.

## Before you paste: prerequisites

- **TODO(client):** create the demo account on the production server (https://4mytarot.com) with a password and a confirmed email (register in the app, enter the code), age confirmed (18+). Put a few saved readings with notes and moods into its journal so the reviewer sees the sync.
- **TODO(client):** give the demo account Premium. Two options:
  1. Grant Premium in the website admin (admin-granted subscription), so the reviewer sees premium spreads unlocked right after sign-in; App Review then tests the purchase itself with its own sandbox account.
  2. Or leave it free and let App Review buy in the sandbox (sandbox purchases are applied by the RevenueCat webhook, see `docs/app/API.md`).
  Recommended: option 1 for one demo account **plus** a second, free demo account so the reviewer can see the paywall and buy. Both credentials go into the notes below.
- **TODO(dev):** confirm the paywall path written below (Spreads tab → a premium spread) matches the milestone 2 build, and that "Restore purchases", the price, period, auto-renew text, Terms of Use (EULA) and privacy links are on the paywall (guideline 3.1.2(c), Schedule 2).
- Guideline 5.1.2(i) ("clearly disclose where personal data will be shared with third parties, including with third-party AI, and obtain explicit permission before doing so"): done in milestone 3. Before the first personal interpretation the app shows a notice (what is sent, to whom, no advertising, can be turned off) with "Agree and continue" / "Not now"; nothing is sent before "Agree". The decision is kept per device and account and can be withdrawn in Settings → Personal interpretation (AI) (`mobile/src/features/AiConsentNotice.tsx`, `mobile/src/lib/aiConsent.ts`).
- In App Store Connect → App Review Information: tick **Sign-in required**, put `DEMO_EMAIL` / `DEMO_PASSWORD` into the user name / password fields, and paste the block below into **Notes**.

## App Store Connect → App Review Information → Notes (max 4000)

```text
Thank you for reviewing 4mytarot.

WHAT THE APP IS
4mytarot is a tarot app for self-reflection and entertainment. It makes no predictions. A disclaimer must be accepted in onboarding and is repeated under every reading and in Settings: "4mytarot is meant for self-reflection and entertainment ... they do not predict the future. They are no substitute for medical, psychological, legal or financial advice."

DEMO ACCOUNTS
Premium (already unlocked): DEMO_EMAIL / DEMO_PASSWORD
Free (to test the purchase): DEMO_FREE_EMAIL / DEMO_FREE_PASSWORD
Sign in: tap the round account button at the top right of any tab > Sign in. Most features also work without an account.

NATIVE FEATURES BEYOND OUR WEBSITE (4.2, 4.3(b))
The app is not a wrapper of 4mytarot.com; it is built in React Native and adds:
1. Offline daily card: all 78 cards and their texts are bundled; the daily card works in airplane mode.
2. Touch ritual: shuffle the deck by tapping or swiping, spread it into a fan, pick cards by touch and flip them one by one, with haptic feedback (Draw tab).
3. Local daily reminder: an optional notification at a time the user picks (Settings > Daily reminder).
4. Offline journal: readings are saved on the device without an account, with private notes, moods (calm, hopeful, curious, unsure, heavy) and "recurring cards" insights (Journal tab). With an account the journal syncs with the website.
5. Native Sign in with Apple and Google sign-in.
6. Subscriptions through In-App Purchase.
The app is fully localized in six languages and supports VoiceOver, Dynamic Type and Reduce Motion.

IN-APP PURCHASES (3.1.1, 3.1.2, 3.1.3(b))
Products: auto-renewing subscriptions premium_monthly and premium_yearly (one subscription group). Premium unlocks the premium spreads (e.g. Celtic Cross, Horseshoe, Decision Mirror) and more personal interpretations per day.
Paywall: Spreads tab > tap any spread marked "Premium". It shows the App Store price, period, auto-renewal terms, Restore Purchases, Terms of Use and Privacy Policy. A purchase needs an account, so the app asks the user to sign in first.
The app has no links, buttons or text pointing to purchases outside the App Store, and our server refuses website checkout for app sessions.
Multiplatform (3.1.3(b)): users who subscribed on 4mytarot.com get the same Premium in the app after signing in. The same Premium is available as In-App Purchase in the app.

PERSONAL INTERPRETATION (AI)
Signed-in users can request a personal interpretation of a reading. Our server writes it with Google Gemini from the cards, the topic and the optional question; name and email are not sent. The app asks for explicit consent before the first interpretation (what is sent, to whom; Settings → Personal interpretation (AI) withdraws it). Questions about self-harm are not interpreted; the app shows a help message instead.

ACCOUNT DELETION (5.1.1(v))
Settings > Account > Delete account. Accounts with a password confirm it; Apple/Google accounts confirm without one. All personal data is deleted at once. If an App Store subscription is still active, the app tells the user to cancel it in the App Store settings. Web page: https://4mytarot.com/en/delete-account/

SIGN-IN (4.8)
Sign in with Apple is offered next to Google sign-in and email/password.

NOTIFICATIONS
Optional. Permission is requested only when the user turns the daily reminder on (onboarding or Settings). Nothing is sent otherwise.

AGE
Creating an account requires confirming the user is 18 or older.

No ads, no tracking, no analytics or crash-reporting SDK.
Support: support@4mytarot.com
```

Characters: 3491 / 4000

## Google Play Console → App content → App access

Select **All or some functionality in my app is restricted**, then add instructions:

| Field | Value |
|---|---|
| Name | Demo account (Premium) |
| Username / email | `DEMO_EMAIL` |
| Password | `DEMO_PASSWORD` |
| Any other information | see block below |

Add a second instruction **Demo account (free)** with `DEMO_FREE_EMAIL` / `DEMO_FREE_PASSWORD` if you created one.

```text
Tap the round account button at the top right of any tab (Settings) > Sign in, and sign in with the email and password above (no 2-step verification, no code needed). The account is 18+ confirmed and has Premium, so all spreads are unlocked. Without signing in, the daily card, the free spreads, the journal on the device and the reminder work too. Premium is sold only through Google Play Billing (subscriptions premium_monthly and premium_yearly); Account button (Settings) > Account > Delete account deletes the account in the app. Web deletion page: https://4mytarot.com/en/delete-account/
```

Characters: 540

**TODO(client):** keep the demo accounts' passwords unchanged, never let them expire or get blocked by the rate limits (10 wrong passwords per address and IP), and do not delete them after approval: both stores sign in again for every update.

## Google Play Console → App content: other declarations (quick answers)

| Declaration | Answer |
|---|---|
| Ads | **No**, the app contains no ads. |
| Content rating | see `age-rating.md` |
| Target audience and content | **18 and over** only (the Terms require 18+; this also keeps the app out of the Families policy). Not "appealing to children". |
| News app | No |
| Health apps | No health features (tick none / "My app does not have any health features"). The moods in the journal are free self-notes, not health tracking. |
| Financial features | None |
| Government app | No |
| Data safety | see `data-safety-google.md` |
| Advertising ID | **No**, the app does not use the advertising ID. **TODO(dev):** check the merged release `AndroidManifest.xml` for `com.google.android.gms.permission.AD_ID` (some Google libraries add it) and remove it with a manifest `tools:node="remove"` entry if present. |
| Generative AI | The personal interpretation is AI-generated text. Google's AI-Generated Content policy names chatbots and image generators as in scope; an AI feature inside a larger app is closer to its out-of-scope "productivity apps that use AI to improve an existing feature" ([policy](https://support.google.com/googleplay/android-developer/answer/14094294)). **Recommendation:** add a small "Report this text" link under the interpretation (a `mailto:support@4mytarot.com` is enough), so users can flag offensive output without leaving the app. |

## Sources

- App Review Guidelines (2.1, 3.1.1, 3.1.2, 3.1.3(b), 4.2, 4.3(b), 4.8, 5.1.1(v), 5.1.2(i)): https://developer.apple.com/app-store/review/guidelines/
- Offering account deletion in your app: https://developer.apple.com/support/offering-account-deletion-in-your-app/
- Google Play AI-Generated Content policy: https://support.google.com/googleplay/android-developer/answer/14094294
- Google Play account deletion requirements: https://support.google.com/googleplay/android-developer/answer/13327111
