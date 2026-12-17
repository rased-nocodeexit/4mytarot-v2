# App API (iOS / Android)

The server side of the Expo apps. Everything lives in this Next.js app; the app talks to the
same origin as the website (`https://4mytarot.com`). All bodies are JSON (`Content-Type:
application/json`), all answers carry `Cache-Control: no-store` unless noted. Errors are
`{ "error": "<code>" }` with the HTTP status shown; invalid bodies are
`400 { "error": "invalid_input", "issues": [...] }`.

## Authentication

Every authenticated request sends

```
Authorization: Bearer <token>
```

- The token comes from login, verify-code or native sign-in. Keep it in secure storage
  (`expo-secure-store`). Only its SHA-256 hash is stored on the server.
- App sessions are in the `sessions` collection with `client: 'app'`, **90 days sliding**
  (renewed on use when less than 45 days are left). An expired or revoked token makes
  `/api/me` answer `{ "status": "anonymous" }` and protected endpoints `401 unauthorized`:
  then sign in again.
- With a Bearer header the session cookie is ignored completely, and nothing an app request
  does sets a cookie. App tokens are not accepted as cookies, web cookies not as bearer tokens.
- CSRF: native requests send no `Origin`; bearer requests are let through without it. A
  request that states a foreign `Origin` is always refused (`403 cross_origin`).
- Because of this, **every existing JSON endpoint works with the bearer token unchanged**:
  `GET/DELETE /api/me`, `POST /api/me/password`, `POST /api/me/age-verified`,
  `GET/POST /api/readings`, `/api/readings/[id]`, `/api/readings/interpretation`,
  `/api/journal/*`, `/api/personal/*` … (same request and response shapes as for the website).
- Exceptions: `POST /api/checkout` answers `403 in_app_purchase_only` for app requests
  (store rules: purchases in the app go through the stores, see RevenueCat below); the
  admin area never accepts app sessions.

`user` in the answers below is the website's `publicUser`:

```json
{
  "id": "6761c0ffee0000000000abcd",
  "email": "lena@example.com",
  "displayName": "Lena",
  "roles": ["user"],
  "preferredLanguage": "de",
  "ageVerified": true,
  "emailVerified": true,
  "hasPassword": true,
  "birth": { "date": null, "time": null, "place": null },
  "signs": { "sun": null, "moon": null, "rising": null }
}
```

### POST /api/app/v1/auth/login

```json
{ "email": "lena@example.com", "password": "…" }
```

`200 { "token": "…43 chars…", "user": { … } }`

Errors: `401 invalid_credentials`, `403 email_not_verified`, `403 blocked`, `429 rate_limited`
(same limits as the website: 30 attempts / 15 min per IP; 10 failures per address and IP,
50 per address). Unknown addresses take as long as known ones.

### POST /api/app/v1/auth/register

```json
{ "email": "lena@example.com", "password": "at least 8 chars", "name": "Lena", "locale": "de", "ageVerified": true }
```

`name` and `ageVerified` are optional (send `ageVerified: true` after the app's own 18+
confirmation, or call `POST /api/me/age-verified` later).

`201 { "ok": true, "verification": "code", "signupToken": "…" }`

A mail with a 6-digit code (and a website link) is sent in `locale`. **Keep `signupToken`**
until the code is entered: it binds the chosen password to this install (the website does the
same with a cookie). Errors: `409 user_exists` (verified account), `429 rate_limited`
(5 sign-ups per IP and 5 mails per address per hour). Registering an unverified address
again sends a new code and returns a new `signupToken`.

### POST /api/app/v1/auth/verify-code

```json
{ "email": "lena@example.com", "code": "123456", "signupToken": "…from register…" }
```

`200 { "token": "…", "user": { … } }` (signed in).

Without the matching `signupToken` the address is still verified and the app signed in, but
no password is set (`user.hasPassword: false`; the user can set one with "forgot password").
Errors: `400 invalid_code` (wrong, expired, or more than 5 tries for this code),
`429 rate_limited`.

### POST /api/app/v1/auth/forgot

```json
{ "email": "lena@example.com", "locale": "de" }
```

`200 { "ok": true }` always (also for unknown addresses). The reset mail links to the
website, where the new password is set; then the app signs in with it.

### POST /api/app/v1/auth/native

Native Google / Apple sign-in.

```json
{
  "provider": "apple",
  "idToken": "<identityToken from expo-apple-authentication>",
  "nonce": "<raw nonce>",
  "fullName": { "given": "Lena", "family": "Muster" },
  "locale": "de",
  "authorizationCode": "<authorizationCode from expo-apple-authentication, Apple only>"
}
```

