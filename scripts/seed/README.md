# Local demo data (`npm run seed`)

Fills the **local** MongoDB with realistic demo data so every page and every role's
dashboard has real content. Local development only — the script refuses to run unless
`MONGODB_URI` points at localhost / 127.0.0.1 (override: `--force`, never for production).

```bash
npm run seed                      # v1 content snapshot + demo accounts and their data
npm run seed -- --skip-content    # demo data only, keep the content collections as they are
npm run seed -- --reset-demo      # remove the demo data, seed nothing
npm run seed:verify               # counts + password check + entitlements of every demo account
npm run seed:store                # + store.<lang>@4mytarot.test: one premium account per language for the store screenshots
```

Environment: `.env.local` (`MONGODB_URI`, `MONGODB_DB`). The content step runs
`scripts/migrate/content.ts --offline` and needs the snapshot in `.data/v1-export`.

## Accounts

All accounts use the reserved `@4mytarot.test` domain and the same local password.
The admin has **no 2FA** enrolled (2FA is optional; it can be enrolled in the admin's security settings).

Log in at `/de/anmelden/` (member area `/de/mein-bereich/`), `/admin/login/` (admin) —
the partner portal is `/de/partner/dashboard/` after a normal login.

| E-mail | Password | Role | What the account has |
|---|---|---|---|
| admin@4mytarot.test | `Demo-Passwort-2026!` | admin | manual yearly grant (premium everywhere), no 2FA enrolled |
| premium@4mytarot.test | `Demo-Passwort-2026!` | user (yearly subscriber) | active yearly subscription (upgraded from monthly), WILLKOMMEN10 used; 14 saved readings (all layouts); astro chart (de: Widder / Fische-Mond / Waage-AC), 3 compatibility analyses; 42 personal AI texts (11 types: horoscopes, impulses, monthly, annual reading, summary) |
| credits@4mytarot.test | `Demo-Passwort-2026!` | user (reading credits) | 3 unused premium-reading credits (2 bought, 1 admin grant), 2 used; astro chart (en: Leo / Capricorn moon), 1 compatibility analysis, 3 saved readings |
| trial@4mytarot.test | `Demo-Passwort-2026!` | user (trialing) | 7-day trial (status trialing, 1.99 € fee paid, then 9.90 €/month); 7 personal AI texts (en) |
| free@4mytarot.test | `Demo-Passwort-2026!` | user (free) | no purchases, 1 compatibility analysis; 3 saved 3-card readings |
| unverified@4mytarot.test | `Demo-Passwort-2026!` | user (e-mail not verified) | emailVerified null (es), verification mail sent twice — login answers 403 email_not_verified |
| blocked@4mytarot.test | `Demo-Passwort-2026!` | user (blocked) | isBlocked, refunded (charged-back) monthly invoice — login answers 403 blocked |
| partner@4mytarot.test | `Demo-Passwort-2026!` | partner (approved) | partner portal /de/partner/dashboard/ + normal member area, no subscription; code LUNA20 (20 %), 8 referred customers, commissions: 7 settled / 1 released / 2 pending / 1 reversed; statements: last month paid (33.92 €), this month open (37.68 €); IBAN on file |
| bewerbung@4mytarot.test | — | partner application (pending) | no account yet (approve it in /admin → Partner); abgelehnt@ is a rejected one |
| anna.meier, thomas.klein, julia.schneider, markus.wagner, sophie.laurent, david.weiss, elena.rossi, felix.braun @4mytarot.test | `Demo-Passwort-2026!` | user (referred by LUNA20) | trial / monthly / yearly / upgrade / refunded — the partner’s 8 customers |
| clara.neumann … emre.demir @4mytarot.test | `Demo-Passwort-2026!` | user × 25 | ordinary users over 6 months, all 6 languages, some subscriptions/purchases |

The blocked account cannot log in (403 `blocked`), the unverified one gets 403
`email_not_verified` — both on purpose.

## What else is seeded

- **Commerce:** subscriptions (trialing, active monthly/yearly, past_due, canceled, manual grant),
  purchases (invoices, trial fees, premium-reading credits used/unused, a refund), coupons
  `WILLKOMMEN10`, `SOMMER25` (expired), `WINTER5` (amount), partner coupon `LUNA20` and their
  redemptions. Entitlements follow `src/server/entitlements.ts`.
- **Affiliate:** partner Luna Fischer (approved), 8 referrals, commissions in every status,
  one paid and one open commission statement (credit notes `KG-<year>-…`, counter `creditNote`
  raised accordingly), a pending and a rejected application.
- **Readings:** saved readings (all layouts, translated topic labels as the tool saves them),
  ~400 reading sessions over six months (dashboard charts), astro chart analyses,
  compatibility analyses computed with the real compatibility tables.
- **Personal AI content:** produced by the app's own generators (`src/features/personal/generators`)
  with a stand-in for the AI call, so every document has the exact v1 row shape: daily/weekly
  horoscopes, life-area horoscopes, morning impulses, tarot-astro fusion, weekly energy,
  weekly-impulse and monthly-message archives, monthly outlook, annual reading, personal summary.
- **Blog:** 3 published posts (de + en, partly es/fr/it/tr) and one draft. The public blog
  pages are cached (`'use cache'`): restart the dev server or rebuild to see them.
- **System:** e-mail log (every type; sent / failed / skipped), admin audit trail, cron job runs.

## How demo data is recognised

Demo documents have deterministic ObjectIds with the marker `5eedc0ffee` in bytes 5–9
(the timestamp part is the document's real creation time). `--reset-demo` and every run
delete exactly those, plus anything belonging to a `@4mytarot.test` account (e.g. readings
saved while clicking through the demo). Everything is relative to the moment of the run
(today's horoscope, this month's statement), so re-run the seed when the data looks stale.

_This file is rewritten by `npm run seed`._
