# App Store Connect → App Privacy ("nutrition label")

Answers for the milestone 2 build (journal sync with moods and notes, RevenueCat in-app purchases, Apple / Google / email sign-in, push reminder, AI interpretation). Derived from the code and the milestone 2 facts; the sources are listed at the end.

**Re-check this page whenever an SDK is added.** Before submitting, archive the release build in Xcode and run **Generate Privacy Report** (Organizer → the archive → right-click): it merges the privacy manifests of all bundled SDKs (Expo modules, `@react-native-google-signin/google-signin`, `react-native-purchases`). Every data type it lists must appear below. **TODO(dev)**

## Apple's definitions used

- **Collect** = "transmitting data off the device in a way that allows you and/or your third-party partners to access it for a period longer than what is necessary to service the transmitted request in real time". Data that stays on the device (signed-out journal, settings, the local reminder) is **not** collected.
- **Linked to the user** = tied to the user's identity via account, device or other details. Everything we store server-side hangs on the account id → **linked**.
- **Tracking** = linking app data with third-party data for targeted advertising or advertising measurement, or sharing it with a data broker. We do neither → **no tracking** for every type, no ATT prompt, no `NSUserTrackingUsageDescription`.
- Data collected by **Apple** (Sign in with Apple, StoreKit, APNs) does not need to be declared; data **we** receive from it (email, name, transactions via RevenueCat) does.
- **Third-party partners** = SDKs in the app (here: RevenueCat, Google Sign-In, Expo notifications). Their collection counts as ours.

## Step 1: "Do you or your third-party partners collect data from this app?"

**Yes, we collect data from this app.**

## Step 2: data types collected

| Category → data type | What exactly, when | Linked to user | Tracking | Purposes |
|---|---|---|---|---|
| **Contact Info → Email Address** | Account email: registration, email sign-in, Sign in with Apple (may be an Apple private relay address), Google sign-in. Used for sign-in, the 6-digit confirmation code, password reset, account mails. | Yes | No | App Functionality |
| **Contact Info → Name** | Optional display name at registration; the name Apple passes on the first Sign in with Apple; the Google profile name. | Yes | No | App Functionality |
| **User Content → Other User Content** | Signed-in only: saved readings (spread, topic, drawn cards, the optional question, the AI interpretation shown), the private journal note, the mood (calm, hopeful, curious, unsure, heavy), daily-card draws recorded in the journal; readings uploaded from the device after sign-in when the user agrees. Also the question + topic + cards sent to our server for a personal interpretation (processed by Google Gemini as our service provider). | Yes | No | App Functionality |
| **Identifiers → User ID** | Our account id (24-char hex). It is also RevenueCat's app user id (`Purchases.logIn(user.id)`). | Yes | No | App Functionality, Analytics |
| **Identifiers → Device ID** | The Expo push token (a device-level identifier) with platform, language, time zone and reminder time, sent to our server only when the user is signed in **and** has turned the daily reminder on. | Yes | No | App Functionality |
| **Purchases → Purchase History** | App Store subscription transactions (`premium_monthly`, `premium_yearly`) via RevenueCat, mirrored to our server by the RevenueCat webhook to grant Premium. | Yes | No | App Functionality, Analytics |

Resulting label on the product page:

- **Data Used to Track You:** none.
- **Data Linked to You:** Contact Info, User Content, Identifiers, Purchases.
- **Data Not Linked to You:** none.

### Reasoning per type

- **Email / Name, App Functionality only.** The app sends no marketing mail; the website newsletter and daily horoscope email are separate, opt-in website subscriptions. **TODO(client):** if you ever email app users for marketing, add *Developer's Advertising or Marketing* to Email Address.
- **Other User Content.** Questions, notes and moods are free text / choices the user writes into the app and stores in the account. Apple's "optional disclosure" exception does not apply because saving readings is primary functionality (all four criteria must be met). Free-text questions might contain sensitive details the user chooses to write, but the app does not ask for or process *Sensitive Info* as a category, so it is not declared separately.
- **AI interpretation.** The question, topic and cards go to our server, which calls Google Gemini to write the text. In Apple's model this is our collection used for App Functionality; Google acts as our service provider, not for tracking. The cached interpretation (without the question) expires after 7 days (`readingInterpretations`); a saved reading keeps its own copy. Apple guideline 5.1.2(i) additionally requires disclosure and explicit permission before personal data goes to a third-party AI: the app asks for it in a notice before the first interpretation (milestone 3, `app-review-notes.md`).
- **User ID, Analytics too.** RevenueCat's docs say to declare User ID when you use a custom app user id; the same id keys RevenueCat's customer history and charts, so Analytics is added in line with Purchase History. App Functionality alone would also be defensible.
- **Purchase History, App Functionality + Analytics.** RevenueCat: "All RevenueCat users must select these two options" (Analytics for the dashboard, App Functionality for receipt validation and entitlements). Linked: yes, because the app user id is our account id, which is tied to the email.
- **Device ID (push token).** Apple's Device ID examples are the advertising identifier "or other device-level ID". An Expo/APNs push token is device-level and stored with the account, so it is declared. Signed-out users get only a local notification: nothing leaves the device.
- **Time zone, language, reminder time** sent with the push token are settings needed to deliver the reminder, not one of Apple's data types; the time zone is not used as a location. Judgement call: not declared. **TODO(client):** if you prefer maximum caution, add *Other Data Types → Other Data → App Functionality*.
- **RevenueCat configuration.** This label assumes RevenueCat is configured (or at least `logIn` is called) only for signed-in users, matching "a purchase needs an account". If the app configures RevenueCat for every user at launch, RevenueCat also gets an anonymous id for signed-out users; the label stays the same (User ID, Purchase History), but **TODO(dev):** confirm.
- **Birth data (milestone 3).** Signed in, the birth date (and optional time and place) is saved in the account's astro profile, shared with the website: declare it under *Other User Content* (already ticked, App Functionality). The rising-sign calculation sends date, time and coordinates to our server only for that request (not stored: not collected); the place name goes from the phone to OpenStreetMap Nominatim for the coordinates (processed in real time, not tied to the account). **TODO(client):** name Nominatim in the privacy policy for the app as well.
- **18+ confirmation** is a yes/no flag on the account, not a data type. **Password** is stored only as a hash and is not one of Apple's data types.