`200 { "token": "…", "user": { … }, "created": true }` — `created` is true when the account
was made by this request (show onboarding).

- The ID token's RS256 signature is verified against the provider's keys
  (Google `https://www.googleapis.com/oauth2/v3/certs`, Apple
  `https://appleid.apple.com/auth/keys`, cached 6 h), then `iss`, `aud`, `exp` (60 s skew)
  and the nonce.
- **Nonce, Apple:** generate a random raw nonce, pass `SHA-256(raw)` as lowercase hex to
  `AppleAuthentication.signInAsync({ nonce })`, send the **raw** value here.
  **Google:** send exactly the nonce that is in the token (if you set one). `nonce` is
  optional for both.
- `fullName`: Apple gives the name to the app only on the very first sign-in; send it then.
- `authorizationCode` (optional, Apple only; send it on every Apple sign-in): after the answer
  is sent, the server exchanges it at `https://appleid.apple.com/auth/token` (client id = the
  token's audience, i.e. `APPLE_BUNDLE_ID`; client secret = ES256 JWT from `APPLE_TEAM_ID` /
  `APPLE_KEY_ID` / `APPLE_PRIVATE_KEY`) and keeps the refresh token AES-256-GCM encrypted
  (`SETTINGS_ENCRYPTION_KEY`) in `appleTokens`, only to revoke it when the account is deleted.
  The code is valid 5 minutes and single use. A failed exchange never affects the sign-in (logged
  `[apple-tokens]`). The website's Apple sign-in stores its refresh token the same way.
- Account matching is the website's: by provider subject, else by verified e-mail (the
  provider is linked to that account), else a new account (verified, no password).
- Audiences: Google tokens must be issued for `GOOGLE_IOS_CLIENT_ID`,
  `GOOGLE_ANDROID_CLIENT_ID` or `GOOGLE_CLIENT_ID` (web; use it as `webClientId` /
  server client id on Android); Apple tokens for `APPLE_BUNDLE_ID` (or `APPLE_CLIENT_ID`).

Errors: `400 { "error": "invalid_token", "reason": "bad_signature" | "bad_audience" | "bad_issuer" | "expired" | "bad_nonce" | "unknown_key" | "malformed_token" | "bad_algorithm" | … }`,
`403 email_unverified` (provider gave no verified e-mail), `403 blocked`,
`404 provider_disabled` (no client id configured), `429 rate_limited` (30 / 15 min per IP).

### POST /api/app/v1/auth/logout

Bearer required, empty body. `200 { "ok": true }` — ends only this token's session (also ok
for an already invalid token). Call `DELETE /api/app/v1/push` first if this phone should stop
getting reminders.

## Account

- `GET /api/me` →
  `{ "status": "authenticated", "user": { … }, "entitlements": { "subscription": true, "subscriptionType": "monthly" | "yearly" | "trial" | null, "singleReadings": 0, "premiumReadings": 0, "premium": true } }`
  or `{ "status": "anonymous", "user": null, "entitlements": { … all false/0 } }`.
  `premium` is true for Stripe, admin-granted **and App Store / Google Play** subscriptions.
- `DELETE /api/me` `{ "password": "…" }` (password only for accounts with `hasPassword`) →
  `200 { "ok": true, "storeSubscription": "app_store" | "play_store" | null }`. Deletes all
  personal data, every session (web and app) and every push device. Before that, best effort
  (logged, never blocking the deletion): every stored Sign in with Apple refresh token is
  revoked at `https://appleid.apple.com/auth/revoke` (`token_type_hint=refresh_token`), and with
  `REVENUECAT_SECRET_API_KEY` set the RevenueCat customer is deleted
  (`DELETE https://api.revenuecat.com/v1/subscribers/{user id}`; 404 = never bought in the app).
  The admin's "delete account" does the same. `storeSubscription`
  names a still-renewing in-app subscription: we cannot cancel it, so tell the user to cancel
  it in the App Store / Google Play settings. Errors: `400 invalid_password`, `429 rate_limited`.
- `POST /api/me/password` `{ "currentPassword", "newPassword" }` → `{ "ok": true }`: all other
  sessions end, **this app token stays valid**.

## Journal (saved readings)

The website's endpoints, shared with the app. Note, reflection and mood are the same fields
on both sides (the website shows note and reflection; mood is set in the app).

- `GET /api/readings` → `{ "readings": [SavedReading] }`, newest first. Each reading now
  carries `note`, `reflection`, `mood` and `noteUpdatedAt` (all `null` when unset; additive).
  `mood` is `calm | hopeful | curious | unsure | heavy | null`.
