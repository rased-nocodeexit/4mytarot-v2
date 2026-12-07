# Influencer & Affiliate System — 4mytarot.com (MVP)

**Status:** Implementation spec + design of record
**Currency:** EUR only (no multi-currency)
**Principle:** Reuse the existing discount-code infrastructure. Never break the existing
checkout / subscription / email flows — all affiliate logic is *additive* and every hook
into the live payment path is wrapped so a failure can never break a customer's checkout.

---

## 📖 Legend & Glossary

Decodes the status values, types, symbols and terms used throughout this document, the DB,
the dashboards and the CSV/PDF exports.

### Roles (`app_role` enum)
| Value | Meaning |
|---|---|
| `user` | Normal customer. |
| `admin` | Back-office (Toni) — full access to the admin partner section. |
| `partner` | Influencer/affiliate — access to the partner portal only. Granted on approval. |

### Partner status (`partners.status`)
| Value | Badge | Meaning |
|---|---|---|
| `pending` | 🟠 amber | Registered, awaiting admin approval. No code, no account yet. |
| `approved` | 🟢 green | Live: code + tracking link + login active, earning commissions. |
| `paused` | ⚪ slate | Temporarily disabled — code deactivated, no new attribution. Reversible. |
| `rejected` | 🔴 red | Declined — code deactivated. |

### Commission status (`commissions.status`)
| Value | Meaning |
|---|---|
| `pending` | Earned but inside the 20-day refund window — not yet payable. |
| `released` | Refund window passed → eligible for the next monthly settlement. |
| `settled` | Placed on a credit note (statement). Awaiting / included in a payout. |
| `cancelled` | Refunded before payout → no commission paid. |

### Statement status (`commission_statements.status`)
| Value | Meaning |
|---|---|
| `open` | Credit note generated; on the CSV export; awaiting Toni's manual transfer. |
| `paid` | Transferred — `payout_date` + `payment_reference` recorded. |

### Commission / conversion types (`commissions.type`)
| Value | Trigger | `gross` |
|---|---|---|
| `trial` | Trial checkout (the €1.99 fee is collected) | fee paid |
| `monthly` | First monthly payment (direct signup or post-trial charge) | amount paid |
| `annual` | First annual payment (direct signup) | amount paid |
| `upgrade` | Monthly→annual upgrade within 45 days | prorated difference paid |
| `refund_adjustment` | Refund on an already-settled commission | negative (nets next credit note) |

### Terms
| Term | Meaning |
|---|---|
| **Attribution** | Linking a customer to a partner — done **only** via the discount code. |
| **Referral** | The stored attribution row (`partner_referrals`): one customer ↔ one partner, first-touch. |
| **New customer** | No completed purchase before this checkout began (existing customers get the discount but no commission). |
| **gross** (`gross_payment_amount`) | Amount actually collected from the customer (net of their 20 % discount). |
| **commission** | `gross × 0.95 × 0.50`, EUR, rounded to cents. |
| **Release window** | 20 days after payment before a commission becomes payable (refund buffer). |
| **Settlement run** | The monthly job (25th) that turns released commissions into credit notes. |
| **Credit note** | The monthly PDF statement paid to the partner. |
| **Minimum payout** | €10 — smaller totals roll into the following month. |

### Symbols & formats
| Symbol | Meaning |
|---|---|
| `KG-YYYY-NNNNNN` | Credit-note number (e.g. `KG-2026-000123`); `KG` = *Kommissions-Gutschrift*. |
| `€` / `EUR` | The only currency in the system. |
| `YYYY-MM` | Settlement period label (e.g. `2026-07`). |
| ✓ / → | "covered / satisfied" and "leads to / flows into". |
| 🟠🟢⚪🔴 | Dashboard status badge colours (see tables above). |

---

## 1. Overview

Influencers ("partners") get a **personal discount code** and a **personal link**. Customers
who use the code get **20 % off**; the partner earns a **one-time commission per referred new
customer**. Payouts are manual (Toni), driven by a monthly CSV + PDF credit notes.

Attribution is **exclusively via the discount code** — no cookies, no referrer tracking. Each
code belongs to exactly one partner. The convenience link `https://4mytarot.com/?code=CODE`
just pre-fills the code; remove the code → no discount and no commission.

### Commission formula

```
commission = round(gross_payment_amount × 0.95 × 0.50, 2)   // EUR
```

`gross_payment_amount` = the amount actually **collected** from the customer for that payment
(i.e. net of their 20 % discount), read from Stripe `amount_paid` / `amount_total`. This is
what `purchases.amount` already stores (in cents). We store the EUR value on the commission.

### Commissionable events (one-time each, **no recurring**)

