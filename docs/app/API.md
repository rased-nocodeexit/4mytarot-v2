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
website's reset page (`/{lang}/passwort-zuruecksetzen/?token=…` …), which the app claims
(universal links): with the app installed the link opens its reset screen
(`POST /api/app/v1/auth/reset`), otherwise the website's form as before.

### POST /api/app/v1/auth/reset

```json
{ "token": "<the ?token= of the reset link>", "password": "ein-neues-Passwort" }
```

The new password of a reset link opened in the app. Same rules as the website's form
(`POST /api/auth/reset`, shared `resetPasswordWithToken`): the token is single-use and valid for
an hour, the password needs 8+ characters, every session of the account ends, a working link
counts as proof of the address. Answers like the sign-in: `200 { "token", "user" }` (a new bearer
session). Errors: `400 invalid_token` (unknown, used or expired link), `400 invalid_input`
(password too short), `403 blocked` (password set, no session), `403 cross_origin` for a stated
foreign Origin, `429 rate_limited` (20 tries per hour and address). The token only ever travels in
this body over HTTPS; the server never logs it. No bearer is sent.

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
      "image": "/cards/rws/major-16-tower.jpg",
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
- Milestone 4 adds `spreads[].detail/diagram/board`, `newYearSpread`, `spreadsCopy` and `reading`
  (topics, subtopics, perspectives, step texts): see "Milestone 4" below.
- Snapshot for offline use: `npm run app:content` writes the same JSON to
  `mobile/assets/content/<lang>.json` (built by `scripts/app/export-content.ts` from
  `src/features/app/content.ts`). Re-run and commit after card or spread text changes.

## Astrology, moon, tools, lexicon, insights (milestone 3)

All public endpoints below need no token, answer unknown languages with
`404 { "error": "unknown_language" }` and bad query values with `400 { "error": "invalid_input", … }`.
`lang` is `de | en | es | it | fr | tr`; signs are the English keys
`aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces`.
Every text comes from the website's own data (nothing is written for the app). Dates are Zurich
days `YYYY-MM-DD`; instants are ISO strings in UTC (the website shows them in Europe/Zurich time).
Texts are plain strings: render them as text, never as HTML.

### GET /api/app/v1/horoscope/{lang}/{sign}?period=day|tomorrow|week|month|year[&area=love|career|finance|health]

`period` defaults to `day`. `&year=YYYY` is allowed with `period=year` only; `&area=` with `period=day`
(or no period) only (see "Life areas" below); otherwise `400 invalid_input` with `field` `period`, `year` or `area`. Unknown sign:
`404 unknown_sign`; a period the language has no text for (e.g. `year=2030`): `404 not_available`.
`Cache-Control: public, max-age=300` (day, tomorrow, week), `900` (month), `3600` (year); the
server cache follows the pages (the day flips at midnight Europe/Zurich for everybody).

| period | days (`from`–`to`) | text source (same as the website page) |
|---|---|---|
| `day` | today (Zurich) | the generated text of the day (AI from the computed sky, Mongo `horoscopeTexts`, nightly job) while it exists and the admin switch for the language is on, else the static day text |
| `tomorrow` | today + 1 | tomorrow's generated text, else `source: "pending"` with `note` and no sections (the website shows the same note) |
| `week` | Monday–Sunday of this week | the week's generated text, else the static week text |
| `month` | the shown issue's month | the written monthly issue: the current Zurich month's, else the newest earlier one, before the first issue the first one (`note` then says "published early" / "this is the … issue") |
| `year` | 1 Jan–31 Dec | the written yearly texts and the computed key periods. Default year: the current one if written, else the next written one (today: 2027), else the newest |

```json
{
  "lang": "tr",
  "sign": "aries",
  "signName": "Koç",
  "period": "day",
  "from": "2026-12-17",
  "to": "2026-12-17",
  "title": "Koç burcu günlük yorumu, 17 Aralık 2026",
  "source": "generated",
  "sections": [
    { "key": "overview", "title": "Günün enerjisi", "paragraphs": ["…"] },
    { "key": "love", "title": "Aşk", "paragraphs": ["…"] }
  ],
  "note": null,
  "method": ["Gökyüzü verileri astronomik olarak hesaplanır; …"],
  "sky": { "title": "Bugünün gökyüzü", "lines": ["Ay Balık burcunda (12. ev: …), 15:34 itibarıyla Koç burcunda (1. ev: …)", "Ay evresi: büyüyen şişkin ay (%52 aydınlık)"], "note": "Orta Avrupa saatine göre hesaplandı; …" },
  "moon": {
    "kind": "day", "title": "Bugün Ay", "sign": "pisces", "signName": "Balık",
    "phase": "firstQuarter", "phaseLabel": "ilk dördün", "phaseMeaning": "…", "aspect": "minor",
    "lines": ["Bugün Ay Balık burcunda. Ay evresi: ilk dördün", "Ay, Koç ile yalnızca hafif bir açı yapıyor. …"]
  },
  "card": { "title": "Koç için günün tarot kartı", "id": 32, "name": "Asaların Prensi", "text": "Maceraya atıl, keşfet.", "advice": "…" },
  "keyDays": null,
  "keyPeriods": null,
  "issue": null,
  "updatedAt": "2026-12-17T04:12:09.000Z"
}
```

- `source`: `generated` | `static` | `written` (month, year) | `pending` (tomorrow not written yet).
- `sections[].key` (for icons): generated `overview love career money wellbeing tip`; static day
  `theme challenges opportunities focus advice`; static week `overview opportunities challenges advice`;
  month `overview love career wellbeing`; year `summary love career firstHalf secondHalf`.
  Empty sections are left out; `title` is the website's heading in the language.
- `sky` only for generated texts (the computed sky the text was written from).
- `moon` and `card` for `day` (`moon.kind: "day"`) and `week` (`moon.kind: "week"`,
  `runs: [{ sign, signName, from, to, phase, phaseLabel }]`), as on the pages; not for tomorrow.
  The card is drawn deterministically per sign and period.
- Month: `keyDays: { title, intro, items: [{ date, title, text }] }`, `issue: { year, month }`.
- Year: `keyPeriods: { title, intro, columns: { when, what, forYou }, items: [{ start, when, what, forYou, strong }] }`
  (`when` is already formatted in the language; `strong` = highlight), `issue: { year, month: null }`.
- `area` / `areaName`: the life area and its name in the language for an area horoscope, else `null`.
- Premium members' personal horoscopes stay on `/api/personal/*` and `/api/app/v1/personal/*` (bearer).

**Life areas** (`?area=love|career|finance|health`, the website's `/horoscopes/<area>/<sign>` page,
route key `lifeAreaHoroscope`). The website has exactly one page per area and sign, so there is no other
period: `period: "day"`, `from` = `to` = today; `title` is the page's h1 ("Widder – Liebe").

| part | source (same as the page) |
|---|---|
| first section | the area's section of today's generated daily text (love → `love`, career → `career`, finance → `money`, health → `wellbeing`; `source: "generated"`, `updatedAt` set) while it exists; else the static area text of the sign, theme and current energy as two paragraphs (`key: "theme"`, titled with the area name, `source: "static"`) |
| `opportunities`, `challenges`, `advice` | always the static area text of the sign (@core/data/lifeAreaHoroscopeTexts) |
| `moon` | this week's Moon (`kind: "week"`) |
| `card` | the card of the week, its text read for the area (love: love context, career/finance: career context, health: spiritual context) |

`method`, `sky`, `keyDays`, `keyPeriods`, `issue` are empty, as on the page. Cached like `day`.

```
GET /api/app/v1/horoscope/de/aries?area=love
→ { "period": "day", "area": "love", "areaName": "Liebe", "title": "Widder – Liebe", "source": "static",
    "sections": [{ "key": "theme", "title": "Liebe", "paragraphs": ["…", "…"] }, { "key": "opportunities", … }, …],
    "moon": { "kind": "week", … }, "card": { "title": "Tarotkarte der Woche für Widder", … }, … }
```

### GET /api/app/v1/signs/{lang}

Public, cached, `ETag: "<version>"` (send `If-None-Match` → `304`), `max-age=3600`.

```json
{
  "version": "0ca7f1d3b4aa4b04",
  "schema": 1,
  "lang": "tr",
  "western": [{
    "key": "aries", "name": "Koç", "symbol": "♈", "dates": { "from": "03-21", "to": "04-19" },
    "element": { "key": "fire", "name": "Ateş" }, "modality": { "key": "cardinal", "name": "Kardinal" },
    "ruler": { "key": "mars", "name": "Mars", "symbol": "♂" },
    "summary": "Zodyağın cesur öncüsü",
    "profile": { "personality": "…", "strengths": "…", "challenges": "…", "love": "…", "career": "…", "compatibility": "…" },
    "compatibility": { "best": ["leo", "sagittarius"], "good": ["gemini", "aquarius"], "challenging": ["cancer", "capricorn"] }
  }],
  "chinese": [{
    "key": "rat", "name": "Fare", "emoji": "🐀", "element": { "key": "water", "name": "Su" },
    "yinYang": { "key": "yang", "name": "Yang" }, "personality": "…",
    "luckyNumbers": [2, 3], "luckyColors": [{ "key": "blue", "name": "Mavi" }],
    "compatible": ["dragon", "monkey", "ox"], "incompatible": ["horse", "goat", "rabbit"]
  }],
  "chineseYears": [{ "year": 2027, "sign": "goat", "element": "fire", "yinYang": "yin", "start": "2027-02-06", "end": "2028-01-25" }],
  "labels": { "personality": "…", "strengths": "…", "challenges": "…", "love": "…", "career": "…", "best": "…", "good": "…", "challenging": "…", "element": "…", "modality": "…", "ruler": "…" }
}
```

`dates` are the usual sun-sign dates (`MM-DD`, inclusive; Capricorn runs `12-22`–`01-19`). A
person's Chinese animal: the row of `chineseYears` (1930–2031) with `start ≤ birth date ≤ end`
(the year starts at the Chinese New Year, not on 1 January). The website's long sign essays
(`content/pages/<lang>/zodiac-<sign>.md`) are not part of this bundle: `GET /api/app/v1/signs/{lang}/{sign}` (milestone 4).

### GET /api/app/v1/astro/ascendant

