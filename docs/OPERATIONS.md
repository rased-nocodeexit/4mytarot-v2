# Operations: scheduled jobs, Stripe, environment

**Production runs on PM2 + nginx + MongoDB Community** (no Docker): server setup, automatic
deployment, backups and everyday commands are in `deploy/README.md`. There the jobs below are
in `/etc/cron.d/4mytarot` (`deploy/cron.d-4mytarot`), the after-deploy pings are part of the
deploy command, and settings live in `/srv/4mytarot/shared/.env`. The Coolify notes in this
file apply only to the Docker alternative.

## Scheduled jobs

Every job is a route handler: `POST /api/cron/<job>`, authorised by
`Authorization: Bearer $CRON_SECRET` (or by a signed-in admin from the admin panel). Jobs
are idempotent. `emailLogs` is the send ledger. Commissions and statements carry their own
state. A per-job lock (`jobLocks`) answers `409 {"locked":true}` when the previous tick is
still running. Every run is recorded in `jobRuns` (start, end, ok, result, error).

All schedules are in **UTC**, exactly like v1's pg_cron jobs (pg_cron runs in UTC): same
expressions, same slots. Coolify scheduled tasks use the server time zone — keep the server on
UTC (the default) or convert. (Calendar days inside the jobs — "this week", "new-moon day" —
follow Europe/Zurich, `src/features/personal/period.ts`.)

