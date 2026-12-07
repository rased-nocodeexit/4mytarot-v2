# Security review before launch (2026-12-05)

Four independent read-throughs (payments, accounts/members, admin/partner/jobs, input
validation of all 56 API routes and 16 server-action files), every finding checked against
the code, then fixed and tested. What was sound is listed at the end.

## Fixed

### Accounts and sign-in
| Finding | Fix | Where |
|---|---|---|
| Google/Apple sign-in on an address someone else had registered (unverified) kept that person's password → account takeover | Linking to an unverified account removes its password and signs out its sessions | `src/server/auth/oauth.ts` |
| Signing up again on an unverified address kept the first person's password → takeover | The password chosen at sign-up waits with the verification token and is applied only when the same browser verifies (sign-up cookie); a contested address keeps no password (owner sets one via "forgot password") | `src/server/auth/signup.ts`, `tokens.ts`, `api/auth/register`, `verify`, `verify-code` |
| `?next=/\evil.com` after login could leave the site | One shared `safeNext` (resolves against a fixed origin, rejects control characters) for the login form and OAuth | `src/routes/safeNext.ts` |
| Reset / partner set-password tokens in page URLs reached GA, GTM and ad tags | Mails link to `/api/auth/link/`, which stores the token in a 1-hour httpOnly cookie and redirects to the form without it; old `?token=` links are redirected by the proxy before any HTML | `src/server/auth/linkToken.ts`, `api/auth/link`, `src/proxy.ts` |
| Ten wrong passwords locked any account for everyone | Only failures count; 10 per address + IP, 50 per address from all IPs | `api/auth/login` |
| Unknown addresses answered faster at login (enumeration) | Same scrypt work against a dummy hash | `api/auth/login` |
| Reset/resend mails sent before answering (timing enumeration) | Sent after the response (`after()`) | `api/auth/forgot`, `resend-verification` |
| Unlimited verification mails / code guessing per IP | 5 sign-ups per address per hour; 30 code tries per IP per hour | `register`, `verify-code` |
| Reset links stayed valid after a password change | Removed whenever all sessions are ended | `src/server/auth/session.ts` |
| Account deletion left mail logs and the customer's address in partner records | Mail logs deleted; partner referral and commission rows keep only a masked address | `src/features/member/account.ts` |

### Payments and partners
| Finding | Fix | Where |
|---|---|---|
| Refunds and chargebacks of subscription payments left the subscription active | Full refund or dispute → subscription cancelled in Stripe and closed here at once; partial refunds keep it | `src/features/billing/webhook.ts` |
| Out-of-order Stripe events could revive a cancelled subscription | Subscription events re-read the current state from Stripe | `webhook.ts` |
| One account could block a limited coupon for 24 h with unpaid checkouts | Checkouts with a coupon expire after 31 minutes | `src/features/billing/checkout.ts` |
| Trials could be repeated | One trial per person (previous subscription in the database or Stripe → refused, with a message in all 6 languages) | `checkout.ts`, `pricing.trialUsed` |
| Checkout sessions without `user_id` (payment links, dashboard) could be claimed by any account | Treated as foreign | `src/features/billing/verify.ts` |
| Stripe return URLs built from request headers | Always `SITE_URL` when set | `src/features/billing/http.ts` |
| Customer looked up by e-mail first | The account's `stripeCustomerId` first | `checkout.ts` |
| A renewal whose webhook was lost could end access at the old period end | The daily reconciler also writes a moved period | `src/features/billing/jobs.ts` |
| A commission reversed during the settlement run could still be paid | Stamping uses the same status filter; the run undoes and retries | `src/features/affiliate/settlement.ts` |
| A stolen partner session could redirect the payout | Changing IBAN/PayPal needs the current password (5 tries / 15 min); the partner gets an e-mail in their language | `api/partners/portal`, `AccountForm.client.tsx`, `emails.ts` |
| Partner search rebuilt masked customer e-mails character by character | E-mails match only exactly | `src/features/affiliate/server.ts` |
| PayPal addresses stored in plain text on partner-side writes | Encrypted like IBANs (credit-note PDF decrypts) | `affiliate/server.ts`, `settlement.ts` |

### Admin, jobs, uploads
| Finding | Fix | Where |
|---|---|---|
| Two-factor authentication optional for admins | Mandatory in production: without it only `/admin/security/` and the enrolment actions work (`ADMIN_MFA_OPTIONAL=1` only for local e2e) | `src/features/admin/server/guard.ts`, `action.ts`, `actions/mfa.ts` |
| Cron route accepted admins who had not passed 2FA | Uses the full admin check | `src/features/jobs/cron.ts` |
| SVG check missed entity-encoded `javascript:` | References decoded before checking (+ tests) | `src/features/admin/content/mediaLogic.ts` |
| Last-admin check counted blocked admins | Counts active admins only | `users-actions.ts` |
| AES-GCM tag length not pinned | `authTagLength: 16` | `admin/crypto.ts`, `server/mailer.ts` |
| Chunked uploads read fully before the size check | `Content-Length` required (411) | `api/admin/media` |
| Contact form could use the whole hourly mail allowance | Own cap of 20 per hour for all senders | `api/contact` |
| Client IP headers spoofable (`cf-connecting-ip` was trusted first, although there is no Cloudflare in front) | Only what the reverse proxy vouches for is read: the last `x-forwarded-for` entry; other headers only when pinned with `TRUSTED_IP_HEADER`. The admin security page shows the detected IP as a check | `src/server/clientIp.ts`, `rateLimit.ts` |
| Unused DOMPurify helper (passes HTML unchanged on the server) | Removed | `src/core/utils/sanitize.ts` |