| Event | Detected from | gross |
|---|---|---|
| **trial** | `checkout.session.completed`, `plan_type=trial` (the €1.99 fee is collected here) | session `amount_total` |
| **first monthly payment** | first `invoice.paid` for a monthly sub (direct `subscription_create`, or the post-trial `subscription_cycle` charge) | `amount_paid` |
| **first annual payment** | first `invoice.paid` for a yearly sub (`subscription_create`) | `amount_paid` |
| **upgrade monthly→annual within 45 days** | `invoice.paid`, `billing_reason=subscription_update`, product now yearly, customer had a monthly commission ≤ 45 days ago | `amount_paid` (the prorated difference) |

Not commissionable: the one-time **premium** reading (€3.99), renewals, or any purchase
without a partner code. **New customers only** — see §5.

Acceptance test #2 ("trial → monthly = two commissions") is satisfied because the trial fee and
the first post-trial monthly charge are two separate commissionable events.

---

## 2. What already exists (reused, not rebuilt)

- **`coupons` table** — app-owned discount codes, service-role-only reads. We add a nullable
  `partner_id` column so a code can belong to a partner. Existing coupons are untouched.
- **`create-checkout`** — already threads `coupon_id`, `coupon_code`, `user_id`, `plan_type`
  into the Stripe **session** metadata, and `subscription_type`, `plan_type`, `user_id` into
  the **subscription** metadata. No change required to attribute.
- **`stripe-webhook`** — the authoritative money path. We extend it (additively) to write
  attribution + commissions. It already records `purchases` / `subscriptions`.
- **Auth / roles** — `user_roles` + `app_role` enum + `is_admin()`. We add a `partner` role.
- **`send-password-reset` + `ResetPassword.tsx`** — the set-password (recovery-link) flow,
  reused for partner onboarding.
- **`common/smtp.ts`** (`sendEmail`) + `email_logs` idempotency ledger.
- **pg_cron + pg_net** cron pattern (`x-cron-secret`), DB settings `app.cron_secret` /
  `app.functions_base_url`.
- **jsPDF** report style (`variantReportPdfGenerator.ts`) — mirrored server-side for credit notes.
- Admin UI kit: `AdminLayout`, `AdminSidebar` (`adminNavGroups`), `PanelCard`/`StatCard`/`ChartCard`.

---

## 3. Data model

New tables (migration `supabase/migrations/2026..._affiliate_system.sql`). Money is
`NUMERIC(10,2)` in EUR. Every table has RLS; partners see only their own rows, admins see all,
service role writes everything.

### `partners`
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid → auth.users | null until approved (auth account created on approval) |
| status | text | `pending` \| `approved` \| `rejected` \| `paused`; default `pending` |
| first_name, last_name | text | required |
| company | text | optional |
| address, country | text | required |
| email | text unique | required |
| iban | text | IBAN **or**… |
| paypal_email | text | …PayPal (at least one) |
| social_media_link | text | |
| coupon_id | uuid → coupons | the partner's discount code row |
| discount_code | text | denormalised code string |
| tracking_slug | text unique | for `/?code=` link |
| tax_confirmation_at | timestamptz | set at registration (mandatory tax self-responsibility checkbox) |
| terms_accepted_at | timestamptz | set at registration (AGB acceptance) |
| approved_at / rejected_at / paused_at | timestamptz | |
| admin_notes | text | |
| created_at / updated_at | timestamptz | |

### `partner_referrals` — attribution ledger (customer ↔ partner, first-touch)
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| partner_id | uuid → partners | |
| customer_user_id | uuid → auth.users **unique** | one customer attributed to one partner |
| customer_email | text | |
| coupon_id | uuid → coupons | |
| discount_code | text | |
| created_at | timestamptz | |

### `commissions` — the Conversion entity
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| partner_id | uuid → partners | |
| referral_id | uuid → partner_referrals | |
| customer_user_id | uuid → auth.users | |
| customer_email | text | |
| type | text | `trial`\|`monthly`\|`annual`\|`upgrade`\|`refund_adjustment` |
| gross_payment_amount | numeric(10,2) | EUR |
| commission_amount | numeric(10,2) | EUR (negative for `refund_adjustment`) |
| currency | text | `EUR` |
| payment_date | timestamptz | |
| release_date | timestamptz | `payment_date + 20 days` |
| status | text | `pending`\|`released`\|`settled`\|`cancelled` |
| statement_id | uuid → commission_statements | set at settlement |
| stripe_invoice_id / stripe_payment_intent_id / stripe_charge_id | text | for refund matching |
| stripe_reference | text **unique** | dedupe key (invoice/session id) — webhook redelivery safe |
| created_at / updated_at | timestamptz | |

Business-rule idempotency: at most one non-adjustment commission per
`(customer_user_id, type)` (partial unique index), plus the unique `stripe_reference`.