`?date=1990-06-15&time=14:30&tz=Europe/Zurich&lat=47.3769&lon=8.5417&lang=tr`

`date` YYYY-MM-DD (1800–2200), `time` local HH:MM at the birth place, `tz` IANA zone of the
birth place (historical summer time is applied), `lat` −90…90, `lon` −180…180, `lang` optional
(adds names and the website's interpretation text). Public; `Cache-Control: public, max-age=86400`.

```json
{
  "ascendant": { "sign": "libra", "name": "Terazi", "degree": 7.1, "text": "Yükselen Terazi ile …" },
  "sun": { "sign": "gemini", "name": "İkizler" },
  "moon": { "sign": "pisces", "name": "Balık", "nearBoundary": false },
  "chinese": { "sign": "horse", "year": 1990 },
  "utc": { "date": "1990-06-15", "time": "12:30", "offsetMinutes": 120, "offset": "UTC+02:00" },
  "zoneMismatch": false
}
```

- Same computation as the website's ascendant calculator (`src/features/ascendant/logic.ts`).
- `moon.nearBoundary: true` → the Moon was close to a sign change; with `lang` a `moon.note`
  explains it. `zoneMismatch: true` → the zone is > 3 h from the place's solar time (probably the
  wrong zone); with `lang` a `zoneMismatchNote` says so. `chinese` is null outside 1930–2031.
- Errors: `400 invalid_input` (with zod `issues`), `422 not_computable` (e.g. polar latitudes).
- **Places:** the server has no place list or geocoder. The website geocodes the typed place in
  the browser with OpenStreetMap Nominatim (`nominatim.openstreetmap.org/search?format=json&q=…&limit=1`,
  `src/core/utils/ascendantCalculator.ts`) and lets the user choose the time zone. Do the same on
  the phone (Nominatim per its usage policy, or the OS geocoder via `expo-location`), then send
  `lat`/`lon` and the chosen zone. There is no `astro/places` endpoint.

### GET /api/app/v1/moon/{lang}?year=YYYY&month=M

Without `year` and `month`: the current Zurich month. Years 2024–2035 (the website's calendar);
outside, or only one of the two given: `400 { "error": "invalid_input", "range": { "min": "2024-01", "max": "2035-12" } }`.
Public, `max-age=3600`.

```json
{
  "lang": "de", "year": 2027, "month": 3, "monthName": "März", "timeZone": "Europe/Zurich",
  "timeNote": "Alle Zeiten in Schweizer Zeit (MEZ/MESZ), astronomisch berechnet.",
  "days": [{
    "date": "2027-03-01", "phase": "waningCrescent", "phaseName": "Abnehmende Sichel",
    "illumination": 38, "elongation": 283.6, "sign": "sagittarius", "signName": "Schütze",
    "quarter": null,
    "ingress": { "sign": "capricorn", "signName": "Steinbock", "time": "2027-03-01T22:35:23.767Z" },
    "void": { "start": "2027-03-01T16:19:05.105Z", "end": "2027-03-01T22:35:23.767Z" }
  }],
  "mainPhases": [{ "phase": "newMoon", "time": "2027-03-08T09:30:07.391Z", "sign": "pisces", "title": "Neumond im Zeichen Fische", "text": "…", "question": "…" }],
  "voids": [{ "start": "…", "end": "…", "sign": "capricorn" }],
  "retrogrades": [{ "planet": "mercury", "planetName": "Merkur", "note": "…", "start": { "time": "2027-02-09T…Z", "sign": "…", "degree": 0 }, "end": { "time": "2027-03-03T…Z", "sign": "…", "degree": 0 } }],
  "labels": { "phase": "…", "sign": "…", "illumination": "…", "enters": "…", "voidFrom": "…", "voidTitle": "…", "voidText": "…", "question": "…", "retrograde": "…", "direct": "…" },
  "phases": { "newMoon": { "name": "Neumond", "text": "…", "question": "…" } },
  "range": { "min": "2024-01", "max": "2035-12" }
}
```

- `phase`: `newMoon waxingCrescent firstQuarter waxingGibbous fullMoon waningGibbous lastQuarter waningCrescent`
  (at 12:00 Zurich; on a day with an exact main phase that phase, see `quarter`). `sign` is the
  sign at 00:00 Zurich; `ingress` a sign change during the day. `elongation` (0 = new, 180 = full)
  draws the disc. `void` = void-of-course Moon starting that day (it may end on a later day).
- `retrogrades`: planets retrograde at some time during the month (start = retrograde station,
  end = direct station; either can lie outside the month).

### GET /api/app/v1/tools/{lang}

The offline data of the yes/no, love, birth-card and year-card tools: one cacheable JSON per
language, like `content/{lang}` (`ETag`/`304`, `max-age=3600`, `version` = content hash,
`schema: 1`). Snapshot: `npm run app:tools` writes `mobile/assets/content/tools-<lang>.json`
(`scripts/app/export-tools.ts`, from `src/features/app/tools.ts`); re-run and commit after text
changes.

```json
{
  "version": "fc7835a191673383", "schema": 1, "lang": "tr",
  "names": ["Deli", "Büyücü", "…78 names, index = card id"],
  "yesNo": {
    "labels": { "yes": "Evet", "no": "Hayır", "maybe": "Belki", "heading": "Evet mi hayır mı?" },
    "copy": { "questionPlaceholder": "…", "draw": "…", "again": "…", "yourCard": "…", "reversedTitle": "…", "reversedText": "…", "limitsTitle": "…", "limitsText": "…" },
    "cards": [{ "id": 16, "answer": "no", "text": "Evet/hayır sorusunda Kule hayıra yakındır: …" }]
  },
  "love": {
    "copy": { "prompt": "…", "one": "…", "three": "…", "again": "…", "single": "…", "positions": ["…", "…", "…"], "reflect": "…", "questions": ["…", "…", "…"], "singleQuestion": "…", "limitsTitle": "…", "limitsText": "…" },
    "cards": [{ "id": 6, "texts": ["variant 1", "variant 2", "…"] }]
  },
  "birthCard": {
    "yearMin": 1900,
    "copy": { "form": { "day": "…", "month": "…", "year": "…", "submit": "…" }, "result": { "overline": "…", "personality": "…", "soul": "…", "both": "…", "middle": "…", "calc": "…", "again": "…" }, "how": ["…"] },
    "cards": [{ "id": 4, "text": "…" }]
  },
  "yearCard": {
    "copy": { "form": { "…": "…" }, "result": "{year} yıl kartın", "again": "…", "universalTitle": "{year} yılının kartı: {card}", "universalText": "…{year}…{card}…", "how": ["…"] },
    "cards": [{ "id": 10, "theme": "…" }]
  }
}
```

- `yesNo.cards`: 78, index = card id. The website draws one card, **upright only**, uniformly at
  random from 78. `love.cards`: 78; draw 1 or 3 distinct cards (upright), show one random variant
  of `texts`, positions/questions from `copy` (three cards: you, the connection, a next step).
- `birthCard.cards`, `yearCard.cards`: 22 (Major Arcana ids 0–21). `{year}` / `{card}` in the
  year-card copy are placeholders to fill in.
- **Birth cards** (`src/core/utils/birthCard.ts`): `n = day + month + birthYear`; while `n > 22`
  replace `n` by its digit sum. `n` is the personality number (22 → card 0, The Fool; else card
  `n`). Then keep taking digit sums while `n > 9`: the last number is the soul card. Path of
  three numbers (only 19 → 10 → 1): the middle card is The Wheel of Fortune (10). One number
  (1–9): personality and soul card are the same (`copy.result.both`). The website offers birth
  years 1900 … current year and rejects impossible dates (29 Feb outside leap years).
  Test vectors: 14.3.1985 → 2002 → 4 (4/4); 6.5.1969 → 1980 → 18 → 9; 1.1.1997 → 1999 → 28 → 10 → 1
  (10/1); 1.1.1988 → 1990 → 19 → 10 → 1 (19, middle 10, soul 1); 1.1.1991 → 1993 → 22 → 4 (The Fool, soul 4).
- **Year card** (`src/core/utils/yearCard.ts`): `n = day + month + yearInQuestion`; while
  `n > 22` digit sum; 22 → card 0. The birthday is checked against a leap year (29 Feb is valid
  in every year). Default year: the coming year from October on, else the current one. The
  year's own card ("universal") = digit sum of the year alone, same rule.
  Test vectors: 14.3. in 2027 → 2044 → 10; 29.2. in 2027 → 2058 → 15; 1.1. in 1991 → 1993 → 22 → 0.

### GET /api/app/v1/lexicon/{lang}/{cardId}

`cardId` 0–77 (else `404 unknown_card`). One card's long lexicon text as the website's lexicon
page builds it, for an offline-first card lexicon: the short data (name, keywords, short
meanings, love/career/advice) is already in `content/{lang}`; fetch this on opening a card and
keep it. Public, cached (refreshed with lexicon edits), `ETag`/`304`, `max-age=3600`.

```json
{
  "version": "…", "schema": 1, "lang": "de", "cardId": 0, "key": "major-00-fool",
  "name": "Der Narr", "otherNames": "Auf Englisch: The Fool.",
  "arcana": "major", "suit": null, "image": "/cards/major-00-fool.jpg", "element": "…",
  "yesNo": { "answer": "yes", "label": "Ja" },
  "keywords": { "upright": ["…"], "reversed": ["…"] },
  "sections": [{ "id": "upright", "heading": "Der Narr aufrecht – Bedeutung", "paragraphs": ["…", "…"] }],
  "feelings": { "heading": "…", "upright": "…", "reversed": "…" },
  "layers": {
    "core": { "title": "Kernbedeutung", "text": "…" },
    "reflection": { "title": "Reflexion", "text": "…" },
    "questions": { "title": "Typische Fragen", "items": ["…"] },
    "delimitation": { "title": "Abgrenzung", "text": "…" }
  },
  "deepDive": {
    "title": "Der Narr – Tarot Bedeutung",
    "blocks": [
      { "type": "heading", "level": 2, "text": "…" },
      { "type": "paragraph", "text": "…" },
      { "type": "list", "ordered": false, "items": ["…"] }
    ]
  },
  "path": "/de/…/<slug>/"
}
```

- `sections[].id`: `upright reversed love career spirituality advice yesno` (empty ones left out).
- `feelings`, `layers`, `deepDive` can be null: `layers` needs a published lexicon row
  (database), `deepDive` a long-form file (`content/cards/<lang>/<card>.md`: de/en/es/it 78 cards,
  fr 76, tr 11 today). Empty layers are left out; outside German, layers still in German are hidden
  (as on the website). `path` is null without a lexicon row.
- `deepDive.blocks` are plain text: links keep only their label, bold/italic markers are removed,
  `\n` inside a paragraph is a line break. Includes the FAQ of the deep dive as headings and paragraphs.

### GET /api/app/v1/insights?month=YYYY-MM&lang=de

Bearer required (`401 unauthorized` without or with an invalid token). Personal statistics of the
signed-in member's own saved readings (`/api/readings`) and daily cards
(`/api/journal/daily-card`) for one Zurich month (default: the current one). `lang` is optional and
adds card names. `400 invalid_input` for a bad month/lang, `429 rate_limited` (120 / h),
`Cache-Control: no-store`. **Free for every signed-in member** (the journal's mirror
`/api/journal/mirror` keeps its premium gate; whether insights become premium is still an open
client decision — the endpoint has no gate today).

```json
{
  "month": "2026-12",
  "months": ["2026-12", "2026-11", "2026-10"],
  "readings": 5, "dailyCards": 0, "totalCards": 19, "activeDays": 5,
  "topCards": [{ "cardId": 6, "count": 2, "reversed": 0, "name": "Die Liebenden" }],
  "recurringCards": [{ "cardId": 6, "count": 2, "reversed": 0, "name": "Die Liebenden" }],
  "suits": { "major": 8, "wands": 1, "cups": 7, "swords": 2, "pentacles": 1 },
  "majorShare": 0.421, "reversedShare": 0.316,
  "topics": [{ "topic": "Tarot Liebe online – persönliche Deutungen", "count": 2 }],
  "layouts": [{ "layout": "basic", "count": 2 }, { "layout": "celticCross", "count": 1 }],
  "streak": { "current": 0, "best": 3, "drawnToday": false },
  "allTime": { "readings": 31, "dailyCards": 0, "totalCards": 120, "topCards": [{ "cardId": 18, "count": 6, "reversed": 2 }] }
}
```

- Cards of readings and daily cards count together; `topCards` = 5 most frequent (ties by id),
  `recurringCards` = every card drawn at least twice this month. Shares are 0–1, 3 decimals.
- `topics` are the readings' `topic` as stored: free text from the website's topic picker,
  older readings carry v1's localized labels, so show them as they are. `layouts` are the
  spread ids of `content/{lang}.spreads`.
- `streak` is the daily-card streak today over all time (same as `/api/journal/*`). `months`:
  months with data plus the current one, newest first (max 24).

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
| `APPLE_TEAM_ID` + `APPLE_BUNDLE_ID` | universal links: `/.well-known/apple-app-site-association` (unset = 404) |
| `ANDROID_PACKAGE`, `ANDROID_CERT_SHA256` | Android App Links: `/.well-known/assetlinks.json` (fingerprints comma separated; unset = 404) |

Also listed in `.env.example` and `docs/OPERATIONS.md`. After deploying run `npm run db:indexes`
(new collections `pushDevices`, `revenuecatEvents`, `appleTokens`).

## Universal links and Android App Links (milestone 5)

Website pages the app has a screen for open the app when it is installed: the home page, daily
card, reading, spreads (and each spread page), tools, lexicon (and each card), guide, card
meanings, combinations, blog, horoscopes (every sign and period), signs, Chinese horoscope and
animals, moon signs, moon calendar, full moon, retrogrades, ascendant, astro profile,
compatibility, journal, my area, profile, contact, the legal pages and the account deletion page,
shared analyses (below the astro profile and compatibility folders) and the password reset page
(the link of the reset mail), in all six languages. Everything else (prices and checkout, login,
partner area and its set-password link, admin) stays in the browser.

- iOS opens universal links only when they are tapped (mail, Messages, Notes, another app); a
  link typed or pasted into Safari's address bar, or opened from the same domain's pages, loads
  the website. Android verified App Links open the app from the browser too.
- Reset links: the mail links to `/{lang}/<reset page>/?token=…` (`resetMailPath`,
  src/server/auth/linkToken.ts). The app takes the token from the URL into memory and never into a
  route; in a browser the proxy moves it into the httpOnly link cookie via `/api/auth/link/` before
  any HTML (unchanged). Mails sent before this change link to `/api/auth/link/` and keep opening
  the website.

- The table is `APP_LINK_ROUTES` in `src/features/app/universalLinks.ts`; the app keeps a copy with
  every language's path in `mobile/src/lib/webRoutes.json` (`npm run app:web-routes`; a test fails
  when they differ). After changing a slug in `src/routes/paths.ts`, regenerate it and ship an app
  update (OTA is enough for the app side; Android's intent filters need a store build).
- `GET /.well-known/apple-app-site-association` → `{ applinks: { details: [{ appIDs, components }] }, webcredentials }`
  with `APPLE_TEAM_ID.APPLE_BUNDLE_ID`; `GET /.well-known/assetlinks.json` → the Digital Asset Links
  statement for `ANDROID_PACKAGE` and `ANDROID_CERT_SHA256`. Both `application/json`, no redirect,
  404 while their variables are unset.

### GET /api/app/v1/link?url={website URL}

The app screen of a page below a claimed folder (a lexicon card, a sign, an article; slugs live in
the database), after the site's own redirects (old slugs, stored 301s, missing slash), as the
proxy would answer a browser:

```json
{ "url": "https://4mytarot.com/fr/lexique/quatre-d-epees-tarot-lexikon/", "lang": "fr", "app": { "screen": "lexicon", "cardId": 53 } }
```

`app` is an `AppTarget` (see Long-form blocks) or `null` when the app has no screen (the app then
opens `url` in the browser). 400 `invalid` for other hosts. Public, cached 10 minutes. Shared
analyses answer `{ "screen": "sharedAstro", "shareId" }` and `{ "screen": "sharedCompatibility",
"shareId" }` (the app also recognises those URLs without asking). The app treats any failure here
(offline, timeout, a server without this endpoint: 404) as "no answer" and opens the claimed
folder's own screen.

### Share links: POST / DELETE /api/share (bearer) and GET /api/app/v1/share/{kind}/{shareId}

The website's endpoint, unchanged, works with the app's bearer token: `requireUser()` reads the
bearer, and `assertSameOrigin` lets bearer requests without Origin pass while cookie requests
still need this site's Origin (and a stated foreign Origin is refused either way; server tests in
src/features/app/shareRoutes.test.ts).