### Input validation
| Finding | Fix |
|---|---|
| No body size limit on any JSON API | 128 KB cap while streaming (413), also contact, newsletter, visit, OAuth callback (64 KB) and the Stripe webhook (2 MB) — `src/server/http.ts` |
| Partner sign-up fields without length limits | Same limits as the partner portal |
| AI, cron and webhook errors returned internal messages | Generic codes; details go to the server log |
| Cron 404 listed every job name | Removed |
| OAuth callback and file route could answer 500 on bad input | Clean redirect / 404; storage keys encoded per segment |
| Missing `.max()` on e-mail/token/sign fields of auth and astro routes | Added |

### Second round (owner decisions, implemented)
| Finding | Fix | Where |
|---|---|---|
| Premium reading results were unlocked in the browser (v1): the client decided access, called `/api/purchases/consume` itself, and the paid texts were in every visitor's page (blurred) and in a public server action | The server decides: `POST /api/readings/unlock` reads the entitlements, uses the credit once per drawn reading (key + card fingerprint, `readingUnlocks`), and only then sends the paid texts and the 3-month perspective / action steps, which are generated on the server (`dynamicPremiumContent.ts` is server-only now, also for the PDF). Locked sections show placeholders; a premium layout picked by tampering stays locked. `/api/purchases/consume` is gone | `src/features/reading/unlock.ts`, `unlockRules.ts`, `messages.ts`, `ReadingResult.tsx`, `ResultSections.tsx` |
| Admin shared its origin with the admin-managed ad/tracking tags | A browser that signs in as admin or opens `/admin/` gets the `4m_staff` cookie; the public pages never inject tags there, so no vendor script runs next to an admin session | `src/routes/staffCookie.ts`, `session.ts`, `proxy.ts`, `AdTagInjector.client.tsx` |
| Coupons had no per-person limit | Optional "max. uses per account" per coupon (admin form); open and paid checkouts count, expired ones give the use back; a second checkout at the same time gives way. Empty = no limit (v1) | `coupons.ts`, `checkout.ts`, `CouponsManager.tsx`, `pricing.couponUsed` |
| Self-referral only checked by user id and exact e-mail | Compares mailboxes (case, `+tag`, Gmail dots, googlemail) of the buyer's checkout and account addresses with the partner's application, account and PayPal addresses | `src/features/affiliate/ledger.ts`, `calc.ts` (`mailboxKey`) |
| The verification link signed in whoever opened it (login CSRF) | Signs in only in the browser that registered; elsewhere it verifies and opens the login form ("E-Mail erfolgreich bestätigt") | `api/auth/verify`, `signup.ts`, `AuthForm.tsx` |
| Share links of analyses could only be removed by deleting the analysis | "Disable link" next to "Share" (`DELETE /api/share`); sharing again makes a new link | `src/features/share/*`, `api/share` |

## Kept on purpose

- scrypt N=2^15: OWASP's 2^17 needs 128 MB per login attempt, which would let a few parallel
  logins exhaust the server's memory; the per-IP and per-address login limits cover guessing.
- `user_exists` on sign-up for verified addresses (usability, like v1); login and reset do
  not reveal accounts.
- The paid result texts are not secret content: the same impulse and synergy texts appear on
  public pages (astro profile, member dashboard). What is protected is the paid reading
  itself and the credit.

## Deployment requirements (production)

- No Cloudflare: the app must be reachable only through the reverse proxy (PM2 setup: the app
  listens on 127.0.0.1 and nginx overwrites `X-Forwarded-For`, `deploy/`; Coolify: no host
  port mapping for the app; firewall open for 22/80/443 only), `TRUSTED_IP_HEADER` stays empty.
  Check on `/admin/security/` that the server sees your public IP (docs/OPERATIONS.md).
- Every admin sets up two-factor sign-in at `/admin/security/` after the first sign-in and
  stores the recovery codes. Lost both: `node scripts/ops/admin-2fa-reset.mjs` in `/srv/4mytarot/current` (Docker: `node ops/admin-2fa-reset.mjs` in the app container)
  (docs/OPERATIONS.md).
- `SETTINGS_ENCRYPTION_KEY`, `CRON_SECRET`, `RATE_LIMIT_SALT`, `STRIPE_WEBHOOK_SECRET` set.
- `npm run db:indexes` against the production database (the unique indexes stop double
  crediting between webhook and checkout verify).
- `ADMIN_MFA_OPTIONAL` unset.

## Checked and sound

Sessions (256-bit, hashed, `__Host-`, HttpOnly, Secure, SameSite=Lax, new token per login),
CSRF (Origin check on every state-changing route; Next's check on server actions), OAuth
(state, PKCE, nonce, iss/aud/exp, verified e-mail), ownership filters on every member
collection, zod on all bodies (no mass assignment, no NoSQL operator injection), prices and
plans only from the server catalog, webhook signature on the raw body with replay dedupe,
unique indexes against double crediting, atomic credit consumption and coupon caps, partner
PDF ownership, CSV formula-injection guard, CMS HTML sanitiser (allowlist, re-run on render),
upload type sniffing and random keys, security headers (HSTS, nosniff, frame-ancestors
'none', object-src 'none').