### `commission_statements` — the Statement entity
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| partner_id | uuid → partners | |
| period | text | e.g. `2026-07`; unique per partner |
| credit_note_number | text unique | e.g. `KG-2026-000123` |
| total_commission | numeric(10,2) | sum incl. negative adjustments |
| conversion_count | integer | |
| status | text | `open` → `paid` |
| payout_date | timestamptz | set when Toni pays |
| payment_reference | text | set when Toni pays |
| pdf_path | text | path in private `commission-notes` bucket |
| created_at / updated_at | timestamptz | |

### Supporting DB objects
- `ALTER TABLE coupons ADD COLUMN partner_id uuid REFERENCES partners(id)` (nullable).
- `ALTER TYPE app_role ADD VALUE 'partner'`.
- `current_partner_id()` — SECURITY DEFINER, returns the partner id for `auth.uid()` (for RLS).
- `is_partner(uuid)` — convenience.
- `next_credit_note_number()` — `KG-YYYY-NNNNNN` from a sequence.
- Private storage bucket **`commission-notes`** (`public=false`); access via signed URLs
  minted by service-role edge functions (ownership-checked), not public URLs.

---

## 4. Backend — edge functions

All Deno, registered in `config.toml` with `verify_jwt = false` (self-authorising). Service-role
client. CORS + `OPTIONS` short-circuit as per repo convention.

| function | trigger | job |
|---|---|---|
| `partner-register` | public (portal) | validate + insert `partners` row (status `pending`). No auth account yet. |
| `admin-partner-actions` | admin UI | `approve` / `reject` / `pause` / `reactivate` / `update` / `change_code`. On **approve**: create the `coupons` row (20 % code) + `tracking_slug`, create the auth user + `partner` role, link `partners.user_id`, email a set-password link. |
| `partner-portal` | partner UI (JWT) | returns dashboard data (stats, commissions, statements) + mints signed PDF URLs for the caller's own statements. |
| `run-affiliate-settlement` | cron 25th | per partner: sum `released`, unsettled commissions as of the 24th 23:59; if ≥ €10 → create statement + credit-note number, assign commissions, generate PDF server-side, upload to `commission-notes`, store `pdf_path`. < €10 carries over. |
| `release-affiliate-commissions` | cron daily | `pending` → `released` where `release_date ≤ now()` and not refunded. |
| `send-partner-approval` | called by admin-partner-actions | localized (de/en) approval + set-password email; logs to `email_logs`. |

**Stripe-webhook extension** (`supabase/functions/common/affiliate.ts`, called from
`stripe-webhook/index.ts`, each call wrapped in `try/catch` + logged so the core flow is never
broken):
- `checkout.session.completed`: resolve partner from `coupon_code`; if customer is **new**
  (§5) and partner `approved` → upsert `partner_referrals`; if `plan_type=trial` → create a
  `trial` commission (gross = `amount_total`).
- `invoice.paid` / `invoice.payment_succeeded`: read `billing_reason`; resolve referral by the
  subscription's `user_id`; create `monthly` / `annual` / `upgrade` commission per the table in
  §1 (guarded by the `(customer,type)` and `stripe_reference` idempotency).
- **New**: handle `charge.refunded` — match the commission by charge/invoice/PI; if still
  `pending`/`released` → `cancelled` (refund before payout); if already `settled`/paid → insert
  a negative `refund_adjustment` commission for the next statement.

`create-checkout` gets one small **additive** change: the partner's `coupon_id`/`coupon_code`
are also copied into `subscription_data.metadata` (they were already in the session metadata).
This lets the webhook establish the referral from `customer.subscription.created` — which the
webhook's own "invoice raced ahead of the subscription" fallback guarantees runs before the
first invoice is credited — closing the race where `invoice.paid` could otherwise arrive before
`checkout.session.completed` on a direct monthly/annual signup. We also add `invoice.billing_reason`
reading + a `charge.refunded` case to the webhook switch.

---

## 5. New-customer vs existing-customer

Attribution and commission require a **new customer**. Determined at
`checkout.session.completed`:

1. Not already in `partner_referrals` (a customer is attributed once, first-touch), **and**
2. No prior `purchases` row with `status='completed'` for this `user_id` predating this session,
   verified by email/user_id.