## Not collected (answer "No" / leave unticked)

| Category | Why not |
|---|---|
| Health & Fitness | Nothing. Moods are free self-notes in a journal, not health data. |
| Financial Info | No payment or card data: Apple processes payments; we only get the transaction via RevenueCat (= Purchase History). |
| Location (precise and coarse) | No location permission, no location APIs. RevenueCat's Apple guidance lists Location as not required (it gets only locale and currency code). Server logs contain IP addresses for security (deleted after 14 days); they are not used to derive location. |
| Sensitive Info | Not requested (see reasoning above). |
| Contacts | No. |
| User Content → Emails or Text Messages, Photos or Videos, Audio Data, Gameplay Content, Customer Support | No. Support requests go by email outside the app. |
| Browsing History, Search History | No. |
| Identifiers → Device ID (advertising) | No IDFA, no ATT. Only the push token, declared above. |
| Usage Data (Product Interaction, Advertising Data, Other Usage Data) | No analytics SDK, no event logging. Daily-card draws saved to the journal are declared as User Content, not as product interaction. |
| Diagnostics (Crash, Performance, Other) | No crash-reporting or performance SDK. |
| Surroundings, Body | No. |
| Other Data | See the time zone judgement call above. |

## Privacy Policy URL (localized in App Store Connect)

| Language | URL |
|---|---|
| de | https://4mytarot.com/de/datenschutz/ |
| en | https://4mytarot.com/en/privacy-policy/ |
| es | https://4mytarot.com/es/privacidad/ |
| fr | https://4mytarot.com/fr/confidentialite/ |
| it | https://4mytarot.com/it/privacy/ |
| tr | https://4mytarot.com/tr/gizlilik/ |

Optional **User Privacy Choices URL**: the account deletion page of the language (e.g. https://4mytarot.com/en/delete-account/).

**TODO(client):** the website privacy policy must describe the app before submission: the app as a channel, RevenueCat (purchases, app user id), Expo push service (push token), Sign in with Apple / Google sign-in, the on-device journal, and that the AI interpretation applies to app readings too. Today it describes the website only (Stripe, GA4, OpenAI pixel, Nominatim …), which App Review compares against this label.

## Privacy manifest (separate from the label)

Done in milestone 3: `ios.privacyManifests` in `mobile/app.config.ts` declares `NSPrivacyTracking = false`, no tracking domains, the required-reason APIs of every bundled library (UserDefaults CA92.1; file timestamp C617.1, 0A2A.1, 3B52.1; system boot time 35F9.1; disk space E174.1, 85F4.1; repeated in the app manifest because Apple does not reliably read the manifests of static CocoaPods libraries) and the collected data types of the table above with the same purposes, all linked, none tracking. **TODO(dev, first build):** compare with Xcode's privacy report of the release archive (RevenueCat and Google Sign-In come as pods with their own manifests).

## Sources

- Apple, App privacy details: https://developer.apple.com/app-store/app-privacy-details/
- Apple, App Review Guidelines 5.1.2(i): https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage
- RevenueCat, Apple App Privacy: https://www.revenuecat.com/docs/platform-resources/apple-platform-resources/apple-app-privacy
- Code: `mobile/src/api/index.ts`, `mobile/src/notifications/reminder.ts`, `mobile/src/state/{auth,journal,settings}.tsx`, `src/db/schemas/readings.ts`, `src/features/reading/interpretation.ts`, `src/features/member/account.ts`, `docs/app/API.md`