- `POST { kind: "compatibility", id, lang }` (a saved East-West analysis) or
  `POST { kind: "astroChart", sunSign, moonSign, risingSign|null, lang }` (the stored premium
  analysis of that sign combination and language) → `200 { "url": "https://4mytarot.com/de/kompatibilitaet-analyse/<shareId>/" }`.
  The id is created on first use and stays until withdrawn. `404 not_found` when it is not the
  user's analysis, `401`, `403 origin_required | cross_origin`.
- `DELETE` (same body) → `{ ok: true }`: the link is withdrawn; sharing again makes a new id.

`GET /api/app/v1/share/astro/<shareId>?lang=de` and `/api/app/v1/share/compatibility/<shareId>?lang=de`
(public, like the pages; `Cache-Control: private, no-store` so a withdrawn link stops at once):

```json
{ "kind": "astroChart", "shareId": "…", "url": "https://4mytarot.com/en/astro-profile/…/", "textLang": "en",
  "createdAt": "…", "sun": { "sign": "aries", "name": "Widder" }, "moon": { … }, "rising": { … } | null,
  "analysis": { "personality": "…", "strengths": [{ "title", "description" }],
                "weaknesses": [{ "title", "description", "growth" }], "relationships": "…", "career": "…" } }
```

```json
{ "kind": "compatibility", "shareId": "…", "url": "…", "createdAt": "…", "combined": 68,
  "people": [{ "label": "Lena", "sun": { "sign", "name" }, "moon": { … } | null, "chinese": { "sign", "name" } }, { … }],
  "systems": [{ "key": "western" | "moon" | "chinese", "title": "Western Sun Signs", "score": 78,
                "pair": "Aries × Libra", "label": "Harmonious Connection" | null, "detail": "…" | null }] }
```

Exactly what the public pages show (src/features/app/share.ts): sign names and labels in `lang`,
the astro text in the language it was written in (`textLang`), never birth dates or times. The
moon system is left out when a moon sign or its score is missing. `404 not_found` for an unknown
kind, a malformed id, an unknown id or a withdrawn link (links do not expire otherwise, as on the
website).

## Milestone 4: feature parity with the website

Everything below follows the rules of milestone 3. Public bundles answer unknown languages with
`404 { "error": "unknown_language" }`, carry `ETag: "<version>"` (send `If-None-Match` → `304`) and
`Cache-Control: public, max-age=3600` (articles `900`). Texts are plain strings from the website's
own data (nothing written for the app). App routes that take a body use `assertNotCrossSite`:
no `Origin` needed, a stated foreign `Origin` is refused (`403 cross_origin`). **Bearer optional**
means: without `Authorization` the request is anonymous; a `Bearer` header with an invalid or
expired token answers `401 unauthorized` (sign in again). App routes never read the web cookie.

### Long-form blocks (`AppBlock`)

Essays, articles and legal texts come as blocks (`src/features/app/blocks.ts`), never HTML:

```json
[
  { "type": "heading", "level": 2, "text": "Was ist Tarot?" },
  { "type": "paragraph", "text": "Der Narr und das Keltische Kreuz …\nZweite Zeile", "links": [
    { "text": "Narr", "url": "https://4mytarot.com/de/lexikon/der-narr/", "app": { "screen": "lexicon", "cardId": 0 } },
    { "text": "Keltische Kreuz", "url": "https://4mytarot.com/de/legesysteme/keltisches-kreuz/", "app": { "screen": "spread", "id": "celticCross" } }
  ] },
  { "type": "list", "ordered": false, "items": ["eins Ja-Nein", "zwei"], "links": [ … ] },
  { "type": "quote", "text": "…" },
  { "type": "image", "url": "https://4mytarot.com/og/ratgeber.jpg", "alt": "…" },
  { "type": "definitions", "items": [{ "term": "Zahlungen – Stripe …", "text": "…" }] }
]
```