- `POST /api/readings` `{ topic, subtopic?, question?, layout, cards: [{ cardId, reversed, position }], interpretationId?, note?, mood?, createdAt? }`
  → `201 { "id": "…" }`. `note`, `mood` and `createdAt` (ISO time the reading was drawn) are
  for readings the app kept on the device while signed out and uploads after sign-in;
  `createdAt` is used only if it lies within the last five years and not in the future.
- `PATCH /api/readings/{id}` `{ note?, reflection?, mood? }` (at least one; `null` / `""`
  clears a text, `null` clears the mood; texts ≤ 2,000 chars) →
  `{ note, reflection, mood, noteUpdatedAt }`. `404 not_found` for readings of other accounts.
- `DELETE /api/readings/{id}` → `{ "ok": true }`.

## Content (offline data)

### GET /api/app/v1/content/{lang}

`lang` = `de | en | es | it | fr | tr`. Public, no token. Cached on the server (rebuilt daily
and on deploy), `Cache-Control: public, max-age=3600`, `ETag: "<version>"`; send
`If-None-Match` to get `304` when unchanged. Unknown language: `404 unknown_language`.

```json
{
  "version": "1fe66468b20db1ab",
  "schema": 1,
  "lang": "tr",
  "cards": [
    {
      "id": 16,
      "key": "major-16-tower",
      "name": "Kule",
      "arcana": "major",
      "suit": null,
      "number": 16,
      "image": "/cards/major-16-tower.jpg",
      "keywords": { "upright": ["ani değişim", "yıkım"], "reversed": ["Ertelenen değişim", "Direnç"] },
      "meaning": { "upright": "…", "reversed": "…" },
      "yesNo": "no",
      "love": "…",
      "career": "…",
      "advice": "…"
    }
  ],
  "spreads": [
    {
      "id": "decisionMirror",
      "name": "Karar Aynası",
      "description": "…",
      "cardCount": 3,
      "access": "premium",
      "subscriptionOnly": true,
      "categories": ["decision", "career"],
      "positions": [{ "id": "chance", "label": "Fırsat", "description": "Bu adımın LEHİNE ne var?" }]
    }
  ]
}
```

- 78 cards, ids 0–21 major, then ace…king of wands (22–35), cups (36–49), swords (50–63),
  pentacles (64–77). Minor `number`: 1 ace … 10, 11 page, 12 knight, 13 queen, 14 king.
- `image` is a site path (512×768 JPEG, 2:3): prefix the site origin, or ship the files.
- Texts are variant 0 of the card tables; `yesNo`, `love`, `career`, `advice` are left out
  where a language has no text (today every card has them).
- `spreads` are the reading tool's 13 layouts in the tool's order. `access` is
  `free | premium`; `subscriptionOnly: true` marks premium spreads a single-reading credit
  does not open (Decision Mirror).
- `version` is a hash of the content; `schema` changes only if the shape changes.
- Snapshot for offline use: `npm run app:content` writes the same JSON to
  `mobile/assets/content/<lang>.json` (built by `scripts/app/export-content.ts` from
  `src/features/app/content.ts`). Re-run and commit after card or spread text changes.

## Push notifications

### POST /api/app/v1/push

Bearer required.

```json
{
  "expoPushToken": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "platform": "ios",
  "locale": "de",
  "timeZone": "Europe/Zurich",
  "dailyCardTime": "08:00"
}
```

`200 { "ok": true }`. Upsert by token: call it on every app start and whenever the reminder
time, language or zone changes. `dailyCardTime` is local `HH:MM` (24 h) or `null` for no
reminder; `timeZone` an IANA name (`Intl.DateTimeFormat().resolvedOptions().timeZone`).
A token registered by another account moves to this one. At most 10 devices per account
(the least recently registered go). Errors: `400 invalid_input` (bad token format, unknown
zone, bad time), `401 unauthorized` (no bearer token), `429 rate_limited` (30 / h).

### DELETE /api/app/v1/push

Bearer required. `{ "expoPushToken": "ExponentPushToken[…]" }` → `200 { "ok": true }`.

### Daily-card reminder

Cron job `send-daily-card-push` (`deploy/cron.d-4mytarot`, every 5 minutes, UTC server
clock). A device is due when its local time (its `timeZone`) has reached `dailyCardTime`
within the last 30 minutes and it got no reminder on that local day. So the reminder
normally arrives at the first 5-minute tick at or after the chosen time (at most ~5 minutes
late); a missed tick (deploy, restart) is caught up by the next one; it never reaches back
across local midnight. Sent through the Expo Push API in batches of 100:

```json
{ "to": "ExponentPushToken[…]", "title": "Deine Tageskarte", "body": "Nimm dir einen Moment und zieh deine Karte für heute.", "data": { "url": "4mytarot://daily-card" }, "sound": "default" }
```

