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

## Astrology, moon, tools, lexicon, insights (milestone 3)

All public endpoints below need no token, answer unknown languages with
`404 { "error": "unknown_language" }` and bad query values with `400 { "error": "invalid_input", … }`.
`lang` is `de | en | es | it | fr | tr`; signs are the English keys
`aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces`.
Every text comes from the website's own data (nothing is written for the app). Dates are Zurich
days `YYYY-MM-DD`; instants are ISO strings in UTC (the website shows them in Europe/Zurich time).
Texts are plain strings: render them as text, never as HTML.

### GET /api/app/v1/horoscope/{lang}/{sign}?period=day|tomorrow|week|month|year

`period` defaults to `day`. `&year=YYYY` is allowed with `period=year` only. Unknown sign:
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
- Premium members' personal horoscopes stay on `/api/personal/*` (bearer works there unchanged).
  The life-area pages (love/career/finance/health) are not a separate period: their text is the
  matching section of the generated day text (`love`, `career`, `money`, `wellbeing`).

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
(`content/pages/<lang>/zodiac-<sign>.md`) are not part of this bundle.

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

Also listed in `.env.example` and `docs/OPERATIONS.md`. After deploying run `npm run db:indexes`
(new collections `pushDevices`, `revenuecatEvents`, `appleTokens`).