- `\n` inside a paragraph is a line break. Bold/italic markers are removed.
- `links` (optional) lists the block's links in order; `text` is the label as it appears in the
  block's text (underline that occurrence). `url` is the absolute website URL (or `mailto:`).
- `app` is the app screen for a website link where one exists, else `null` (open `url` in the
  browser). Screens: `{ screen: "lexicon", cardId }`, `{ screen: "article", kind: "guide"|"card"|"blog", slug }`,
  `{ screen: "spread", id }`, `{ screen: "horoscope", sign, period, year?, area? }` (`area` for a life-area page, period `day`), `{ screen: "sign", sign }`,
  `{ screen: "chineseSign", sign }`, `{ screen: "moon", year?, month? }`, `{ screen: "retrogrades", year? }`,
  `{ screen: "combinations", group? }`, `{ screen: "legal", page }`, `{ screen: "sharedAstro", shareId }`,
  `{ screen: "sharedCompatibility", shareId }`, and plain screens
  `reading dailyCard yesNo loveTarot birthCard yearCard lifePath rauhnaechte lexicon spreads articles
  signs chineseSigns moonSigns moon fullMoon ascendant horoscopes compatibility contact premium journal account`.
  Treat a screen the app does not have like `null`. A lexicon link has `app: null` when the
  language has no lexicon row for that slug.

### POST /api/app/v1/reading/result (bearer optional)

The result of one drawn reading: every section of the website's result view
(`src/features/reading/ReadingResult.tsx`), resolved in the language (`src/features/app/readingResult.ts`).

```json
{
  "key": "9f0c2a5be17d43aa01ff",
  "lang": "de",
  "layout": "loveCross",
  "cards": [{ "id": 5, "reversed": false, "position": "you" }, { "id": 14, "reversed": true, "position": "partner" }, "…"],
  "topic": "love",
  "subtopic": "existing",
  "question": "Wie geht es mit uns weiter?",
  "sun": "leo",
  "moon": "pisces",
  "birthDate": "1990-06-15",
  "perspective": "nextWeeks",
  "seed": 4242
}
```

- Draw like the website: `cardCount` distinct ids 0–77 (Fisher–Yates), each reversed with
  probability `content.reading.rules.reversedChance` (0.3); `cards` in the layout's position order
  (`content.spreads[].positions`; the position ids are in `src/features/reading/logic.ts`
  `LAYOUTS`). `topic`/`subtopic` from `content.reading.topics`; `question` 10–500 characters;
  `sun`/`moon` the reading's signs (the website takes the profile's signs, else calculates them
  from the birth date of step 4) or null; `birthDate` for the Chinese zodiac section, or null;
  `perspective` `current | nextWeeks | nextStep`; `seed` a random integer 0…10⁹ fixed per result.
- `key` (16–64 of `A–Z a–z 0–9 _ -`): random per shown result, kept for retries. **Signed in**,
  the website's unlock (`/api/readings/unlock`, `readingUnlocks`) decides the access for
  (user, key): the first request uses a single-reading credit when the access comes from one;
  the same key and cards again never uses another; the same key with other cards answers
  `409 reading_changed` (`409 unlock_pending` while a parallel first request decides: retry).
- Text variants: the website picks the card texts' variants at random when drawing; here they
  follow `seed` (same seed → same texts). Every other variant rule is the website's.

`200` (shortened):

```json
{
  "lang": "de", "layout": "loveCross", "topic": "love", "subtopic": "existing",
  "access": { "premiumLayout": true, "extendedFeatures": true, "astroAnalysis": true, "subscriptionOnly": true },
  "unlocked": true,
  "locked": [],
  "header": { "title": "Deine Legung", "topicLabel": "Tarot Liebe online – persönliche Deutungen", "subtopicLabel": "Tarot Liebe online – Bestehende Beziehung",
    "sun": { "label": "Personalisiert für", "sign": "leo", "name": "Löwe" },
    "moon": { "label": "Mondzeichen", "sign": "pisces", "name": "Fische", "tooltip": "…" } },
  "question": { "title": "Deine Frage", "text": "Wie geht es mit uns weiter?", "quoted": "„Wie geht es mit uns weiter?“" },
  "zodiacContext": { "title": "…", "subtitle": "…", "topic": { "label": "…", "text": "…" }, "decision": { "label": "…", "text": "…" } },
  "astroSynergy": { "title": "Astro-Synergie", "subtitle": "…",
    "sun": { "label": "Sonne", "sign": "leo", "name": "Löwe", "element": "fire" }, "moon": { "label": "Mond", "sign": "pisces", "name": "Fische", "element": "water" },
    "dynamic": { "key": "challenging", "label": "Deine innere Dynamik", "name": "Herausfordernde Balance", "text": "…" },
    "elements": [{ "key": "fire", "name": "Feuer-Energie", "text": "…" }], "tarotInfluence": { "label": "…", "text": "…" } },
  "chineseZodiac": { "title": "Dein Chinesisches Tierkreiszeichen", "subtitle": "…", "yinYang": { "key": "yang", "name": "Yang" },
    "sign": { "key": "horse", "name": "Pferd", "emoji": "🐎", "label": "Dein Zeichen" }, "element": { "key": "fire", "name": "Feuer", "label": "Element" },
    "impulse": { "label": "…", "text": "…" },
    "eastWest": { "title": "…", "type": "conflicting", "typeName": "Kreative Spannung", "symbol": "⊘", "text": "…",
      "western": { "sign": "gemini", "name": "Zwillinge", "symbol": "♊", "element": { "key": "metal", "name": "Metall" } },
      "chinese": { "sign": "horse", "name": "Pferd", "emoji": "🐎", "element": { "key": "fire", "name": "Feuer" } } },
    "elementSynergy": { "title": "…", "type": "supports", "symbol": "→", "user": { "key": "fire", "name": "Feuer" }, "dominant": { "key": "earth", "name": "Erde" }, "text": "…" } },
  "cards": [{
    "index": 1, "position": "you", "label": "Du", "description": "Deine aktuelle Position und Gefühle",
    "cardId": 5, "name": "Der Hierophant", "image": "/cards/major-05-hierophant.jpg", "reversed": false,
    "suit": "major", "suitName": "Grosse Arkana", "element": "Spirituell", "keywords": ["Tradition", "Lehre"],
    "meaning": "…", "topic": { "label": "Zu deinem Thema", "text": "…" }, "frame": null,
    "impulse": { "label": "Impuls", "text": "…" },
    "harmony": { "type": "supportive", "percentage": 75, "label": "Unterstützende Energie", "description": "…" }
  }],
  "summary": { "title": "Zusammenfassung",
    "text": "Die fünf Karten offenbaren ein vielschichtiges Bild, beginnend mit Der Hierophant (Du) über Die Mässigkeit (Umgekehrt) (Partner/Gegenüber) zu Zwei der Stäbe (Verbindung).",
    "conclusion": "… Reflektiere über „Tarot Liebe online – persönliche Deutungen“.",
    "parts": { "intro": "…", "middle": "über", "end": "zu", "conclusion": "…" },
    "cards": [{ "cardId": 5, "name": "Der Hierophant", "reversed": false, "label": "Du" }] },
  "decisionMirror": null,
  "suitDistribution": { "title": "Elementare Zusammensetzung", "hint": "…", "total": 5, "dominant": "major",
    "items": [{ "suit": "major", "name": "Grosse Arkana", "icon": "✦", "count": 2, "percent": 40 }] },
  "timePerspective": { "title": "3-Monats-Zeitperspektive", "intro": "…", "months": [{ "label": "Monat 1", "text": "…" }] },
  "actionSteps": { "title": "Konkrete Handlungsempfehlungen", "intro": "…",
    "decisionStyle": { "label": "Dein Entscheidungsstil", "zodiacName": "Löwe", "decisionStyle": "…", "applicationTip": "…" },
    "items": [{ "title": "…", "text": "…" }] },
  "moonImpulse": { "title": "…", "text": "…" },
  "closingImpulse": { "title": "Dein Impuls", "impulse": "„…“",
    "energy": { "type": "positive", "title": "Energie dieser Legung", "text": "…" },
    "suitEnergy": { "type": "wands", "emoji": "🔥", "title": "Elementare Energie", "text": "…" },
    "zodiac": { "title": "Dein Sternzeichen-Impuls", "text": "…" }, "reminder": "Diese Karten sind ein Spiegel, kein Schicksal." },
  "disclaimer": { "title": "…", "text": "…" },
  "teaser": { "title": "…", "description": "…", "features": ["…", "…", "…"], "cta": "…", "note": "…", "locked": "…", "lockedReason": "…" },
  "save": { "topic": "Tarot Liebe online – persönliche Deutungen", "subtopic": "Tarot Liebe online – Bestehende Beziehung", "question": "…",
    "layout": "loveCross", "cards": [{ "cardId": 5, "reversed": false, "position": "you" }], "sunSign": "leo", "moonSign": "pisces" }
}
```

The website's rules, applied here:

| Section | Shown when | Paid |
|---|---|---|
| `question`, `cards[]` (meaning, topic, impulse), `zodiacContext` (needs `sun`), `disclaimer` | always | free |
| `cards[].frame` | Decision Mirror | free |
| `summary` (other layouts) / `decisionMirror` (Decision Mirror) | | `unlocked` |
| `suitDistribution`, `closingImpulse`, `moonImpulse` (needs `moon`) | | `unlocked` |
| `astroSynergy` (needs `sun` + `moon`), `chineseZodiac` (needs `birthDate`), `cards[].harmony` (`elementHarmony`) | | `access.astroAnalysis` (subscription or a *premium* credit; the website hides these silently) |
| `timePerspective`, `actionSteps` | premium layouts | `unlocked` and `access.astroAnalysis` (else the website shows the premium teaser) |

`unlocked` = subscription, or a credit used for this reading (website `isUnlocked`; Decision
Mirror only with a subscription). Anonymous callers get `access` all false, `unlocked: false`.
Every paid section left out is named in `locked` (`summary decisionMirror suitDistribution
timePerspective actionSteps moonImpulse closingImpulse astroSynergy chineseZodiac elementHarmony`):
show the website's lock or `teaser` there. The website lets free members pick free layouts
only; this endpoint answers any layout (paid sections locked).