Title/body follow the device `locale`. No Android `channelId` is set (Expo's default channel).
Tokens answered with `DeviceNotRegistered` are deleted. Push receipts are not polled.

## In-app purchases (RevenueCat)

- The app configures RevenueCat and calls `Purchases.logIn(user.id)` right after sign-in, so
  RevenueCat's **app user id is our user id** (24-char hex). Purchases made before sign-in
  are matched through RevenueCat aliases/transfers.
- Product ids: `premium_monthly` and `premium_yearly` are known (Play: subscription id with
  any base plan, e.g. `premium_yearly:annual`). Others are mapped by
  `REVENUECAT_PRODUCT_TIERS` or, failing that, by name (`year`/`annual` → yearly, else monthly).
- After a purchase, the app re-reads `GET /api/me`: once the webhook has arrived (seconds)
  `entitlements.premium` is true. Store subscriptions show the website's subscription card but
  no Stripe "manage" button.

### POST /api/app/v1/billing/revenuecat (server to server)

RevenueCat → Integrations → Webhooks: URL `https://4mytarot.com/api/app/v1/billing/revenuecat`,
Authorization header = the value of `REVENUECAT_WEBHOOK_SECRET` (compared byte for byte,
constant time). Unset secret → `404`; wrong header → `401`; bad payload → `400`; applied or
deliberately ignored → `200 { "ok": true, "outcome": "applied" | "duplicate" | "stale" | "ignored", "reason"? }`;
`500` makes RevenueCat retry.

Mapping onto the `subscriptions` mirror (one row per store subscription,
`stripeSubscriptionId = rc_<app_store|play_store>_<original_transaction_id>`,
`source: 'app_store' | 'play_store'`, `stripeProductId` = the Stripe product of the same tier
so entitlements, admin and the yearly check treat it like a Stripe subscription):

| Event | Effect |
|---|---|
| `INITIAL_PURCHASE`, `RENEWAL`, `UNCANCELLATION`, `SUBSCRIPTION_EXTENDED`, `TEMPORARY_ENTITLEMENT_GRANT` | `active` (`trialing` + type `trial` for `period_type: TRIAL`), period from `purchased_at_ms` to `expiration_at_ms`, `cancelAtPeriodEnd: false` |
| `CANCELLATION` | auto-renew off: `cancelAtPeriodEnd: true`, access to the period end; `cancel_reason: CUSTOMER_SUPPORT` (refund): `canceled` at once |
| `EXPIRATION` | `canceled` |
| `BILLING_ISSUE` | `billingIssue: true`, period end = `expiration_at_ms` (grace period); never `past_due` |
| `PRODUCT_CHANGE` | only notes `pendingProductId`; the following `RENEWAL` switches the tier |
| `TRANSFER` | the store rows of `transferred_from` accounts move to the first existing `transferred_to` account |
| `SUBSCRIBER_ALIAS`, `TEST`, other stores (Stripe, promotional), other types | ignored (200) |

Idempotent by event id (`revenuecatEvents`, kept 90 days); events older than the newest one
applied to a row are skipped (`stale`); events for unknown or deleted accounts are ignored.
Sandbox events (TestFlight, App Review) grant access too and are marked
`storeEnvironment: 'SANDBOX'`. Stripe-only code (subscription sync, nightly reconciler, admin
and account-deletion cancellation, billing portal) never touches these rows. An admin
"cancel" ends a store row locally only; the next renewal event grants access again (store
subscriptions are cancelled by the subscriber in the store).

## Environment variables

| Variable | Needed for |
|---|---|
| `GOOGLE_IOS_CLIENT_ID`, `GOOGLE_ANDROID_CLIENT_ID` (+ existing `GOOGLE_CLIENT_ID`) | native Google sign-in |
| `APPLE_BUNDLE_ID` (+ existing `APPLE_CLIENT_ID`) | native Apple sign-in |
| `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `SETTINGS_ENCRYPTION_KEY` | Apple token exchange and revocation on account deletion (without them sign-in works, nothing is stored or revoked) |
| `REVENUECAT_SECRET_API_KEY` | optional: delete the RevenueCat customer with the account |
| `REVENUECAT_WEBHOOK_SECRET` | RevenueCat webhook (unset = off) |
| `REVENUECAT_PRODUCT_TIERS` | optional, extra store product ids: `id=monthly,id=yearly` |
| `EXPO_ACCESS_TOKEN` | optional, only with Expo enhanced push security |

Also listed in `.env.example` and `docs/OPERATIONS.md`. After deploying run `npm run db:indexes`
(new collections `pushDevices`, `revenuecatEvents`, `appleTokens`).