Existing customer using the code → **discount applies** (Stripe handles it), **no referral, no
commission** (acceptance test #4). If the partner is not `approved` (pending/paused/rejected),
no referral/commission is created even though the code may still discount.

---

## 6. Release, refunds & cancellation

- Commission is created `pending`, `release_date = payment_date + 20 days` (refund window).
- Daily `release-affiliate-commissions` flips due `pending` → `released`.
- **Refund before payout** (commission still `pending`/`released`, not on a paid statement) →
  `cancelled`. No payout.
- **Refund after payout** (commission on a `paid` statement) → negative `refund_adjustment`
  commission → nets against the partner's **next** statement.

---

## 7. Monthly settlement (the 25th)

Cron `0 7 25 * *` (UTC, after the 06:20 daily release) → `run-affiliate-settlement`:

1. Cutoff = commissions `released` by the **24th 23:59** and not yet settled.
2. Per partner: `total = sum(commission_amount)` incl. negative adjustments; `count`.
3. **Minimum payout €10**: `total < 10` → skip (rolls into next month). `total ≥ 10` →
   - create `commission_statements` (period `YYYY-MM`, `credit_note_number`, `total`, `count`,
     status `open`);
   - set the commissions' `statement_id` and status `settled`;
   - generate the **PDF credit note** server-side and upload to `commission-notes`; store
     `pdf_path`.
4. Later-released commissions automatically roll into the next month's run.

### Credit-note PDF contents
Partner details · settlement period · line items (each conversion) · commission amount · total ·
credit-note number · the mandatory tax notice:

> *"The recipient is solely responsible for the taxation of the commissions received in
> accordance with the legal provisions of their place of residence or business."*

No VAT itemisation in the MVP (extensible later).

---

## 8. CSV payout export (admin)

Columns: **partner · IBAN or PayPal · payout amount · credit-note number**. One row per `open`
statement. Basis for Toni's manual transfer. After paying, admin marks the statement `paid` and
stores **payout date** + **payment reference**.

---

## 9. Frontend

**German + English** (uses the existing `t()` i18n; keys under `partner.*` / `admin.partners.*`
added to `de.ts` + `en.ts`).

- **`/?code=CODE`** — `Preise.tsx` reads the param, auto-validates + applies the coupon, and
  persists it (localStorage) so it survives sign-up/login into checkout.
- **`/partner`** — public registration page (all required fields + the two mandatory
  checkboxes). → `partner-register`. Shows "pending approval".
- **`/partner/set-password`** — reuses the recovery-token flow (`verifyOtp` + `updatePassword`)
  from the approval email; then → dashboard.
- **`/partner/dashboard`** — guarded by `PartnerLayout` (auth + `partner` role). Shows code,
  tracking link, redemptions, new customers, trial/monthly/annual counts, pending vs paid
  commissions, next payout, and downloadable credit notes (signed URLs). Edit personal data incl.
  IBAN/PayPal.
- **Admin → Partners** (`AdminPartners.tsx`, new `adminNavGroups` item + routes in all 6 lang
  blocks like every admin page): table of partners (status, code, redemptions, new customers,
  trial/monthly/annual, pending, paid, last payout); actions approve/edit/pause/block/change
  code/generate-PDF/download-CSV; statements list with mark-as-paid.

`AuthContext` gains additive `partner` + `isPartner` (queried alongside roles). Route registration
mirrors the admin pattern (same `/partner` slug across languages; only de/en are linked in UI).

---

## 10. Acceptance tests → coverage

1. Trial **without** code → no referral, no commission. *(no `coupon_code` in metadata)*
2. Trial → monthly → **two** commissions. *(trial fee + first post-trial `subscription_cycle`)*
3. Upgrade monthly → annual → difference. *(`subscription_update`, gross = prorated `amount_paid`)*
4. Existing customer → discount yes, commission no. *(§5 new-customer gate)*
5. Refund → no payout. *(pending/released → `cancelled`)*
6. Monthly run → PDF + CSV correct, only ≤24th-released included. *(§7 cutoff)*
7. Code change → commission goes to the final code. *(referral stores `partner_id`, not the code
   string; changing a code re-points the `coupons.partner_id`)*

---

## 11. Non-goals (MVP)

Automated bank transfers · automated/itemised VAT logic · cookie/referrer tracking ·
multi-currency · recurring commissions.

---

## 12. Deployment (performed by the 4mytarot team, not automated here)

1. `supabase db push` (or apply the two new migrations) — creates tables, enum value, bucket,
   cron jobs. *(the `ALTER TYPE ... ADD VALUE 'partner'` runs in its own migration/transaction.)*
2. `supabase functions deploy` for each new function; ensure `config.toml` entries are present.
3. Confirm secrets already set are sufficient: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
   `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CRON_SECRET`, `SMTP_*`.
4. Add `charge.refunded` to the Stripe webhook endpoint's enabled events.
5. Regenerate `src/integrations/supabase/types.ts` (or keep the hand-added types) after push.
```
```
```
```

Nothing in this system alters an existing table's behaviour: the only change to an existing table
is a **nullable** `partner_id` column on `coupons`. The only changes to existing functions are
additive: `try/catch`-guarded affiliate branches in `stripe-webhook`, and two extra metadata
fields in `create-checkout`. Every affiliate hook into the live payment path is wrapped so a
failure there can never break a customer's checkout or the recording of revenue.