- Save with `POST /api/readings` (bearer): body = `save`, plus `interpretationId` (below) if any.
- Errors: `400 invalid_input` (`cards_do_not_match_layout`, `unknown_subtopic`, `invalid_date`),
  `401`, `403 cross_origin`, `409`, `429 rate_limited` (120 / h per user or IP). `no-store`.

### POST /api/app/v1/reading/interpretation (bearer optional)

The website's personal AI interpretation (`/api/readings/interpretation`: same body and answer,
same AI limits and cache) for app requests without Origin:
`{ locale, topic, subtopic, question, layout, cards: [{ id, reversed, position }] }` →
`{ status: "ok", id, interpretation: { cards: [{ position, … }], … } }` (the website's
`PersonalInterpretationDto`, src/features/reading/interpretationRules.ts), `{ status: "safety", notice: "selfHarm" }`
(show help resources instead of a reading) or `{ status: "fallback", reason, notice }` (static texts only). `id` is the `interpretationId` for saving. 120 requests / h per IP.

### GET /api/app/v1/content/{lang}: additions

Additive (schema stays 1); `mobile/assets/content/<lang>.json` is regenerated (`npm run app:content`).

- `spreads[].detail`, the spread page's copy (`src/features/spreads/copy.ts`):
  `{ title, bestFor, purpose, whenToUse[], notFor, questions[], example: { question, steps[] (one per position) }, background: { title, paragraphs[] } | null, tips: { title, items[] } | null, faq: [{ question, answer }], situation | null }`.
- `spreads[].diagram`, the spread page's diagram (`DIAGRAMS`, `src/features/spreads/logic.ts`):
  `{ width: 100, height, card, slots: [{ x, y, rotation: 0 | 90, optional, labelDx, labelDy }] }`.
  Box units; `x`/`y` = card **centre** from the top left; `card` = card width (cards are 2:3,
  height = 1.5 × card); slots in position order; `rotation: 90` = laid across (Celtic Cross 2);
  the number badge sits at `x + labelDx, y + labelDy`.
- `spreads[].board`: the tool's card board (`row grid4 arc column tree houses`, `src/features/reading/board.ts`).
- `newYearSpread`, the New Year spread (free, drawn on its own page, not a tool layout):
  `{ id: "newYear", name, summary, cardsLabel, cardCount: 13, access: "free", categories, positionsIntro,
  positions: [{ label, description, optional }] (January … December, then the optional motto), howTitle, howSteps[],
  draw: { title, intro, drawMonths, drawMotto, mottoLabel, optional, reset }, start, startNote, exampleIntro,
  exampleCards: [13 card ids], limitsTitle, limits[], related: { title, yearCard: { title, text }, rauhnaechte | null (de only) },
  cta: { title, text, button }, detail, diagram }`. The website draws 12 distinct cards for the
  months and, on request, one more distinct card as the motto; **upright only**; it shows names
  only (no texts).
- `spreadsCopy`: `{ nav, hub: { title, intro, compareTitle, compareIntro, howTitle, howParagraphs[], chooseTitle, choose: [{ situation, spread }], faqTitle, faq[], ctaTitle, ctaText, ctaButton }, page: { cards ("{count} …"), diagramTitle, diagramNote, positionsTitle, positionsIntro, whenTitle, notForTitle, questionsTitle, exampleTitle, exampleIntro, exampleQuestion, exampleNote, accessTitle, start, startNote, otherTitle, allSpreads, faqTitle, ctaTitle, ctaText }, access: { free, premium, subscription, freeText, premiumText, subscriptionText, prices } }`.
- `reading`, the reading tool's steps:
  `{ topics: [{ id, label, suggestedLayout | null, subtopics: [{ id, label, name }] }] (7 topics, 36 subtopics; `name` is the short subtopic name for buttons and chips, `label` the full website label), perspectives: [{ id, label, description, question, snapshot }] (3), rules: { minQuestionLength: 10, maxQuestionLength: 500, reversedChance: 0.3 }, copy: { "chooseTheme": "…", "layout.basicFree": "…", "readySubtitleCount": "… {count} …", … } }`
  (`copy` keys are the website keys without `reading.`; `{count}` is a placeholder). The website
  preselects `suggestedLayout` when the member may use it.

### GET /api/app/v1/tools/{lang}: additions

- `lifePath` (all languages, `/life-path-number-calculator`):
  `{ yearMin: 1900, numbers: [1…9, 11, 22, 33], masterNumbers: [11, 22, 33], numberName ("Lebenszahl {n}"), colon, heading ("{n}"), copy: { h1, lead, form, result: { overline, calc, day, month, year, sum, masterKept, master ("{root}"), readMore, readRoot, again, birthCard }, howTitle, how[], example, methodTitle, method, overviewTitle, numbersTitle, numbersIntro, mastersTitle, mastersIntro, labels: { essence, strengths, shadows, love, work, question, master, root }, difference, limits, tarot, faqTitle, faq[] }, texts: [{ number, name, keywords[3], essence, strengths, shadows, love, work, question }] (12) }`.
  **Calculation** (`src/core/utils/lifePath.ts`): reduce day, month and year each by digit sums
  to one digit, keeping 11/22/33 at every step; add the three; reduce the sum the same way. Root
  of a master number = `((n − 1) % 9) + 1` (11 → 2, 22 → 4, 33 → 6). Impossible dates are
  refused; years 1900 … current. Example: 15.6.1990 → 6 + 6 + 1 (1990 → 19 → 10 → 1) = 13 → 4.
- `rauhnaechte` (**German only**; left out in other languages, the page exists only in German):
  `{ season: 2026, seasonLabel: "2026/27", title, lead, nights: [{ night: 1, label: "24./25. Dezember", start: "2026-12-24", month: "Januar", question }] (12), copy: { standsFor ("Steht für den {month}"), night ("{n}. Nacht: {date}"), draw, reset }, counts: [{ label, first, last, firstEvening, nights, note }] (3), guide: { start, wishes (sheetTitle filled in), switzerland, faqTitle, faq[], newYear }, explainer: AppBlock[] }`.
  `season` is the website's for the day the bundle was built (a new season from 7 January,
  Zurich date; the server bundle is rebuilt daily). Draw: one card per night from one shared
  78-card deck (no repeats), upright; only the card's name is shown.

### GET /api/app/v1/signs/{lang}: additions, and GET /api/app/v1/signs/{lang}/{sign}

- `moonSigns` (the moon signs page): `{ title, subtitle, symbolicNote, symbolicTooltip, introTitle, introText, sunSignTitle, sunSignDesc, moonSignTitle, moonSignDesc, allSignsTitle, cta: { title, text, button }, signs: [{ key, name, symbol, element: { key, name }, emotional, keywords[] }] }`.
- `chineseYearTexts`, the written Chinese year texts (today 2027, Year of the Fire Goat):
  `[{ year: 2027, showFrom: "2026-11-01", showUntil: "2027-10-31", hubH1, hubIntro | null, bannerTitle, bannerText, newYearTitle, newYear[], newYearFacts: [{ label, value }], tableTitle, tableIntro, calculatorNote, relationsTitle, labels, animals: [{ sign, name, title, h1 | null, relation, intro, love, career, family, wellbeing, tradition | null, mantra, question }] }]`.
  The website shows a year's texts from November of the year before until October.
- **Essays:** `GET /api/app/v1/signs/{lang}/{sign}` (`aries` … or a Chinese animal `rat` …) →
  `{ version, schema, lang, sign, kind: "western" | "chinese", name, title | null, blocks: AppBlock[] }`
  from `content/pages/<lang>/zodiac-<sign>.md` / `chinese-<animal>.md` (German essays have a
  `title`, the others start with the text). Kept out of the bundle (60–95 KB per language).
  ETag, `404 unknown_sign`.

### GET /api/app/v1/compat/{lang}

The comparison tools' data (no AI anywhere):
`{ version, schema, lang, western: [{ key, name, element }], chinese: [{ key, name, element }], ratingMin: { veryGood: 80, good: 65 }, sun: [144], moon: [144], chineseTable: [144], texts, names }`.

- `sun[]`: `{ a, b, scores: { overall, love, communication, trust, values }, dynamics: "harmonious"|"creative_tension"|"challenging"|"transformative", rating: "veryGood"|"good"|"challenging", tip: "zodiac.compatibility.tips.aries_leo" | null }`
  (symmetric; label `texts["zodiac.compatibility.dynamics." + dynamics]`). **Tips are premium**:
  show `texts[tip]` only with `entitlements.premium`, else the `zodiacComparison.premium.*`
  teaser. The website looks tips up by the alphabetically sorted pair, so only 7 of the 12 written
  tips are reachable; `tip` is set exactly where the website shows one.
- `moon[]`: `{ a, b, scores: { overall, emotional, intuition, comfort }, dynamics, dynamicsKey }`
  (the moon tool: free overall + dynamics; premium the three sub-scores,
  `moonCompatibility.elementInfluence.<element>` and `moonCompatibility.insight.<dynamics>`).
- `chineseTable[]`: `{ a, b, scores: { overall, love, friendship, business, communication }, dynamics: "soulmates"|"harmonious"|"neutral"|"challenging"|"conflicting", trineGroup }`.
  **Ordered pairs**: the website's variance depends on the order; look up with person 1 as `a`.
- `texts`: every key under `zodiac.compatibility. moonCompatibility. combinedCompatibility. eastWest. zodiacComparison. zodiacQuiz. chineseComparison. chineseQuiz. chineseZodiac.compatibility.` (first variant); `names`: sign, animal, element, quality and ruler names.
- Ranked partner lists (sign pages): sort `sun` by `overall`; free top 3, premium top 6 / all 11.

### POST /api/app/v1/compat/analysis (bearer optional)

The East-West quiz (`EastWestQuiz.client.tsx`) for two birth dates:

```json
{ "lang": "de", "person1": { "name": "Lena", "birthDate": "1990-06-15", "birthTime": "14:30" }, "person2": { "birthDate": "1985-01-20" } }
```

`200`:

```json
{
  "lang": "de",
  "person1": { "name": "Lena", "birthDate": "1990-06-15", "birthTime": "14:30", "sun": { "sign": "gemini", "name": "Zwillinge" },
    "moon": { "sign": "pisces", "name": "Fische", "exact": true, "nearBoundary": false, "boundarySign": null }, "chinese": { "sign": "horse", "name": "Pferd" } },
  "person2": { "name": null, "birthDate": "1985-01-20", "birthTime": null, "sun": { "sign": "aquarius", "name": "Wassermann" }, "moon": { "…": "…" }, "chinese": { "sign": "ox", "name": "Büffel" } },
  "western": { "scores": { "overall": 91, "love": 94, "communication": 89, "trust": 89, "values": 92 }, "dynamics": "harmonious", "dynamicsLabel": "Harmonische Verbindung" },
  "moon": { "scores": { "…": 0 }, "dynamics": "harmonious", "dynamicsLabel": "…" },
  "chinese": { "scores": { "overall": 85, "love": 88, "friendship": 81, "business": 88, "communication": 83 }, "dynamics": "harmonious", "dynamicsLabel": "Harmonisch", "trineGroup": false },
  "combinedScore": 89,
  "premium": true,
  "insights": { "title": "Premium-Synthese", "synthesis": "…", "strengthsTitle": "Stärken", "strength": "…", "challengesTitle": "Herausforderungen", "challenge": "…" },
  "locked": [],
  "save": { "person1": { "name": "Lena", "birthDate": "1990-06-15", "birthTime": "14:30", "sunSign": "gemini", "moonSign": "pisces", "chineseSign": "horse" }, "person2": { "…": "…" },
    "westernScore": 91, "moonScore": 89, "chineseScore": 85, "combinedScore": 89,
    "analysisData": { "westernDynamics": "harmonious", "chineseDynamics": "harmonious", "moonDynamics": "harmonious" } }
}
```

- The website's computation: sun sign from the date, moon sign by `calculateMoonSign` (exact
  with a birth time), Chinese animal by the **Gregorian** birth year (the website ignores the
  Chinese New Year here), the moon pair scored with the sun-sign table, combined = 40 % sun +
  30 % moon + 30 % Chinese (60/0/30 without a moon).
- `insights` only for premium members (`entitlements.premium`), else `null` and `locked: ["insights"]`.
- Save (signed-in members): `POST /api/compatibility-analyses` with body = `save` → `201 { "id" }`.
- Errors: `400 invalid_input` (impossible dates), `401`, `429` (120 / h).

### GET /api/app/v1/moon/{lang}/year?year=YYYY

The next twelve full moons from today (the full-moon page), the year's moon data (the moon
calendar's year page) and its retrograde periods (the retrograde page). Years 2024–2035,
default the current Zurich year, else `400 { "error": "invalid_input", "range": { "min": 2024, "max": 2035 } }`.
`max-age=3600`.

```json
{
  "lang": "de", "year": 2027, "timeZone": "Europe/Zurich", "today": "2026-12-17",
  "next": [{ "time": "2026-12-24T01:28:45.040Z", "date": "2026-12-24", "monthName": "Dezember", "zone": "MEZ", "sign": "cancer", "signName": "Krebs",
    "distanceKm": 356729, "supermoon": true, "blueMoon": false, "lunarEclipse": null, "daysUntil": 7 }],
  "fullMoons": [{ "time": "…", "date": "2027-01-22", "monthName": "Januar", "zone": "MEZ", "sign": "leo", "signName": "Löwe", "distanceKm": 0, "supermoon": false, "blueMoon": false, "lunarEclipse": null }],
  "newMoons": [{ "time": "…", "date": "2027-01-07", "sign": "capricorn", "signName": "Steinbock" }],
  "lunarEclipses": [{ "kind": "penumbral", "name": "Halbschatten-Mondfinsternis", "peak": "2027-02-20T23:12:44.142Z", "start": "…", "end": "…",
    "umbralPercent": 0, "visibility": "visible", "visibilityText": "In der Schweiz sichtbar: …" }],
  "solarEclipses": [{ "kind": "annular", "name": "Ringförmige Sonnenfinsternis", "peak": "…", "local": null }],
  "retrogrades": [{ "planet": "uranus", "planetName": "Uranus", "note": "…",
    "start": { "time": "2026-09-10T18:40:43.689Z", "sign": "gemini", "signName": "Zwillinge", "degree": 5, "minute": 41 },
    "end": { "time": "2027-02-08T12:23:10.979Z", "sign": "gemini", "signName": "Zwillinge", "degree": 1, "minute": 40 } }],
  "copy": {
    "fullMoon": { "title": "…", "listTitle": "…", "listCaption": "…", "after": "…", "whatTitle": "…", "whatText": ["…"], "zoneTitle": "…", "zoneText": "…",
      "supermoon": "Supermond", "supermoonDefinition": "…", "blueMoon": "…", "km": "km", "th": { "date": "Datum", "…": "…" } },
    "year": { "title": "…", "intro": "…", "fullTitle": "…", "fullIntro": "…", "newTitle": "…", "newIntro": "…", "eclipsesTitle": "…", "eclipsesIntro": "…",
      "lunarTitle": "…", "solarTitle": "…", "solarSafety": "…", "penumbralNote": "…", "methodTitle": "…", "methodText": "…" },
    "retrogrades": { "title": "…", "intro": "…", "hubTitle": "…", "hubIntro": "…", "whatTitle": "…", "whatText": ["…"], "planetsTitle": "…", "th": {},
      "stationRetrograde": "…", "stationDirect": "…", "none": "…", "nowTitle": "…", "nowNone": "…", "until": "…", "faqTitle": "…", "faq": [] },
    "timeNote": "Alle Zeiten in Schweizer Zeit (MEZ/MESZ), astronomisch berechnet."
  }
}
```

- Supermoon = closer than 360 000 km (`supermoonDefinition`); blue moon = second full moon of a
  Zurich month; `lunarEclipse` = a lunar eclipse within 24 h of the full moon. Solar eclipses:
  `local` = as seen from Zurich, null when not visible there. Retrograde periods overlap the year
  (start = retrograde station, end = direct station), sorted by start.
- **Full moon names:** the website gives full moons no traditional names; the name it shows is
  the month (`monthName`). The full-moon page's hero sentence and the year page's FAQ are
  formatted inside the pages and not part of this answer: show `date`, the time in
  Europe/Zurich and `zone`.

### GET /api/app/v1/combinations/{lang}

The card combinations guide (`/guide/combinations/` and its five group pages), from the card articles:

```json
{
  "version": "…", "lang": "de",
  "copy": { "heading": "Tarotkarten Kombinationen", "subheading": "…", "combinedWith": "kombiniert mit", "viewArticle": "Zur Deutung", "noData": "…", "cardsFound": "…",
    "hubIntro": "…", "groupsHeading": "…", "otherGroups": "…" },
  "groups": [{ "key": "major", "title": "…", "h1": "…", "intro": "…" }],
  "cards": [{ "cardId": 0, "cardName": "Der Narr", "group": "major", "articleSlug": "der-narr-tarot-liebe", "context": "love",
    "combinations": [{ "cardId": 1, "cardName": "Der Magier", "description": "…" }] }]
}
```

`group` = `major` or the suit. Outside German, a card whose combination texts are still German
is left out (website rule). Open the article with `articles/{lang}/card/{articleSlug}`.
Refreshed with card-article edits. No per-card endpoint: the bundle is small (≈ 690 combinations).

### GET /api/app/v1/articles/{lang} and /api/app/v1/articles/{lang}/{kind}/{slug}

List (`max-age=900`):

```json
{
  "version": "…", "lang": "de",
  "labels": { "guide": "Ratgeber", "cardArticles": "Alle Tarotkarten-Bedeutungen", "blog": "Tarot-Blog", "readTime": "Min. Lesezeit",
    "contexts": { "love": "Liebe", "career": "Beruf", "spirituality": "Spiritualität", "decision": "Entscheidung" } },
  "guides": [{ "kind": "guide", "slug": "was-ist-tarot", "title": "Was ist Tarot?", "summary": "…", "category": "Grundlagen", "image": null,
    "cardId": null, "context": null, "cards": [0, 1, 2], "readMinutes": 5, "date": "2026-12-17T18:51:43.763Z",
    "url": "https://4mytarot.com/de/ratgeber/was-ist-tarot/", "indexable": true }],
  "blog": [{ "kind": "blog", "slug": "…", "title": "…", "summary": "…", "category": "news", "image": "https://4mytarot.com/…", "readMinutes": 3, "date": "…" }],
  "cards": [{ "kind": "card", "slug": "der-narr-tarot-liebe", "title": "…", "summary": "…", "category": "Liebe",
    "image": "https://4mytarot.com/cards/major-00-fool.jpg", "cardId": 0, "context": "love", "cards": [0], "readMinutes": null, "date": "…", "indexable": true }],
  "featured": ["der-narr-tarot-liebe"]
}
```