| Job (`<job>`) | v1 function | Schedule (UTC) | Cron expression | What it does |
|---|---|---|---|---|
| `send-weekly-impulse-emails` | send-weekly-impulse-emails | Mondays, every 5 min 06:00–21:55 | `*/5 6-21 * * 1` | Up to 6 mails per tick to opted-in subscribers not yet mailed this week. Generates the impulse first (`generatePersonalContent`). |
| `send-monthly-message-emails` | send-monthly-message-emails | 1st of the month, every 5 min 06:00–21:55 | `*/5 6-21 1 * *` | Same for the monthly message. |
| `send-new-moon-emails` | send-new-moon-emails | daily, every 5 min 10:00–11:55 | `*/5 10-11 * * *` | Does nothing unless it is a new-moon day. Otherwise mails users with lunar-event mails enabled, 6 per tick. |
| `send-daily-horoscope-emails` | — (new in v2) | daily, every 5 min 05:00–09:55 (06:00–10:55 Zurich in winter) | `*/5 5-9 * * *` | Free daily horoscope to confirmed `newsletterSubscribers` and members with the "daily horoscope" switch on (sun sign from the profile; members without a sign are skipped). 6 mails per tick, each address at most once per Zurich day (emailLogs type `daily_horoscope`, keyed by address, so a member who also subscribed gets one mail). Mails carry `List-Unsubscribe` + `List-Unsubscribe-Post` (one-click). Also deletes unconfirmed sign-ups whose 7-day link has expired. See the note below. |
| `generate-horoscopes` | — (new in v2) | every 30 min 19:00–04:00 UTC (21:00–05:00 Zurich all year) | `*/30 19-23,0-3 * * *` + `0 4 * * *` | Generated public daily / weekly horoscopes (src/features/astro/fresh, collection `horoscopeTexts`). Idempotent: writes only missing texts for today and tomorrow (after 20:00 Zurich also the day after), this week, and on Sat/Sun next week; 12 signs × the languages switched on in admin → KI-Einstellungen. One AI call per text with one retry; soft deadline 200 s per run (+ at most one 90 s AI call, under the 300 s curl limit), stops on fatal AI errors. `{"dryRun":true}` counts the gaps and returns a sample prompt without calling the AI. |
| `day-rollover` | — (new in v2) | 22:00, 22:03, 23:00, 23:03 (Zurich midnight is 22:00 UTC in summer, 23:00 in winter) | `0,3 22,23 * * *` | Marks the cache tag `zurich-day` (src/features/astro/shared.ts) stale: every page that reads today's date (daily, tomorrow's, weekly and life-area horoscopes, the horoscope hub, moon calendar, retrogrades, Chinese year, the astro sitemap, the app's horoscope API) is rebuilt on its next request. The same cron line then runs `check-dated-pages` and empties nginx's page cache (`4mytarot-cache-clear`). Running it at an hour that is not midnight only rebuilds the pages. |
| `check-dated-pages` | — (new in v2) | right after `day-rollover` and after every `generate-horoscopes` run, same cron lines | (same lines) | Opens all 516 dated horoscope pages (6 languages × hub, tomorrow hub, and per sign: today, tomorrow, week, four life areas) on the app itself, twice: the first request has a stale page rebuilt (spaced over about 20 s), the second reads the result; `/sitemap-astro.xml` is asked for twice as well. Compares the first `<time>` of each page with the day it must show (today, tomorrow, or the week's Monday); pages still wrong are asked again up to four times. If any stays wrong the run fails (HTTP 500, a line in `/var/log/4mytarot-cron.log`, the paths in the `jobRuns` collection and the PM2 error log). By hand: `4mytarot-cron check-dated-pages`. |
| `convert-trial-subscriptions` | convert-trial-subscriptions | daily 05:10 | `10 5 * * *` | Reconciles every subscription with Stripe, relabels converted trials, backfills missed invoices, sends the trial-conversion mail once. Body `{"dryRun":true}` for a preview. |
| `send-payment-failed-emails` | send-payment-failed-emails | daily, every 5 min 08:00–08:55 | `*/5 8 * * *` | Dunning mail for `past_due` subscriptions, at most once every 3 days per address, with a customer-portal link. |
| `send-daily-card-push` | — (new in v2, mobile apps) | every 5 min, all day | `*/5 * * * *` | Daily-card reminder through the Expo Push API to every app device whose local reminder time (`pushDevices.dailyCardTime`, in the device's time zone) has come within the last 30 minutes and that had none this local day; text in the device language, batches of 100, `DeviceNotRegistered` tokens are deleted. Usually at the first tick at or after the chosen time (≤ 5 min late); a lost tick is caught up by the next one. `{"dryRun":true}` only counts the due devices. See docs/app/API.md. |
| `release-affiliate-commissions` | release-affiliate-commissions | daily 06:20 | `20 6 * * *` | `pending` → `released` once the 20-day refund window has passed. |
| `run-affiliate-settlement` | run-affiliate-settlement | 25th of the month 07:00 | `0 7 25 * *` | Credit notes for partners with ≥ €10 released, writes the PDFs to the `commission-notes` bucket; smaller totals roll over. Body `{"dryRun":true}`. |
| `sitemap-health-check` | sitemap-health-check | daily 04:30 (v1 had no fixed slot; pick any) | `30 4 * * *` | Validates `/sitemap.xml` and every part, mails `ALERT_EMAIL` on errors. |
| `indexnow` | scripts/search-console.mjs `indexnow` | after each deploy, and daily 05:30 | `30 5 * * *` | Pings IndexNow with the sitemap URLs whose `lastmod` falls in the last 26 h, or with `{"urls":[…]}` (only URLs that are in the sitemap). |
| `search-console-sitemap` | scripts/search-console.mjs `submit-sitemap` | after each deploy, and weekly | `0 6 * * 1` | Resubmits `/sitemap.xml` to Search Console (`GSC_CREDENTIALS`, `GSC_SITE`). |
| `seo-weekly-snapshot` | new in v2 | weekly, Wednesday | `30 5 * * 3` | Search Console snapshot of the week just ended (totals, languages, top 10/20/50 queries, main keywords, index status of the 36 priority URLs, sitemaps) for the admin page "SEO-Erfolgskontrolle"; the first run also reconstructs the 16 weeks before (`GSC_CREDENTIALS`, `GSC_SITE`). |
| `revalidate-content` | — (new in v2) | not scheduled; called by the maintenance scripts | — | Drops the cached lexicon and card-article pages, the sitemap and the slug index after a script wrote to the database (the admin does this itself on every save). |

**Daily horoscope and the SMTP limit.** All job mails share one allowance of 80 mails per
hour (`EMAILS_PER_HOUR` in `src/server/mailer.ts`); over it a mail is logged
`skipped`/`rate_limited` and the job stops for that tick. At 6 mails per 5-minute tick the
daily horoscope reaches about **70 recipients per hour**, so the 05:00–09:55 window delivers at
most ~350 a day — less on Mondays, the 1st of the month and new-moon days, when other jobs use
the same allowance. Whoever is not reached by 09:55 gets no mail that day (the ledger resets at
Zurich midnight). **A larger list needs a higher SMTP limit** (a provider plan with more mails
per hour, then raise `EMAILS_PER_HOUR` and `MAX_EMAILS_PER_RUN` in
`src/features/jobs/batch.ts`) or a wider window. Confirmation mails (`newsletter_confirm`) are
exempt from the shared limit like verification mails, but capped at 30 per hour, one per address
every 10 minutes and 3 per address per day (`src/features/newsletter/server.ts`).

Sign-up is double opt-in: `POST /api/newsletter/subscribe` → confirmation mail →
`GET /api/newsletter/confirm?token=` (a small page with one button; GET changes nothing, so mail
scanners that open links cannot confirm) → the button's same-origin `POST` → confirmed. `GET` or RFC 8058 `POST
/api/newsletter/unsubscribe?token=` ends it. Each `newsletterSubscribers` row keeps the consent
record (time, hashed IP, consent-text version, page); unsubscribed rows stay as proof of consent
and withdrawal, unconfirmed rows are deleted by the job once their link expires.

URL inspection stays a CI job, as in v1: `.github/workflows/search-console.yml` runs
`scripts/search-console.mjs inspect` daily at 03:30 UTC (about an hour against Google's daily
quota; report as a pinned issue comment + CSV artifact). Repository secrets `GSC_CREDENTIALS`
and `GSC_SITE`.

### After every deploy (v1 search-console-deploy.yml)

Set this as the Coolify **post-deployment command** of the app (it runs in the container once
the new build serves): changed pages to IndexNow and the sitemap to Google.

```sh
node -e 'for (const j of ["indexnow","search-console-sitemap"]) fetch("http://localhost:3000/api/cron/"+j,{method:"POST",headers:{authorization:"Bearer "+process.env.CRON_SECRET,"content-type":"application/json"},body:JSON.stringify({sinceHours:26})}).then(r=>console.log(j,r.status),e=>console.log(j,String(e)))'
```

(The image is Alpine without curl; `node` is there. The scheduled tasks above work the same way
with `node -e` if curl is missing in the container — or run them from the Coolify host.)

### Coolify scheduled-task command

Add one scheduled task per job on the app resource, with the cron expression from the table:

```sh
curl -fsS -X POST "$SITE_URL/api/cron/send-weekly-impulse-emails" \
  -H "Authorization: Bearer $CRON_SECRET" -H "Content-Type: application/json" -d '{}' \
  --max-time 300
```

Swap in the job name for each task. When the task runs inside the app container, use
`http://localhost:3000` in place of `$SITE_URL` to skip the proxy. Dry runs:
`-d '{"dryRun":true}'`. IndexNow for specific URLs: `-d '{"urls":["https://4mytarot.com/de/…/"]}'`.

## Content maintenance scripts (v1 scripts/*.ts)

v1's maintenance scripts, rewritten for MongoDB and a running build (`scripts/maintenance/`).
Where v1 read the pre-rendered `dist/`, v2 crawls a build from its sitemaps (`--base`), and
"does this link exist?" is answered by the route registry plus the published slugs — the rule
the proxy applies. Database writes keep a content revision (undo in the admin's history) and
then call the `revalidate-content` job when `--base` (or `SITE_URL`) and `CRON_SECRET` are set.

| Command | What it does |
|---|---|
| `npm run audit-longform [-- --no-db]` | Checks `content/guides`, `content/pages`, `content/cards`: parses, length, no h1/HTML, language, title/description length, yes/no answer of card files, every internal link answers 200. Exit 1 on a failing file. |
| `npm run audit-articles -- --base=<build>` | Per-article SEO audit of every published card article (19 checks); writes `docs/seo/SEO-TRACKER.md` (AUDIT block), `docs/seo/articles/<lang>.md`, `docs/seo/article-audit.json`. |
| `npm run check-links -- --base=<build> [--limit=N]` | Broken internal links, pages with fewer than 3 inbound links, non-German pages that read as German. Exit 1 on broken links or orphans. |
| `npm run validate-sitemap -- --base=<build> [--sitemaps=<origin>]` | Every sitemap URL as Googlebot: 200, HTML, self-canonical, indexable, title, one h1, `<html lang>`. Writes `docs/seo/sitemap-validation-<label>.md` and the SITEMAP block of the tracker. |
| `npm run generate-sitemaps -- --base=<build> [--out=…]` | Snapshot of every served sitemap file (default `.data/generated-sitemaps`). |
| `npm run apply-article-fixes [-- --dry-run]` | Copies `content/article-fixes/` into `cardArticles` (title, description, text, list modules). |
| `npm run regenerate-content -- --dry-run` | Lists lexicon entries / card articles in the wrong language, thin, broken or flagged by the last `audit-articles`; without `--dry-run` rewrites them with the admin's Gemini generators (`GEMINI_API_KEY`), keeping slug and published state. `--only=lexicon\|articles`, `--lang=en`, `--limit=N`. |
| `npm run restore-lexicon-rows [-- --apply]` | Puts lexicon entries that lost their live slug or were unpublished back on the URL v1 served (`fixtures/v1-urls.txt` or `--urls=`), with a 301 from the slug they had. |
| `npm run admin:2fa-reset -- --email=… [--yes]` | Removes an admin's two-factor setup when phone and recovery codes are lost, and signs the account out everywhere (`scripts/ops/admin-2fa-reset.mjs`, plain JS; in the production container: `node ops/admin-2fa-reset.mjs …`). Without `--yes` it only shows the state. |

Writes are recorded under `--by=<admin email>`, else the first admin, else "maintenance-script".
`<build>` is a running server, e.g. `npm run e2e:server` (port 4811) or `npm start`.

## Stripe

- Webhook endpoint (unchanged from v1): `https://4mytarot.com/api/stripe-webhook`. Events:
  `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
  `checkout.session.expired`, `customer.subscription.created|updated|deleted`, `invoice.paid`,
  `invoice.payment_succeeded`, `charge.refunded`, `charge.dispute.created`.
- Payment methods: no `payment_method_types` is set, so the Dashboard's automatic methods
  apply (card, Klarna, Sofort, SEPA). Delayed methods are booked on
  `async_payment_succeeded`.
- Without `STRIPE_SECRET_KEY`, checkout, portal and verify answer `503 stripe_not_configured`.
  Subscription sync falls back to the mirrored MongoDB rows. The webhook still verifies
  signatures with `STRIPE_WEBHOOK_SECRET`.
- Prices and products are in `src/features/billing/catalog.ts`. The product → tier map is
  `PRODUCT_TIERS` in `src/server/entitlements.ts`.

## Environment variables

| Variable | Used by | Notes |
|---|---|---|
| `STRIPE_SECRET_KEY` | checkout, verify, portal, sync, trial reconciler, dunning | `sk_live_…` / `sk_test_…` |
| `STRIPE_WEBHOOK_SECRET` | `/api/stripe-webhook` | `whsec_…` of the endpoint |
| `CRON_SECRET` | `/api/cron/*` | long random string; jobs refuse every call when unset (except admins) |
| `SITE_URL` | return URLs, links in mails, IndexNow host | `https://4mytarot.com` |
| `SITEMAP_HEALTH_BASE_URL` | sitemap health / IndexNow fetches | optional, e.g. `http://localhost:3000` |
| `ALERT_EMAIL` | sitemap alert | default `kontakt@4mytarot.com` |
| `INDEXNOW_KEY` | IndexNow | default `ed91499583f263e763283fe21808392b` (file in `public/`) |
| `GSC_CREDENTIALS`, `GSC_SITE` | Search Console submit | service-account JSON; `sc-domain:4mytarot.com` |
| `SETTINGS_ENCRYPTION_KEY` | partner IBAN and PayPal address at rest | base64 32-byte key (same key as the SMTP password) |
| `JOB_MAIL_DELAY_MS` | mail jobs | optional, default 2000 ms between mails |
| `S3_*` | credit-note PDFs (`commission-notes`, private) | see `src/server/storage.ts` |
| `SMTP_*` / settings doc `smtp` | all mails | see `src/server/mailer.ts` |
| `GEMINI_API_KEY` | weekly impulse / monthly message texts | via `generatePersonalContent` |
| `MONGODB_URI`, `MONGODB_DB` | everything | |
| `RATE_LIMIT_SALT` | rate limits, newsletter consent, visitor statistics | long random string, set before launch and never changed: it keys the hashed IPs, so a new value makes every visitor count as new (all-time and new-visitor numbers restart) |

| `TRUSTED_IP_HEADER` | rate limits, visitor statistics | leave empty behind Coolify's proxy (Traefik or Caddy) or nginx: the last `x-forwarded-for` entry is used. Set it only when another header carries the client IP (`cf-connecting-ip` behind Cloudflare, `x-real-ip`) |
| `GOOGLE_IOS_CLIENT_ID`, `GOOGLE_ANDROID_CLIENT_ID` | app sign-in with Google (`/api/app/v1/auth/native`) | OAuth client ids of the iOS / Android app; `GOOGLE_CLIENT_ID` is accepted as audience too. None set = native Google sign-in answers 404 |
| `APPLE_BUNDLE_ID` | app sign-in with Apple | the iOS bundle id (audience of native Apple ID tokens); `APPLE_CLIENT_ID` is accepted too. Token revocation on account deletion (App Review 5.1.1(v)) also needs `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` (a key with Sign in with Apple enabled for the App ID) and `SETTINGS_ENCRYPTION_KEY` (refresh tokens are stored encrypted in `appleTokens`) |
| `REVENUECAT_WEBHOOK_SECRET` | `/api/app/v1/billing/revenuecat` | the exact Authorization header value set in RevenueCat → Integrations → Webhooks (e.g. `Bearer <long random>`); unset = endpoint answers 404 |
| `REVENUECAT_PRODUCT_TIERS` | RevenueCat webhook | optional `id=monthly,id=yearly` for store products beyond the built-in `premium_monthly` / `premium_yearly` |
| `REVENUECAT_SECRET_API_KEY` | account deletion | optional RevenueCat v1 secret key (`sk_…`): the account's RevenueCat customer is deleted with the account (best effort); unset = skipped |
| `EXPO_ACCESS_TOKEN` | `send-daily-card-push` | optional; only when enhanced push security is on for the Expo project |
| `APPLE_TEAM_ID` + `APPLE_BUNDLE_ID` | `/.well-known/apple-app-site-association` | universal links: website pages with an app screen (lexicon, horoscopes, spreads, legal pages, shared analyses, the password reset page …, all six languages) open the iOS app (reset mails link to the reset page with ?token=: with the app installed it opens the app's reset screen, otherwise the website form as before; new claims reach iPhones when Apple's CDN refetches the file, Android needs a new store build for its intent filters); also offers saved 4mytarot.com passwords in the app. Unset = the file answers 404. Served as `application/json` without redirect (the proxy skips `/.well-known/`); check with `curl -I https://4mytarot.com/.well-known/apple-app-site-association` and Apple's CDN `https://app-site-association.cdn-apple.com/a/v1/4mytarot.com` |
| `ANDROID_PACKAGE`, `ANDROID_CERT_SHA256` | `/.well-known/assetlinks.json` | Android App Links: the app's package name and the SHA-256 fingerprint(s) of its signing certificates, comma separated (Play Console → App integrity → App signing key, plus the EAS upload key for internal builds). Unset = 404. Check with Google's `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://4mytarot.com&relation=delegate_permission/common.handle_all_urls` |
| `ADMIN_MFA_OPTIONAL` | admin | leave unset in production: admins must enrol two-factor authentication before anything but the security page works. `1` only for local e2e runs with throwaway admins |

**Client IP (rate limits, visitor statistics), without Cloudflare.** The app sits behind one reverse proxy (Coolify's Traefik or Caddy, or nginx) and reads the **last** `x-forwarded-for` entry: the address that proxy saw. Entries in front of it, and headers such as `cf-connecting-ip`, can be sent by any client and are ignored (`src/server/clientIp.ts`). Two things must hold on the server:

1. **The app is reachable only through the proxy.** In Coolify leave "Ports Mappings" of the application empty (only "Ports Exposes": 3000), so the container port is not published on the host; let the firewall allow 80/443 (and SSH) only. Anyone who could reach port 3000 directly could send their own `x-forwarded-for` and get a fresh rate-limit budget per request (login, sign-up, reset, 2FA codes).
2. **The proxy writes the real address.** Traefik and Caddy do this out of the box; for nginx: `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`.

Check after deploying: `/admin/security/` shows "Der Server sieht dich unter der IP-Adresse …". It must be your public IP (compare with any "what is my IP" page). An internal address (10.x, 172.x, 192.168.x) or "—" means the proxy does not pass the address on: then every visitor shares one rate-limit budget (logins get blocked for everyone at once) and the visitor statistics count one visitor.

Without Cloudflare there is no DDoS filter or WAF in front. The app's own limits cover logins, sign-ups, mails, contact form, AI calls and request sizes; for volume attacks rely on the hosting provider's network protection and, if wanted, a rate limit in the proxy. Behind Cloudflare later: set `TRUSTED_IP_HEADER=cf-connecting-ip` and let the server accept traffic from Cloudflare only.

**Admin two-factor authentication** is mandatory in production (`ADMIN_MFA_OPTIONAL` unset). It needs `SETTINGS_ENCRYPTION_KEY` (the authenticator key is stored encrypted with it).

- **Setting up:** after deploying, each admin signs in at `/admin/login/` and is sent to `/admin/security/`: scan the QR code with an authenticator app (Google Authenticator, Aegis, 1Password …), confirm with a code, and store the 8 recovery codes (shown once). Until then no other admin page, action or admin API works.
- **Signing in:** every new admin session asks for the 6-digit code (or one recovery code, each works once). Codes cannot be reused; 10 tries per 15 minutes.
- **Lost phone, codes still there:** sign in with a recovery code, then "2FA deaktivieren" and set it up again on the new phone.
- **Lost phone and codes:** in the app container (Coolify → the application → Terminal) run `node ops/admin-2fa-reset.mjs --email=<admin e-mail>` to see the state, and with `--yes` to remove the 2FA setup and sign the account out everywhere; the next sign-in sets 2FA up again. From a checkout with the production database settings the same is `npm run admin:2fa-reset -- --email=… --yes`. Only someone with a shell on the server can do this; it is written to the admin audit log.
- `SETTINGS_ENCRYPTION_KEY` must never change: with another key the stored authenticator keys (and SMTP password, IBANs) cannot be read, and every admin would need the reset above.

## Cut-over notes

- Seed the credit-note counter with v1's sequence value so numbers keep going up:
  `db.counters.updateOne({_id:'creditNote'},{$set:{value:<last v1 nextval>}},{upsert:true})`.
- v1 commission status `cancelled` is stored as `reversed`.
- Stripe objects created by v1 carry Supabase UUIDs in `metadata.user_id` and `coupon_id`. The
  webhook resolves them through `users.legacyId` and `coupons.legacyId`.

### Account migration runbook (from a dump — no database access needed)

The v1 database never has to be reachable from outside: whoever runs the v1 server makes a dump
and a copy of the storage folder, and v2's script migrates from those files.

1. **On the v1 server** (self-hosted Supabase; the database container is usually `supabase-db`):

   ```sh
   docker exec supabase-db pg_dump -U postgres --data-only --no-owner --no-privileges \
     -t 'public.*' -t auth.users -t storage.objects -t storage.buckets postgres > v1-data.sql
   # storage files (media, e-mail assets, credit notes): the storage volume, e.g.
   tar czf v1-storage.tgz -C volumes/storage .
   ```

   The dump holds personal data and password hashes: move it encrypted, delete it after cutover.
2. **Proof without real data** (any machine): `npm run migrate:rehearse` must end with
   `REHEARSAL PASSED` (v1 schema in PGlite, invented data, both the database and the dump path).
3. **Rehearsal** into a scratch database (twice, on different days), after unpacking the storage
   copy into `./v1-storage`:

   ```sh
   MONGODB_URI=… MONGODB_DB=4mytarot_rehearsal npm run migrate:from-dump -- --dump=v1-data.sql --storage-dir=./v1-storage
   ```

   It loads the dump into an in-process Postgres (`scripts/migrate/v1-dump.mts`, schema from
   `scripts/migrate/v1/schema.sql`), runs `accounts.ts`, then `verify.ts` (counts, money sums in
   cents, 50 random rows per table with all references, every document against its v2 schema) and
   ends with `MIGRATION OK` or the list of differences. `--dry-run` only loads and counts.
4. **Cutover:** freeze v1 writes (maintenance page), make a fresh dump + storage copy, run step 3
   against the production MongoDB (with `S3_*` set, so the files go to object storage). Reruns are
   safe: documents are upserted by `legacyId`.
5. The script skips data of soft-deleted v1 accounts and e-mail log rows with types v2 does not
   know (it prints how many). It stops before writing if two v1 accounts differ only in the case of
   their e-mail address — merge those in v1 first.
6. v1 accounts without a password have `passwordHash: null` and sign in via "forgot password" or
   Google/Apple. Everyone else keeps their password (GoTrue bcrypt hashes are accepted and
   upgraded to scrypt on the first login).
7. A new v1 migration before cutover: `npm run migrate:schema-snapshot` (needs the v1 checkout next
   to v2), then step 2 again. With direct database access instead of a dump,
   `SUPABASE_DB_URL=… npx tsx --conditions=react-server scripts/migrate/accounts.ts` and
   `npm run migrate:verify` do the same.
