# Google Play Console → App content → Data safety

Answers for the milestone 2 build. Keep them in line with `privacy-apple.md`; the two stores use different categories (notes per row).

## Google's definitions used

- **Collected** = transmitted off the device (by our code or by an SDK). Data that stays on the device (signed-out journal, settings, local reminder) is not declared: "Developers do not have to declare data access as collection if it occurs solely on the user's device."
- **Shared** = transferred to a **third party**. Transfers to **service providers** that process data on our behalf, user-initiated transfers, legal requests and anonymized data are **not sharing**.
- **Optional** = the user can choose whether it is collected. Everything below needs an account, a purchase or the reminder, all of which are optional, because the app works without an account.
- **Ephemeral** = processed only in memory for the request. Not claimed for anything below (the data is stored).

## Service providers (not "sharing")

| Provider | Data | Role |
|---|---|---|
| Hostinger (EU data centre) | everything on our server | hosting |
| RevenueCat | purchase history, app user id (= account id), device/platform info, IP-derived country | purchase validation and entitlements on our behalf |
| Google (Gemini API) | question, topic, cards of a reading (no name, no email) | writes the personal interpretation on our behalf |
| Expo (push service) → Firebase Cloud Messaging | push token, notification text | delivers the daily reminder |
| Google Sign-In, Google Play Billing | sign-in, payment | user-initiated, handled by Google |

**TODO(client), important:** Google treats Gemini as a service provider only if Google uses the data solely to provide the service. Under the [Gemini API Additional Terms](https://aistudio.google.com/docs/terms), Google may use prompts and responses of **unpaid** (free tier) use to improve its products, with human review; for **paid** use it does not. Confirm that the production API key runs on a **paid** (billing-enabled) project. If it runs on the free tier, "Other user-generated content" must be declared as **shared** with the purpose App functionality, and the privacy policy must say so.

## Section 1: Data collection and security

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** |
| Is all of the user data collected by your app encrypted in transit? | **Yes** (HTTPS/TLS to 4mytarot.com, RevenueCat, Expo, Google) |
| Which of the following methods of account creation does your app support? | **Username and password** (email + password, confirmed by a 6-digit code) and **OAuth** (Sign in with Google). Sign in with Apple is iOS only. |
| Delete account URL | **https://4mytarot.com/en/delete-account/** (one URL is asked for; the page exists in all six languages: de `/de/konto-loeschen/`, es `/es/eliminar-cuenta/`, fr `/fr/supprimer-compte/`, it `/it/elimina-account/`, tr `/tr/hesap-silme/`) |
| Do you provide a way for users to request that some or all of their data is deleted, without requiring them to delete their account? | **Yes.** In the app users delete single readings with their notes and moods (Journal → reading → Delete reading), clear a note, and turn off the reminder (removes the push token on sign-out). Any other request: datenschutz@4mytarot.com. |

The exact question wording in Play Console may differ slightly; the answers stay the same.

## Section 2: Data types

All rows: **Collected: yes · Shared: no · Ephemeral: no · Optional: yes (users can choose)**, unless noted.

| Category → data type | What, when | Purposes |
|---|---|---|
| **Location → Approximate location** | RevenueCat derives the store country from the IP address when a signed-in user loads the paywall / buys. RevenueCat's Play guidance marks this as required for RevenueCat apps ("Approximate location may apply to IP-derived country"). We do not use location ourselves. | App functionality, Analytics |
| **Personal info → Name** | Optional display name at registration; Google profile name at Google sign-in. | App functionality, Account management |
| **Personal info → Email address** | Account email: registration, sign-in, confirmation code, password reset. | App functionality, Account management |
| **Personal info → User IDs** | Our account id; also RevenueCat's app user id. | App functionality, Account management, Analytics |
| **Financial info → Purchase history** | Google Play subscriptions (`premium_monthly`, `premium_yearly`) via RevenueCat and our server's subscription record. | App functionality, Analytics |
| **App activity → Other user-generated content** | Saved readings (spread, topic, cards, optional question, AI interpretation), private notes, moods, daily-card draws in the journal; the question + topic + cards sent for a personal interpretation. Device readings are uploaded only when the user agrees after sign-in. | App functionality |
| **Device or other IDs → Device or other IDs** | Expo push token (with platform, language, time zone, reminder time), only when signed in **and** the reminder is on. | App functionality |

No purpose is *Advertising or marketing*, *Personalization*, *Developer communications* or *Fraud prevention*. "Analytics" appears only because RevenueCat's guidance requires it for purchase data (its dashboard); the app has no analytics SDK.

### Judgement calls

- **Daily-card draws** are declared as journal content (*Other user-generated content*), matching Apple's *Other User Content*. Google's *Other actions* ("gameplay, likes, dialog choices") would also fit; adding it is harmless if you prefer to over-declare. **TODO(client)** decide.
- **RevenueCat Paywalls:** if the paywall is built with RevenueCat's Paywalls UI (not a custom screen), RevenueCat may collect *App activity → App interactions*; add it then (Analytics). **TODO(dev)** confirm.
- **Approximate location** only exists because of RevenueCat; Apple's own label does not need it (RevenueCat's Apple guidance lists Location as not required).
- **Server logs** (IP address, user agent; deleted after 14 days) serve security and are not used to derive location; not declared as a data type.

## Not collected

Precise location; address, phone number, race/ethnicity, political or religious beliefs, sexual orientation, other personal info; payment info, credit score, other financial info (Google Play handles payment); health and fitness; emails, SMS, other in-app messages; photos, videos, audio, files, calendar, contacts; app interactions, in-app search history, installed apps; web browsing history; crash logs, diagnostics, other performance data; advertising ID.

## Section 3: Security practices shown on the listing

| Practice | Answer |
|---|---|
| Data is encrypted in transit | Yes |
| You can request that data be deleted | Yes |
| Committed to follow the Play Families Policy | Not applicable (target audience 18+) |
| Independent security review | No (only if you have one, e.g. MASA) |

## Account deletion (summary for the form and for reviewers)

- **In the app:** Settings → Account → Delete account → confirm with the password (Google/Apple accounts confirm without one) → "Delete my account permanently" → confirm again.
- **On the web (no app needed):** https://4mytarot.com/en/delete-account/ and the localized pages above. The page names the app ("4mytarot"), explains deletion in the app, on the website and by email to datenschutz@4mytarot.com, what is deleted and what is kept (anonymised reading statistics, accounting records 10 years, server logs 14 days, store purchase records at Apple/Google), and that store subscriptions must be cancelled in the store.
- **TODO(dev):** account deletion removes our data but not the **RevenueCat customer** (purchase history keyed by the deleted account id). Either delete it through the RevenueCat REST API (`DELETE /v1/subscribers/{app_user_id}`) in `deleteAccountData`, or add "purchase records at RevenueCat" to the "what is kept" list of the deletion page and the privacy policy. RevenueCat's Play guidance says the deletion answer "Yes" assumes you can delete customers there.

## Sources

- Google Play, Data safety form: https://support.google.com/googleplay/android-developer/answer/10787469
- Google Play, account deletion requirements: https://support.google.com/googleplay/android-developer/answer/13327111
- RevenueCat, Google Play data safety: https://www.revenuecat.com/docs/platform-resources/google-platform-resources/google-plays-data-safety
- Gemini API Additional Terms of Service: https://aistudio.google.com/docs/terms
- Code: `mobile/src/api/index.ts`, `mobile/src/notifications/reminder.ts`, `mobile/src/state/journal.tsx`, `src/features/member/account.ts`, `src/features/legal/accountDeletion.ts`, `docs/app/API.md`