- Sources (the pages' own functions): guides = Mongo `guides` + `content/guides/<lang>/<slug>.md`
  (slugs are German in every language); blog = Mongo `blogPosts` (complete translations only;
  empty where a language has no posts); card articles = Mongo `cardArticles` with the reviewed
  rewrites in `content/article-fixes` (78 cards × 4 life areas per language).
- `featured`: the 22 Major Arcana love articles the website lists first; its directory below
  lists only `indexable` card articles.

Detail = the list item plus:

```json
{
  "version": "…",
  "blocks": [{ "type": "heading", "level": 2, "text": "…" }],
  "faq": [{ "question": "…", "answer": "…" }],
  "modules": { "reflectionQuestions": { "title": "…", "items": ["…"] }, "notMeanings": null, "lifeSituations": null,
    "combinations": { "title": "…", "items": [{ "cardId": 1, "cardName": "…", "description": "…" }] } },
  "cta": { "title": "…", "text": "…", "button": "…" }
}
```

- Guides: the long-form text (its FAQ is part of `blocks` and also listed in `faq`; the beginner
  guide adds its five extra questions); without a file, the record's content keys as paragraphs.
- Card articles: the text with the website's in-text links to the other cards' articles (max 6);
  `summary` = the intro (empty outside German while still German); `modules` as on the page
  (lists still in German hidden outside German). `modules` is null for guides and posts.
- Blog: the CMS (TipTap) HTML as blocks (h1 → level 2, images as absolute URLs).
- `404 not_found` for an unknown kind or slug.

### GET /api/app/v1/legal/{lang}/{page}

`page` = `privacy terms imprint disclaimer ads-disclaimer affiliate-terms delete-account` (the website's legal
pages; `delete-account` is the account deletion page, always from the code: src/features/legal/accountDeletion.ts,
sections `delete-app delete-web delete-email delete-deleted delete-kept delete-subscriptions delete-privacy`,
the website button labels filled in as text, the privacy link as an app target, the address as `mailto:`). Same source as the page: the CMS text when an admin published one after 2026-12-13
(affiliate terms: any CMS text; sections then follow its h2 headings), else the texts in the code
in the page's sections and order. ETag, refreshed with CMS edits.

```json
{
  "version": "…", "lang": "de", "page": "terms", "title": "Allgemeine Geschäftsbedingungen", "intro": null,
  "asOf": "Stand: Dezember 2026", "source": "code",
  "sections": [
    { "id": "section1", "title": "1. Geltungsbereich", "blocks": [{ "type": "paragraph", "text": "…" }] },
    { "id": "section7", "title": "7. Widerrufsrecht", "blocks": [{ "type": "paragraph", "text": "Für digitale Inhalte, die sofort nach der Bestellung bereitgestellt werden, besteht kein Widerrufsrecht. …" }] }
  ]
}
```

- Withdrawal/cancellation is §7 of the terms (`id: "section7"`); cookies are section 6 of the
  privacy policy (`section-6`); data subject rights incl. deletion are privacy section 9. The
  website has no separate withdrawal or cookie page. Account deletion itself: `DELETE /api/me`; how to do it
  (in the app, on the website, by e-mail): `legal/{lang}/delete-account`.
- `404 not_found` for other pages.

### POST /api/app/v1/contact, /api/app/v1/newsletter, /api/app/v1/auth/resend-verification

The website's handlers (`/api/contact`, `/api/newsletter/subscribe`,
`/api/auth/resend-verification`) as shared code; only the Origin check differs (anonymous app
requests carry neither Origin nor token). Same validation, honeypot, rate limits and mails.

- Contact: `{ "name": "Lena" (1–100), "email": "…", "subject": "…" (1–200), "message": "…" (10–5000), "language": "de", "website": "" }` →
  `200 { ok: true }`; `400 { ok: false, error: "invalid", fields: ["email", …] }` (also for a foreign Origin);
  `429 { ok: false, error: "rate_limited" }` (3 / h per IP, 20 / h overall); `500 { ok: false, error: "send_failed" }`.
  `website` is the honeypot: always send `""`.
- Newsletter (free daily horoscope by e-mail, double opt-in):
  `{ "email": "…", "sign": "leo", "locale": "tr", "consent": true, "website": "", "source": "daily" | "overview" }` →
  always `200 { ok: true }` for valid input (new, pending or confirmed: no enumeration); the
  confirmation link opens the website. `400 invalid` (`consent` must be `true`), `403` for a
  foreign Origin, `429` (5 / h per IP). Members switch it with
  `PATCH /api/me/profile { emailOptIns: { dailyHoroscope } }`.
- Resend verification: `{ "email": "…", "locale": "de" }` → always `200 { ok: true }` (3 mails / h
  per address). A pending `signupToken` from `register` stays valid.

### Daily card: GET/POST /api/journal/daily-card (bearer)

- `GET` → `{ "streak": { "current": 1, "best": 1, "drawnToday": true }, "day": "2026-12-17", "today": { "cardId": 17, "reversed": false } }`
  (`day` and `today` are new, additive; `today: null` before the first draw): the card already
  drawn this **Zurich** day on the web or in the app. Show it instead of offering a new draw.
- `POST { "cardId": 17, "reversed": false }` (strict body) →
  `{ "recorded": true, "day": "2026-12-17", "card": { "cardId": 17, "reversed": false }, "streak": { … } }`.
  One record per user and Zurich day: a later POST the same day answers `recorded: false` with
  the **stored** card (the first draw wins, wherever it happened). 30 / h.

### Personal premium content (bearer)

`GET /api/app/v1/personal/{type}?lang=&area=&sign=&generate=0` or
`POST /api/app/v1/personal/{type}` `{ lang?, generate?, regenerate?, area?, sign?, …extras }` →

```json
{ "type": "morningImpulse", "isNew": false,
  "content": { "date": "2026-12-17", "sunSign": "aries", "moonSign": "pisces", "message": "…", "focusWord": "Klarheit", "affirmation": "…",
    "id": "6b242dfa5eedc0ffee804ac6", "language": "de", "createdAt": "2026-12-17T18:46:18.982Z", "seenAt": null } }
```

`content` is the website's `/api/personal/*` row with **camelCase keys** (recursively; values
unchanged), or `null`. Same access rules, one text per period, same AI budget (20 generations / h,
60 / day) as the website: a stored text comes back without AI; only a missing one is generated,
and `generate=0` / `generate: false` only reads.

| `type` | Period | Access | `content` fields (besides `id language createdAt seenAt`) |
|---|---|---|---|
| `daily-horoscope` | day | premium | `date sunSign moonSign theme challenges opportunities advice` |
| `weekly-horoscope` | ISO week | premium | `weekStart sunSign moonSign theme challenges opportunities advice luckyDays focusAreas` |
| `life-area-horoscope` (`area=love\|career\|finance\|health`, required) | day | premium | `date lifeArea sunSign moonSign theme currentEnergy opportunities challenges advice` |
| `daily-tarot-astro-fusion` (POST extras `sunSign`, `moonSign`) | day | premium | `date cardId cardReversed fusionNarrative elementHarmony energyScore advice isNewMoon moonPhase sunSign moonSign` |
| `morning-impulse` | day | premium | `date message focusWord affirmation sunSign moonSign` |
| `weekly-energy` | ISO week | premium | `weekStart overview actionDays restDays focusArea dailyScores focusCardId focusCardReversed focusCardMessage sunSign moonSign` |
| `weekly-impulse` | ISO week | premium | `weekStart cardId cardReversed message advice theme sunSign moonSign` |
| `monthly-message` | month | premium | `monthStart focusCardId focusCardReversed challengeCardId challengeCardReversed message focusAdvice challengeAdvice theme sunSign moonSign` |
| `monthly-outlook` | month | premium | `monthStart overview keyDates dailyEnergies challenges opportunities advice sunSign moonSign` |
| `annual-reading` | year | **yearly** subscription | `year cards messages overallTheme overallAdvice sunSign moonSign` |
| `personal-summary` | day | premium | `narrative focusPoints reflectionQuestion`; GET only reads, generate with POST `{ summaryData, regenerate? }` (the website's `summaryInputSchema`) |

- The horoscopes use the member's own signs (overrides, else calculated), whatever `sign` says.
- `GET /api/app/v1/personal/archive?type=weekly-impulse|monthly-message&lang=&page=0` →
  `{ items: [content…] (newest first; 10 / 6 per page), hasMore }`.
- `GET /api/app/v1/personal/new` → `{ hasNewWeeklyImpulse, hasNewMonthlyMessage, hasAnyNew }`;
  `POST /api/app/v1/personal/seen { "types": ["weeklyImpulse", "monthlyMessage"] }` → `{ ok: true }`.
- Astro chart AI analysis: the website's `GET /api/personal/astro-chart?sun=&moon=&rising=&lang=`
  (`{ analysis | null }`) and `POST /api/personal/astro-chart { sunSign, moonSign, risingSign?, language? }`
  (premium) work with the bearer unchanged and already answer camelCase
  (`{ personalityAnalysis, strengths: [{ title, description }], weaknesses: [{ title, description, growth }], careerGuidance, relationshipInsights, cached }`).
- Errors: `401 unauthorized`, `403 { error, code: "SUBSCRIPTION_REQUIRED" | "YEARLY_REQUIRED" }`,
  `400 invalid_area / invalid_input`, `404 not_found` (unknown type), `429 { code: "RATE_LIMITED" | "AI_RATE_LIMIT" }`,
  `402 AI_PAYMENT_REQUIRED`, `502 AI_ERROR | AI_PARSE_ERROR`, `503 AI_UNAVAILABLE`.

### Account settings (bearer)

Checked with app tokens; none of these relies on the cookie:

- `GET /api/app/v1/account/settings` (new) → what `/api/me` leaves out:
  `{ "user": { …publicUser }, "emailOptIns": { "weeklyImpulse": true, "monthlyMessage": true, "lunarEvents": false, "annualReading": true, "dailyHoroscope": false }, "weeklyImpulseTheme": "love", "effectiveSigns": { "sun": "aries", "moon": "pisces", "rising": null } }`
  (`effectiveSigns` = the signs the personal texts use: overrides, else calculated).
- `PATCH /api/me/profile`, every field optional, `null` clears:
  `{ displayName?: string ≤ 80, preferredLanguage?: "de"…, emailOptIns?: { weeklyImpulse?, monthlyMessage?, lunarEvents?, annualReading?, dailyHoroscope? }, weeklyImpulseTheme?: "general"|"love"|"career"|"spirituality"|null, birth?: { date?, time?, place? }, signs?: { sun?, moon?, rising? } }`
  → `{ ok: true, user }`.
- `PATCH /api/me/astro` `{ birth?: { date: "1990-06-15", time: "14:30", place: "Zürich" }, signs?: { sun?, moon?, rising? } }` → `{ ok: true }`
  (signs are manual overrides, `null` = calculate from the birth data; `/api/me` `user.signs` shows the overrides).
- `POST /api/me/password` `{ currentPassword, newPassword }` → `{ ok: true }` (other sessions end,
  this token stays valid); `400 invalid_password` (also for Google/Apple-only accounts), `429` (10 / 15 min).
- `GET /api/me/payments` → `{ payments: [{ id, amount, currency, status, created_at, used_at, productKey }], unusedPurchases: [{ id, type: "single"|"premium", createdAt }], subscription: { tier, status, active, currentPeriodEnd, cancelAtPeriodEnd, source } | null }`.

### Not provided in milestone 4

- The full-moon hero sentence and the moon-year FAQ (formatted inside the pages, see above).
- Traditional full moon names (the website has none).

## Milestone 5: tool pages, quick draw, About / FAQ / Why

### GET /api/app/v1/tools/{lang}: additions (milestone 5)

Additive (schema stays `1`; the app treats every field as optional for older bundles). From the
same copy the website's tool pages render (src/features/app/tools.ts):

- `yesNo.table` `{ title, intro }`: heading of the page's table of all 78 cards (group them by
  `yesNo.cards[].answer`: yes, maybe, no). `yesNo.faq`, `love.faq`, `birthCard.faq`, `yearCard.faq`:
  `{ title ("Häufige Fragen"), items: [{ question, answer }] }`, card names filled in.
- `birthCard.table` `{ title, intro, head: { number, personality, soul }, note, rows: [{ number, path, personality, middle, soul }] }`:
  every number a date of birth can give (21 rows, 2–22), card ids, `middle` = 10 only for 19
  (`path` [19, 10, 1]); 22 → personality 0 (The Fool), soul 4. `birthCard.list` `{ title, intro }`:
  heading of the overview of the 22 texts (`birthCard.cards`).
- `yearCard.list` `{ title, intro, year, heading, sums, notInYear }` and `yearCard.faq`: **templates**
  the app fills for the year it shows (the page does the same with fillYearCard):
  `{year}`; `{count}` = how many of the 22 cards the year can give; `heading` `{n}` ("22 (0)" for
  The Fool) and `{card}`; `sums` `{sums}` = the day + month sums (2–43) that lead to the card, an
  "or" list; FAQ also `{steps}` and `{card}` of the worked example (birthday 14 March:
  `yearCardSteps(14, 3, year)`), `{cards}` (an "and" list of the possible cards), `{min}` = year + 2,
  `{max}` = year + 43. Possible cards: for each sum 2–43, `yearCard(sum − 1, 1, year)` (sums ≤ 32)
  or `yearCard(sum − 12, 12, year)`. Test vector: 2027 → 14 March gives 10, every sum 2–43 belongs
  to exactly one card.
- `quickDraw` `{ label, pick ("{position}"), faceDown ("{n}", "{total}"), auto, resultTitle, meaning ("{card}"), readingText, reading, again }`:
  the labels of the website's instant three-card draw (`/tarot-reading-online`,
  src/features/reading/quickDrawCopy.ts). The draw itself is on the device: three distinct cards,
  each reversed with 30 %, positions = spread `basic` of the content bundle (past, present,
  future); per card the first three upright keywords and the upright or reversed meaning.
- `rauhnaechte.guide.wishes.printButton`: the label of the wish sheet's print button.
- `yearCard.reflection` `{ labels: { path, questions, example }, cards: [{ id, questions[2–3], example }], method: { title, ours[], differTitle, differ: [{ title, text }], note } }`:
  the year card result beyond the theme (src/core/data/yearCardReflection): the heading of the
  calculation path (`14 + 3 + 2027 = 2044 → 2 + 0 + 4 + 4 = 10 → Wheel of Fortune (X)`, Rider-Waite-Smith
  numerals, 22 → "The Fool (0)"), reflection questions and a practical example per card (22), and the
  page's method section (placeholders already filled). Optional for older bundles.
- `yesNo.cards[].text` is the card's own reason for its answer (src/core/data/yesNoReasons), unique per
  card and language; it no longer always contains the card name.

### GET /api/app/v1/pages/{lang}/{page}

`page` = `about faq why-us`: the website's About, FAQ and "Why 4mytarot" pages as sections of
blocks, like the legal pages (src/features/app/pages.ts). Public, ETag, cached for days and
refreshed with CMS edits (tag `pages`).

```json
{
  "version": "…", "lang": "en", "page": "faq", "eyebrow": "Help & Support", "title": "Frequently Asked Questions",
  "intro": "…", "source": "code",
  "sections": [
    { "id": "general", "title": "General", "eyebrow": null, "blocks": [], "faq": [{ "question": "…", "answer": "…" }] }
  ],
  "cta": { "title": "Still have questions?", "text": "…" }
}
```

- `about`: the CMS text "about/content" when an admin published one (`source: "cms"`, sections
  from its h2 headings, ids `cms-section-N`), else the page's own sections (`platform-profile`,
  `vision`, `offer`, `not`, `philosophy`, `author`); then the long-form explainer
  (content/pages/{lang}/ueber-uns.md) split at its headings (`about-explainer-intro`,
  `about-explainer-N`). `cta: null`.
- `faq`: the five categories of the page (src/features/marketing/faqCategories.ts, ids `general`,
  `astroTarot`, `pricing`, `features`, `privacy`), the questions in `faq`; `cta` = "still have
  questions" (the app offers its contact form and a free reading).
- `why-us`: every section of the page in order (`why-stats`, `why-math`, `why-contexts`,
  `why-styles`, `why-fusion`, `why-elements`, `why-eastwest`, `why-synthesis`, `why-compare`,
  `why-human`), `eyebrow` = the section badge; the hero's clarification is the second paragraph of
  `intro`; `cta` = the page's final call to action (the app links a free reading and Premium).
- Every text key of the page is in the document (server test); pictures and icons are left out.
- `404 not_found` for other pages, `404 unknown_language` for other languages.

## Partner area (milestone 5)

The website's partner portal and partner application for the app. Same data, rules and texts;
server code: `src/features/app/partner.ts` (tested), `src/features/partner/registerHandler.ts`.

### GET /api/app/v1/partner?lang={lang} (bearer)

`401` without a valid bearer (the web cookie is never used), `400 invalid_input` for an unknown
`lang`, `429` over 120 / h per member. A member without the `partner` role (also every rejected
ex-partner) gets `200 { "isPartner": false }`: the app shows the programme and the application.
Partners get the portal (`getPartnerPortalData`, the same numbers as `/api/partners/portal`):

```json
{
  "isPartner": true,
  "partner": { "status": "approved", "firstName": "Luna", "lastName": "Fischer", "company": "…", "country": "Deutschland",
    "email": "partner@…", "discountCode": "LUNA20", "createdAt": "…", "approvedAt": "…", "pausedAt": null,
    "payout": { "iban": "DE89 •••• 3000", "paypal": null } },
  "gate": null, "paused": false,
  "code": "LUNA20", "link": "https://4mytarot.com/?code=LUNA20",
  "stats": { "trials": 3, "monthly": 3, "annual": 3, "upgrades": 1, "pending": 10248, "paidOut": 3392, "lifetime": 13640,
    "redemptions": 8, "newCustomers": 8, "nextPayout": "2026-12-25" },
  "monthly": [{ "month": "2026-01", "value": 0 }],
  "referrals": [{ "id": "…", "customer": "da•••@…", "discountCode": "LUNA20", "createdAt": "…", "converted": true }],
  "commissions": [{ "id": "…", "type": "trial", "status": "pending", "customer": "da•••@…", "gross": 159, "commission": 76,
    "paymentDate": "…", "releaseDate": "…", "statementId": null }],
  "statements": [{ "id": "…", "period": "2026-10", "creditNoteNumber": "KG-2026-000001", "conversionCount": 3, "total": 3392,
    "status": "paid", "payoutDate": "…", "paymentReference": "…", "pdfPath": "/api/partners/statements/{id}/pdf" }],
  "promote": { "discount": "20% off", "discountNote": "Your code gives your audience 20% off.",
    "posts": { "short": "…", "long": "…", "bio": "…" }, "embeds": { "textLink": "<a …>", "button": "<a …>", "banner": "<a …>" },
    "links": [{ "target": "home", "lang": "de", "url": "https://4mytarot.com/de/?code=LUNA20" }] },
  "web": { "account": "https://4mytarot.com/en/partner/dashboard/account/", "dashboard": "https://4mytarot.com/en/partner/dashboard/" }
}
```

- Money in EUR cents; dates ISO. `stats`, `monthly` (12 months, oldest first), `pending`/`paidOut`
  as the website dashboard computes them (`computePartnerStats`, `monthlyCommissions`,
  `nextPayoutDate`). Customer addresses are masked as on the website.
- `gate` = `pending | rejected | noCode` (the website's PartnerGate): then `code`, `link`, `stats`,
  `promote` are `null` and the lists empty. `paused: true` keeps the numbers (a notice on the website).
- Not sent: admin notes, the address, the decrypted IBAN / PayPal address (masked only). Changing
  the profile or the payout method stays on the website (`web.account`): a payout change needs the
  password and is confirmed by e-mail, and the app keeps nothing of this answer on the device.
- `promote`: the share kit in `lang` (website `partner.share.*` texts, `buildPosts` / `buildEmbeds`,
  embeds with `rel="sponsored noopener"`), and the link builder's links for every language, only to
  pages that sell nothing (home, daily card, reading, horoscopes); the website's builder also offers
  the pricing and premium pages, the app does not (App Store rule 3.1.1).
- Not cached (`no-store`).

### GET /api/partners/statements/{id}/pdf (bearer)

The website's endpoint, unchanged: it already authenticates the bearer (`requireRole('partner')`
through the session layer) and checks that the credit note belongs to the caller. `200
application/pdf` · `401` · `403` (no partner role) · `404 not_found` (not theirs, or no PDF stored
yet: `pdfPath` is then `null`). The app downloads it to its cache and opens Quick Look / the
share sheet.

### POST /api/app/v1/partner/register

The website's application (`/api/partners/register`) for app requests, which carry no Origin and
no session (applicants have no account yet). Same handler: body
`{ firstName, lastName, company|null, address, country, email, iban|null, paypalEmail|null,
socialMediaLink|null, termsAccepted: true, taxConfirmed: true, locale }` → `200 { success: true }`
· `400 { error: "invalid_fields", fields } | payout_method_required | invalid_paypal_email |
confirmations_required` · `403 forbidden` for a stated foreign Origin · `409 already_registered |
email_exists` · `429 rate_limited` (5 / h per IP) · `500 registration_failed`. The website route
still requires its own Origin (cookie requests are not weakened; server test).

### Left to the website

- **Set password** from the approval mail (`/{lang}/partner/set-password?token=…`): the endpoint
  consumes a one-time token and signs in with a cookie session; the page stays on the website (it
  must not be claimed as a universal link). Afterwards the partner signs in in the app.
- **Profile and payout details** (`/{lang}/partner/dashboard/account/`): see above.
