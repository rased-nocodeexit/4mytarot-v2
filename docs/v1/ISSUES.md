# 4myTarot — Full Project Bug & Issue Audit

> **অডিট তারিখ:** 2026-07-27  
> **ব্র্যাঞ্চ:** `main` (`6ee74dcd`)  
> **পদ্ধতি:** ১০-dimension multi-agent audit (৬৪ এজেন্ট, ১১৪৫ tool call) → প্রতিটি finding আলাদা adversarial skeptic দিয়ে verify → dedupe  
> **ফলাফল:** ৫৩ candidate → **৪৫ confirmed** → dedupe করে **৩৮ স্বতন্ত্র বাগ** (৮টি refuted / false positive)  
> **স্ট্যাটাস:** ☑ সব ৩৮টি ফিক্স করা হয়েছে (2026-07-27) — `tsc` ০ এরর, `vitest` ১৬২/১৬২ পাস

---

## 📖 Legend

### Severity

| চিহ্ন | মাত্রা | অর্থ |
|---|---|---|
| 🟥 | `critical` | সক্রিয়ভাবে শোষিত হচ্ছে বা তাৎক্ষণিক ডেটা/অর্থ ক্ষতি — এখনই থামাতে হবে |
| 🔴 | `high` | সরাসরি রেভিনিউ লস, paywall bypass, ডেটা লিক বা আইনি ঝুঁকি |
| 🟠 | `medium` | ভুল ডেটা, ভাঙা ফিচার বা পেইং কাস্টমারের দৃশ্যমান ত্রুটি |
| 🟡 | `low` | প্রসাধনিক বা সীমিত প্রভাব; ঠিক করা সহজ |

### Status

| চিহ্ন | অবস্থা | অর্থ |
|---|---|---|
| ☐ | `open` | এখনো ফিক্স করা হয়নি |
| 🔄 | `in-progress` | ফিক্স চলছে |
| ☑ | `fixed` | ফিক্স করা হয়েছে ও verify হয়েছে |
| ⊘ | `wontfix` | ইচ্ছাকৃত সিদ্ধান্ত — ফিক্স করা হবে না |

### Category

| ট্যাগ | ব্যাখ্যা |
|---|---|
| `security` | অননুমোদিত অ্যাক্সেস, খরচ শোষণ, ইনজেকশন |
| `authorization` | ভুল বা অনুপস্থিত permission চেক |
| `payment` | Stripe, কুপন, কমিশন — টাকার হিসাব |
| `correctness` | কোড সঠিক কাজ করছে না |
| `privacy-gdpr` | consent, PII ধরে রাখা, erasure |
| `data-integrity` | DB-তে অবৈধ বা অসঙ্গত ডেটা |
| `data-retention` | ডিলিটের পরেও টিকে থাকা ডেটা |
| `i18n` | অনুবাদ, locale, ভাষা রাউটিং |
| `seo` | ইনডেক্সিং, sitemap, prerender |
| `race-condition` | সময়/সমান্তরালতা নির্ভর ত্রুটি |

### Work Packages (ফিক্স ব্যাচ)

ফাইল-অনুযায়ী পরস্পর-বিচ্ছিন্ন ব্যাচ, যাতে সমান্তরালে ফিক্স করলে conflict না হয়।

| WP | পরিধি |
|---|---|
| `WP1` | Subscription entitlement core — `check-subscription`, `generate-personal-summary` |
| `WP2` | Affiliate money math — `common/affiliate.ts`, `common/affiliateCalc.ts`, `run-affiliate-settlement` |
| `WP3` | Stripe payments — `stripe-webhook`, `create-checkout`, `verify-checkout(-fallback)`, `useAdminStats` |
| `WP4` | AI generators — server-side gate, language validation, upsert |
| `WP5` | Unauthenticated Gemini proxy — `generate-tarot-variants(-tr)` |
| `WP6` | Annual reading + weekly horoscope i18n |
| `WP7` | Email system — rate-limit ledger, batch budget, dedupe window, HTML escaping |
| `WP8` | DB security & admin — block enforcement, RLS/FK, migration replay |
| `WP9` | Cookie consent chain — `index.html`, `GoogleTagManager`, `useCookieConsent` |
| `WP10` | Tarot result / Legung / PDF rendering |
| `WP11` | Dashboard & admin UI correctness |
| `WP12` | i18n routing, prerender routes, compatibility keys |
| `WP13` | TypeScript & lint hygiene (tool-check findings) |

---

## 📊 সারসংক্ষেপ

| মাত্রা | সংখ্যা |
|---|---|
| 🔴 high | ১১ |
| 🟠 medium | ২৩ |
| 🟡 low | ৪ |
| **মোট** | **৩৮** |

**সবচেয়ে জরুরি তিনটি প্যাটার্ন:**

1. **Entitlement enforcement ক্লায়েন্টে, সার্ভারে নয়** — #1, #2, #3, #12, #18। একটি ভাগ করা `requireEntitlement()` helper দিয়ে ব্যাচে সমাধানযোগ্য।
2. **Affiliate money math তিন জায়গায় ভুল** — #4, #5, #14, #15, #16। unique index-এর কারণে কিছু ভুল **স্থায়ীভাবে অসংশোধনীয়**, তাই সর্বোচ্চ অগ্রাধিকার।
3. **Consent chain সম্পূর্ণ ভাঙা** — #6 + #7 + #22 মিলে GA কখনো consent সিগন্যাল পায় না (GDPR/CH-DSG ঝুঁকি)।

---

## 🗂️ মাস্টার টেবিল

| # | St | Sev | সমস্যা | ফাইল | Cat | WP |
|---|---|---|---|---|---|---|
| [1](#bug-1) | ☑ | 🔴 | profiles.stripe_customer_id ব্যবহার করে entitlement দেওয়া হচ্ছে — যেকোনো অ্যাকাউন্ট পেই… | [`index.ts:161`](supabase/functions/check-subscription/index.ts#L161) | `authorization` | `WP1` |
| [2](#bug-2) | ☑ | 🔴 | একবারের রিডিং কিনলে সেই রিডিংই কেড়ে নেওয়া হয় — mount-এ purchase consume হয়ে পেজ সাথে… | [`TarotResult.tsx:145`](src/components/tarot/TarotResult.tsx#L145) | `correctness` | `WP4` |
| [3](#bug-3) | ☑ | 🔴 | Trial checkout-এ €1.99 ফি-র উপর দ্বিতীয় কমিশন বসে এবং আসল €14.90 কনভার্শন কমিশন চিরতরে … | [`affiliateCalc.ts:82`](supabase/functions/common/affiliateCalc.ts#L82) | `payment` | `WP5` |
| [4](#bug-4) | ☑ | 🔴 | Settlement re-run safe নয় — statement তৈরির পরে commission stamping ব্যর্থ হলে পরের রান… | [`index.ts:147`](supabase/functions/run-affiliate-settlement/index.ts#L147) | `payment` | `WP2` |
| [5](#bug-5) | ☑ | 🔴 | প্রিমিয়াম AI edge function গুলোতে server-side entitlement check নেই — ফ্রি ইউজার পুরো প… | [`index.ts:421`](supabase/functions/generate-weekly-energy/index.ts#L421) | `security` | `WP2` |
| [6](#bug-6) | ☑ | 🔴 | generate-tarot-variants ও -tr সম্পূর্ণ unauthenticated Gemini proxy (verify_jwt=false, ক… | [`index.ts:26`](supabase/functions/generate-tarot-variants/index.ts#L26) | `security` | `WP9` |
| [7](#bug-7) | ☑ | 🟠 | Refund ও chargeback কখনো purchase বাতিল করে না — entitlement আর রেভিনিউ দুটোই গুনতে থাকে | [`index.ts:123`](supabase/functions/stripe-webhook/index.ts#L123) | `payment` | `WP9` |
| [8](#bug-8) | ☑ | 🔴 | index.html-এ consent-এর আগেই GA4 লোড ও config হয়, কুকি ব্যানার সম্পূর্ণ বাইপাস হয় | [`index.html:58`](index.html#L58) | `privacy-gdpr` | `WP8` |
| [9](#bug-9) | ☑ | 🔴 | initGtag() gtag shim-কে `arguments`-এর বদলে Array push করা ভার্শন দিয়ে replace করে — সব… | [`GoogleTagManager.tsx:16`](src/components/analytics/GoogleTagManager.tsx#L16) | `correctness` | `WP6` |
| [10](#bug-10) | ☑ | 🔴 | অ্যাডমিনের "block user" শুধু একটি ফ্ল্যাগ লেখে যা কেউ পড়ে না — ব্লক করা ইউজারের পূর্ণ অ… | [`index.ts:101`](supabase/functions/admin-user-actions/index.ts#L101) | `authorization` | `WP6` |
| [11](#bug-11) | ☑ | 🟠 | Coupon max_uses শুধু counter বাড়ানোর সময় enforce হয়, তাই limited কোড অতিরিক্ত রিডিম ক… | [`index.ts:137`](supabase/functions/create-checkout/index.ts#L137) | `payment` | `WP8` |
| [12](#bug-12) | ☑ | 🔴 | generate-annual-reading-এর prompt পুরোপুরি জার্মান — yearly-subscription-only রিডিং প্রত… | [`index.ts:319`](supabase/functions/generate-annual-reading/index.ts#L319) | `i18n` | `WP3` |
| [13](#bug-13) | ☑ | 🔴 | generate-weekly-horoscope hard-coded জার্মান prompt ব্যবহার করে ও কোনো language সংরক্ষণ … | [`index.ts:189`](supabase/functions/generate-weekly-horoscope/index.ts#L189) | `i18n` | `WP3` |
| [14](#bug-14) | ☑ | 🟠 | আটটি per-user কনটেন্ট টেবিলে auth.users-এর FK নেই এবং কখনো ডিলিট হয় না — অ্যাকাউন্ট মুছ… | [`20260202132736_3f6f3bb5-9c9a-4872-9ba9-f8985b92b5cf.sql:4`](supabase/migrations/20260202132736_3f6f3bb5-9c9a-4872-9ba9-f8985b92b5cf.sql#L4) | `data-retention` | `WP2` |
| [15](#bug-15) | ☑ | 🟠 | Deploy স্ক্রিপ্ট প্রতিটি migration replay করায় বাতিল করা permissive policy প্রতি ডিপ্লয… | [`20260129102422_4393459f-1c8d-4132-bb92-f15daf178064.sql:3`](supabase/migrations/20260129102422_4393459f-1c8d-4132-bb92-f15daf178064.sql#L3) | `security` | `WP2` |
| [16](#bug-16) | ☑ | 🟠 | generate-personal-summary subscription invoice ও trial fee-কে entitlement ধরে — বাতিল কর… | [`index.ts:67`](supabase/functions/generate-personal-summary/index.ts#L67) | `correctness` | `WP2` |
| [17](#bug-17) | ☑ | 🟠 | Self-referral ব্লক করা নেই — অনুমোদিত পার্টনার নিজের কেনাকাটায় নিজেই কমিশন পান | [`affiliate.ts:109`](supabase/functions/common/affiliate.ts#L109) | `security` | `WP3` |
| [18](#bug-18) | ☑ | 🟠 | Trial কমিশনে কোনো Stripe charge/invoice/payment-intent আইডি থাকে না, তাই রিফান্ড হওয়া t… | [`affiliate.ts:210`](supabase/functions/common/affiliate.ts#L210) | `payment` | `WP1` |
| [19](#bug-19) | ☑ | 🟠 | আংশিক রিফান্ড ভুলভাবে হ্যান্ডল হয়: প্রথমটি পুরো কমিশন বাতিল করে, দ্বিতীয়টি নীরবে হারিয… | [`affiliate.ts:339`](supabase/functions/common/affiliate.ts#L339) | `payment` | `WP11` |
| [20](#bug-20) | ☑ | 🟠 | কিছুই চার্জ না হলেও trial purchase €1.99 হিসেবে রেকর্ড হয় (`amount_total || 199`) | [`index.ts:245`](supabase/functions/verify-checkout/index.ts#L245) | `correctness` | `WP10` |
| [21](#bug-21) | ☑ | 🟠 | একবারের রিডিং ক্রেতাদের "Monats-Abo" সক্রিয় সাবস্ক্রাইবার হিসেবে দেখানো হয়, সঙ্গে বানা… | [`UserDashboard.tsx:440`](src/pages/UserDashboard.tsx#L440) | `correctness` | `WP11` |
| [22](#bug-22) | ☑ | 🟠 | একাধিক ইমেইল পাঠানোর পথ rate limiter ও email_logs লেজার সম্পূর্ণ বাইপাস করে | [`index.ts:519`](supabase/functions/send-password-reset/index.ts#L519) | `security` | `WP9` |
| [23](#bug-23) | ☑ | 🟠 | যাচাই না করা request প্যারামিটার cache/dedupe key হিসেবে ব্যবহৃত হয় — প্রতিদিনের genera… | [`index.ts:406`](supabase/functions/generate-daily-horoscope/index.ts#L406) | `security` | `WP12` |
| [24](#bug-24) | ☑ | 🟠 | useCookieConsent প্রতি কম্পোনেন্টে আলাদা state রাখে, তাই consent দেওয়া GoogleTagManager… | [`useCookieConsent.ts:21`](src/hooks/useCookieConsent.ts#L21) | `correctness` | `WP10` |
| [25](#bug-25) | ☑ | 🟠 | ভাষা পরিবর্তনকারী DB-slug URL গুলো পুরনো ভাষার slug দিয়েই বানায়, ফলে প্রতিটি lexicon ও… | [`context.tsx:169`](src/i18n/context.tsx#L169) | `correctness` | `WP11` |
| [26](#bug-26) | ☑ | 🟠 | Prerender edge function-এ `partner`/`affiliateTerms` রুট নেই, তাই sitemap-এ থাকা ১২টি UR… | [`index.ts:1592`](supabase/functions/prerender/index.ts#L1592) | `seo` | `WP11` |
| [27](#bug-27) | ☑ | 🟠 | হাতে লেখা জন্মতারিখ ফেলে দেওয়া হয়, ফলে Chinese-zodiac প্রিমিয়াম সেকশন নীরবে উধাও হয় | [`Legung.tsx:1621`](src/pages/Legung.tsx#L1621) | `correctness` | `WP7` |
| [28](#bug-28) | ☑ | 🟠 | অ্যাডমিনের "Open commission" পরিসংখ্যান অপরিশোধিত credit note-এর সবকিছু বাদ দেয়, ফলে বক… | [`AdminPartners.tsx:394`](src/pages/admin/AdminPartners.tsx#L394) | `correctness` | `WP7` |
| [29](#bug-29) | ☑ | 🟠 | অ্যাডমিন লগইনে বাতিল না করা ২ সেকেন্ডের redirect আসল অ্যাডমিনকে প্যানেল থেকে বের করে দেয় | [`AdminAuth.tsx:42`](src/pages/admin/AdminAuth.tsx#L42) | `correctness` | `WP7` |
| [30](#bug-30) | ☑ | 🟠 | ব্যাচ sender-এ স্থায়ীভাবে ব্যর্থ প্রাপকরা প্রতি রানের পুরো বাজেট খেয়ে ফেলে | [`index.ts:400`](supabase/functions/send-weekly-impulse-emails/index.ts#L400) | `correctness` | `WP8` |
| [31](#bug-31) | ☑ | 🟠 | চান্দ্র উইন্ডো UTC মধ্যরাত অতিক্রম করলে new-moon রিমাইন্ডার দুইবার পাঠানো হয় | [`index.ts:322`](supabase/functions/send-new-moon-emails/index.ts#L322) | `correctness` | `WP4` |
| [32](#bug-32) | ☑ | 🟠 | Compatibility পেজ ছয়টি ভাষাতেই কাঁচা translation key লেবেল হিসেবে রেন্ডার করে | [`EastWestCompatibilityQuiz.tsx:625`](src/components/astro/EastWestCompatibilityQuiz.tsx#L625) | `i18n` | `WP12` |
| [33](#bug-33) | ☑ | 🟠 | PDF-এর রাশি-ইম্পালস দুইবার prefix করা translation key বানায়, ফলে পেইড PDF-এ কাঁচা key ছ… | [`pdfGenerator.ts:862`](src/utils/pdfGenerator.ts#L862) | `correctness` | `WP12` |
| [34](#bug-34) | ☑ | 🟠 | Astro profile-এ "no selection" বাছলে রাশি হিসেবে আক্ষরিক 'none' string সেভ হয় | [`AstroProfile.tsx:250`](src/pages/AstroProfile.tsx#L250) | `data-integrity` | `WP10` |
| [35](#bug-35) | ☑ | 🟡 | generate-daily-tarot-astro-fusion UNIQUE constraint-এর বিপরীতে upsert-এর বদলে .insert() … | [`index.ts:385`](supabase/functions/generate-daily-tarot-astro-fusion/index.ts#L385) | `race-condition` | `WP4` |
| [36](#bug-36) | ☑ | 🟡 | Suit-distribution চার্টে Cups বারের প্রস্থ swords-এর সংখ্যা থেকে হিসাব হয় | [`TarotResult.tsx:1272`](src/components/tarot/TarotResult.tsx#L1272) | `correctness` | `WP10` |
| [37](#bug-37) | ☑ | 🟡 | display_name escape ছাড়াই email HTML-এ interpolate হয়, greeting ভেঙে যায় | [`index.ts:127`](supabase/functions/send-weekly-impulse-emails/index.ts#L127) | `correctness` | `WP7` |
| [38](#bug-38) | ☑ | 🟡 | পেমেন্ট হিস্ট্রির প্রোডাক্ট নাম ছয়টি ভাষাতেই হার্ডকোড করা জার্মান | [`usePaymentHistory.ts:67`](src/hooks/usePaymentHistory.ts#L67) | `i18n` | `WP11` |

---

## 🔍 বিস্তারিত


### 🔴 HIGH

<a id="bug-1"></a>
#### 1. profiles.stripe_customer_id ব্যবহার করে entitlement দেওয়া হচ্ছে — যেকোনো অ্যাকাউন্ট পেইং কাস্টমারের সাবস্ক্রিপশন দখল করতে পারে

`☑ fixed` · 🔴 `high` · `authorization` · `WP1`

**অবস্থান:** [`supabase/functions/check-subscription/index.ts:161`](supabase/functions/check-subscription/index.ts#L161)

**কী হচ্ছে**  
check-subscription edge function ইমেইল দিয়ে Stripe customer না পেলে profiles টেবিল থেকে stripe_customer_id পড়ে এবং সেটিকেই বিশ্বাস করে। কিন্তু profiles-এর একমাত্র UPDATE RLS policy ("Users can update their own profile") column-agnostic, তাই যেকোনো লগইন করা ইউজার নিজের row-তে অন্য কারো cus_... আইডি লিখে দিতে পারে। এরপর function ওই customer-এর active/trialing subscription লিস্ট করে hasSubscription=true ফেরত দেয়। generate-annual-reading/index.ts:172-183-এ হুবহু একই fallback আছে।

**প্রভাব**  
একটি €9.99 সাবস্ক্রিপশন দিয়ে সীমাহীন ফ্রি অ্যাকাউন্ট প্রিমিয়াম আনলক করতে পারে — সরাসরি রেভিনিউ লস। এছাড়া প্রতিটি ফ্রিলোডার আসল পেয়ারের বিলিং স্টেট দেখতে পায়, এবং check-subscription পরে subscriptions টেবিলে stripe_subscription_id-এ upsert করায় আসল পেয়ারের mirrored row নষ্ট হয়ে যায়।

**ফিক্স**  
> Drop the profiles fallback, or verify the retrieved Stripe customer's metadata.supabase_user_id / email matches the JWT user before trusting it. Also REVOKE UPDATE(stripe_customer_id, is_blocked) ON public.profiles FROM authenticated. Apply the same fix in generate-annual-reading/index.ts:172.

---

<a id="bug-2"></a>
#### 2. একবারের রিডিং কিনলে সেই রিডিংই কেড়ে নেওয়া হয় — mount-এ purchase consume হয়ে পেজ সাথে সাথে re-gate হয়

`☑ fixed` · 🔴 `high` · `correctness` · `WP4`

**অবস্থান:** [`src/components/tarot/TarotResult.tsx:145`](src/components/tarot/TarotResult.tsx#L145)

**কী হচ্ছে**  
TarotResult mount হওয়ার সাথে সাথে effect চালিয়ে markPurchaseUsed কল করে, যা useSubscription.ts:296-এ refreshSubscription() await করে। এরপর check-subscription unusedPurchases: [] এবং hasSubscription: false ফেরত দেয়, accessSource null হয়ে যায়। পরের render-এ hasAstroAnalysisAccess ও hasExtendedFeaturesAccess false হয়ে যায়। কোথাও mount-এর entitlement snapshot রাখা হয়নি — লাইন ১২৬-১৩২-এ প্রতিটি render-এ নতুন করে হিসাব হয়।

**প্রভাব**  
কাস্টমার €3.99 Einzellesung Premium কিনে রেজাল্ট খোলার প্রায় এক সেকেন্ড পরেই দেখেন Astro-Synergy, Chinese-Zodiac, Time-Perspective সেকশন উধাও, PDF export বাটন গায়েব, আর basic layout-এ summary/suit distribution/moon impulse সব blur হয়ে upsell দেখাচ্ছে। টাকা দিয়েও কনটেন্ট ফেরত পাওয়ার কোনো উপায় নেই — সরাসরি রিফান্ড ও সাপোর্ট টিকিটের কারণ।

**ফিক্স**  
> Snapshot the entitlement at mount (e.g. `const [grantedAtMount] = useState(hasAstroAnalysisAccess)`) and render from that snapshot, or consume the purchase only when the user leaves/saves the reading.

---

<a id="bug-3"></a>
#### 3. Trial checkout-এ €1.99 ফি-র উপর দ্বিতীয় কমিশন বসে এবং আসল €14.90 কনভার্শন কমিশন চিরতরে ব্লক হয়ে যায়

`☑ fixed` · 🔴 `high` · `payment` · `WP5`

**অবস্থান:** [`supabase/functions/common/affiliateCalc.ts:82`](supabase/functions/common/affiliateCalc.ts#L82)

**কী হচ্ছে**  
decideInvoiceCommission-এর monthly branch billingReason সম্পূর্ণ উপেক্ষা করে (yearly branch করে না)। Trial প্লান mode:'subscription' এবং এর recurring price monthly প্লানেরই product (prod_TuUs7HW5h3N3b0), তাই: (ক) checkout.session.completed €1.99-এর উপর 'trial' কমিশন বানায়; (খ) ওই একই first invoice handleInvoicePaid-এ এসে tier='monthly' পায়, has('monthly') false, তাই একই €1.99-এর উপর দ্বিতীয় কমিশন বসে; (গ) ৩ দিন পরে আসল €14.90 subscription_cycle invoice এলে has('monthly') এখন true, তাই skip হয়। idx_commissions_customer_type_once unique index এটাকে স্থায়ী করে দেয়।

**প্রভাব**  
প্রতিটি referred trial সাইনআপে পার্টনার €0.95 + €0.95 (একই €1.99-এর উপর দুইবার) পান, অথচ পাওয়ার কথা €0.95 + €7.08। প্রায় €6.13 প্রতি কনভার্শনে কম দেওয়া হয় এবং unique index-এর কারণে পরে আর কখনো ঠিক করা যায় না। docs/AFFILIATE_SYSTEM.md §1 ও acceptance test #2 সরাসরি ভাঙে — মূল ফানেলের উপর systematic financial misbooking।

**ফিক্স**  
> Skip invoice commissions for the trial-fee invoice (billing_reason 'subscription_create' while the subscription is 'trialing', or when the customer already has a 'trial' commission for the same subscription), so the 'monthly' slot is reserved for the post-trial subscription_cycle charge.

---

<a id="bug-4"></a>
#### 4. Settlement re-run safe নয় — statement তৈরির পরে commission stamping ব্যর্থ হলে পরের রান একই কমিশন আবার পে করে

`☑ fixed` · 🔴 `high` · `payment` · `WP2`

**অবস্থান:** [`supabase/functions/run-affiliate-settlement/index.ts:147`](supabase/functions/run-affiliate-settlement/index.ts#L147)

**কী হচ্ছে**  
commission_statements insert এবং commissions stamping দুটি আলাদা non-transactional কল, এবং update-এর error কখনো চেক করা হয় না (কোনো destructuring নেই)। Update ব্যর্থ হলে বা timeout হলে statement row পুরো total নিয়ে থেকে যায় অথচ commissions গুলো 'released' ও statement_id NULL থাকে। Re-run করলে line 111-এর idempotency guard পুরো পার্টনারকেই skip করে, তাই row গুলো কখনো stamp হয় না। এটি PostgREST-এর id=in.(...) query-string, তাই কয়েকশো কমিশনে URL বড় হয়ে 414 হতে পারে — সেই error-ও চুপচাপ গিলে ফেলা হয়।

**প্রভাব**  
পরের মাসে ওই একই কমিশনগুলো আবার select হয়ে দ্বিতীয় credit note-এ চলে যায় — পার্টনারকে একই কনভার্শনের জন্য দুইবার টাকা দেওয়া হয়। কোনো self-healing বা reconciliation path নেই, এবং duplicate credit note দেখতে সম্পূর্ণ বৈধ লাগে বলে অ্যাডমিন ধরতেও পারবেন না।

**ফিক্স**  
> Verify the update's error and rowcount; on failure delete/void the just-created statement, or on re-run stamp any still-unstamped commissions onto the existing statement for that period instead of `continue`-ing. Batch the id filter to avoid oversized query strings.

---

<a id="bug-5"></a>
#### 5. প্রিমিয়াম AI edge function গুলোতে server-side entitlement check নেই — ফ্রি ইউজার পুরো পেইড কনটেন্ট পায়

`☑ fixed` · 🔴 `high` · `security` · `WP2`

**অবস্থান:** [`supabase/functions/generate-weekly-energy/index.ts:421`](supabase/functions/generate-weekly-energy/index.ts#L421)

**কী হচ্ছে**  
generate-weekly-energy শুধু auth.getUser(token) করে, তারপর সরাসরি Gemini জেনারেশন ও রেসপন্স। কোথাও subscription/purchase চেক নেই, অথচ function SERVICE_ROLE_KEY দিয়ে চলে তাই RLS-ও backstop নয়। Paywall শুধু ক্লায়েন্টে: WeeklyEnergyCard.tsx:64-এ hook টপে কল হয় কিন্তু `if (!hasSubscription)` return লাইন ১৩৫-এ — React সব hook আগে চালায়। একই সমস্যা generate-astro-chart (auth.getUser-এর পরই req.json, কোনো entitlement lookup নেই), generate-monthly-message, generate-monthly-outlook, generate-morning-impulse ও generate-daily-tarot-astro-fusion-এ। তুলনায় generate-personal-summary/index.ts:54-82-এ সঠিক gate-টি বাস্তবায়িত আছে।

**প্রভাব**  
যেকোনো ফ্রি রেজিস্টার্ড ইউজার /mein-bereich খুললেই বা কনসোল থেকে invoke করলেই সম্পূর্ণ প্রিমিয়াম Weekly Energy ও ৫০০-৭০০ শব্দের natal-chart অ্যানালাইসিস পেয়ে যান — এবং সেটি তার user_id-তে cache হওয়ায় পরেও দেখতে পান। একই সঙ্গে প্রতিটি ফ্রি ড্যাশবোর্ড ভিজিটে পেইড Gemini ক্রেডিট পুড়ছে — paywall bypass + unmetered AI খরচ।

**ফিক্স**  
> After resolving `user`, require an active entitlement (mirror check-subscription's subscription/manual-grant/ENTITLEMENT_TIERS purchase logic) and return 403 SUBSCRIPTION_REQUIRED otherwise — in generate-weekly-energy, generate-astro-chart, generate-monthly-message, generate-monthly-outlook, generate-morning-impulse and generate-daily-tarot-astro-fusion.

---

<a id="bug-6"></a>
#### 6. generate-tarot-variants ও -tr সম্পূর্ণ unauthenticated Gemini proxy (verify_jwt=false, কোনো auth check নেই)

`☑ fixed` · 🔴 `high` · `security` · `WP9`

**অবস্থান:** [`supabase/functions/generate-tarot-variants/index.ts:26`](supabase/functions/generate-tarot-variants/index.ts#L26)

**কী হচ্ছে**  
supabase/config.toml দুটো function-এই verify_jwt = false সেট করে, এবং কোনো ফাইল Authorization header পড়ে না, auth.getUser কল করে না, common/authGuard.ts-এর denyUnlessAdmin import করে না। generate-seo-article, generate-lexicon-entry, update-seo-modules, update-lexicon-slugs সবগুলোকে ওই guard দিয়ে hard করা হয়েছিল — এই দুটোই বাদ পড়েছে। card অবজেক্টের প্রতিটি ফিল্ড (name, keywords, upright, reversed, advice, loveContext, careerContext, spiritualContext) লাইন ৫৭-৬৮-এ সরাসরি prompt-এ concatenate হয়, এবং -tr ভার্শন প্রতি রিকোয়েস্টে ২ বার পর্যন্ত retry করে।

**প্রভাব**  
URL জানা যে কেউ টোকেন ছাড়াই লুপে POST করে প্রজেক্টের GEMINI_API_KEY-তে সীমাহীন বিল তুলতে পারে, এবং সাইটের নিজের ডোমেইনের আড়ালে attacker-নিয়ন্ত্রিত prompt দিয়ে মডেল রিলে হিসেবে ব্যবহার করতে পারে (আউটপুট রেসপন্স বডিতেই ফেরত আসে)। কোনো rate limit নেই।

**ফিক্স**  
> Add `const denied = await denyUnlessAdmin(req, supabase, corsHeaders); if (denied) return denied;` before `await req.json()` in both generate-tarot-variants/index.ts and generate-tarot-variants-tr/index.ts, exactly as generate-seo-article does.

---

<a id="bug-8"></a>
#### 8. index.html-এ consent-এর আগেই GA4 লোড ও config হয়, কুকি ব্যানার সম্পূর্ণ বাইপাস হয়

`☑ fixed` · 🔴 `high` · `privacy-gdpr` · `WP8`

**অবস্থান:** [`index.html:58`](index.html#L58)

**কী হচ্ছে**  
index.html লাইন ৫৭-৬৪-এ gtag.js লোড হয়ে head parse করার সময়েই gtag('config','G-FMWJC513L1') চলে যায় — React mount হওয়ার আগে, CookieBanner render হওয়ার আগে, এবং GoogleTagManager.tsx-এর gtag('consent','default',{analytics_storage:'denied'}) পাঠানোর আগে। Consent Mode-এ default command না থাকলে consent granted ধরা হয়, তাই _ga/_ga_* কুকি লেখা হয়ে page_view চলে যায়। এই snippet ২৮৭৪টি pre-rendered dist/<route>/index.html-এও বেক করা আছে।

**প্রভাব**  
EU/CH-এর প্রথমবার আসা ভিজিটরের ট্র্যাকিং কোনো আইনি ভিত্তি ছাড়াই শুরু হয়ে যায়; পরে "Alle ablehnen" চাপলেও কিছু undo হয় না। সাইটটি স্পষ্টভাবে de/de_CH টার্গেটেড, তাই GDPR/CH-DSG-এর prior-consent শর্ত ভঙ্গ হয় — নিয়ন্ত্রক ঝুঁকি ও ConsentManager UI-টি নিছক শোভাবর্ধক।

**ফিক্স**  
> Delete the inline gtag block from index.html and let GoogleTagManager.tsx own loading — or, if a pre-React fallback is required, emit `gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied'})` inline before the `config` call.

---

<a id="bug-9"></a>
#### 9. initGtag() gtag shim-কে `arguments`-এর বদলে Array push করা ভার্শন দিয়ে replace করে — সব consent command চুপচাপ উপেক্ষিত হয়

`☑ fixed` · 🔴 `high` · `correctness` · `WP6`

**অবস্থান:** [`src/components/analytics/GoogleTagManager.tsx:16`](src/components/analytics/GoogleTagManager.tsx#L16)

**কী হচ্ছে**  
Google-এর ট্যাগ dataLayer entry-কে তখনই command হিসেবে ধরে যখন সেটি native `arguments` object (তাই অফিসিয়াল snippet `function gtag(){dataLayer.push(arguments);}`, যা index.html:61-এ ঠিকই আছে)। এখানে `...args` rest parameter একটি সত্যিকারের Array বানায়, তাই push হওয়া `["consent","default",{...}]` inert ডেটা হিসেবে গণ্য হয়। mount-এ এই shim index.html-এর সঠিক shim-টিকে overwrite করে দেয়, ফলে লাইন ৩৩-এর consent default, ৪৪-এর url_passthrough, ৪৭-এর ads_data_redaction এবং ৬৫-এর consent update সবই no-op।

**প্রভাব**  
কনসোলে "[GTM Consent] Default consent initialized (analytics: denied)" লগ হয় বলে মনে হয় সব ঠিক আছে, অথচ GTM একটিও consent সিগন্যাল পায় না। ব্যবহারকারী যা-ই বেছে নিন, Google Consent Mode কখনো সক্রিয় হয় না — GDPR ঝুঁকি প্লাস consent দেওয়া কনভার্শনগুলোও সঠিকভাবে রেকর্ড হয় না।

**ফিক্স**  
> Use the arguments form: `window.gtag = window.gtag || function gtag(){ window.dataLayer.push(arguments); };` and do not overwrite an existing shim. Also move the `consent default` call into index.html before the gtag loader.

---

<a id="bug-10"></a>
#### 10. অ্যাডমিনের "block user" শুধু একটি ফ্ল্যাগ লেখে যা কেউ পড়ে না — ব্লক করা ইউজারের পূর্ণ অ্যাক্সেস থাকে

`☑ fixed` · 🔴 `high` · `authorization` · `WP6`

**অবস্থান:** [`supabase/functions/admin-user-actions/index.ts:101`](supabase/functions/admin-user-actions/index.ts#L101)

**কী হচ্ছে**  
handler কেবল profiles.is_blocked = true সেট করে; supabaseAdmin.auth.admin.updateUserById(userId, { ban_duration }) কখনো কল করা হয় না। পুরো রিপোতে is_blocked-এর সব read site শুধু badge/opacity রেন্ডার করে (AdminUsers.tsx:209,395,429,532 ও useAdminStats.ts:341)। কোনো RLS policy, edge function বা AuthContext এটি চেক করে না। উপরন্তু profiles-এর UPDATE policy column-agnostic হওয়ায় ইউজার নিজেই `update({ is_blocked: false })` চালিয়ে ফ্ল্যাগ মুছে দিতে পারেন।

**প্রভাব**  
অ্যাডমিন abuse/fraud/chargeback অ্যাকাউন্ট ব্লক করে লাল "Blocked" ব্যাজ দেখে নিশ্চিত হন, অথচ ওই ইউজার আগের মতোই লগইন করেন, রিডিং জেনারেট করেন ও কেনাকাটা করেন। মডারেশন কন্ট্রোল নীরবে ফেল করে এবং অপারেটরকে মিথ্যা নিশ্চয়তা দেয়।

**ফিক্স**  
> Enforce the flag: call auth.admin.updateUserById with a ban_duration, add `AND NOT is_blocked` (via a SECURITY DEFINER helper) to the RLS policies gating user content, check it in check-subscription/create-checkout, and REVOKE UPDATE(is_blocked) FROM authenticated.

---

<a id="bug-12"></a>
#### 12. generate-annual-reading-এর prompt পুরোপুরি জার্মান — yearly-subscription-only রিডিং প্রতিটি locale-এ জার্মানে যায়

`☑ fixed` · 🔴 `high` · `i18n` · `WP3`

**অবস্থান:** [`supabase/functions/generate-annual-reading/index.ts:319`](supabase/functions/generate-annual-reading/index.ts#L319)

**কী হচ্ছে**  
generateAnnualContent(cards, sunSign, moonSign, year)-এ কোনো language প্যারামিটার নেই এবং system message আক্ষরিকভাবে "auf Deutsch" লিখতে বলে। Parser জার্মান লেবেল (JANUAR_IMPULS … DEZEMBER_IMPULS, JAHRESTHEMA, JAHRESRAT) খোঁজে এবং সব fallback string জার্মান। Function লাইন ৫৬১-এ preferred_language পড়ে, কিন্তু সেটি শুধু ইমেইল টেমপ্লেট বাছতে ব্যবহার করে (লাইন ৬১০)। annual_readings-এ language কলাম নেই এবং UNIQUE (user_id, year) constraint আছে।

**প্রভাব**  
তুর্কি/স্প্যানিশ yearly সাবস্ক্রাইবার সঠিক ভাষার ইমেইল পান, কিন্তু CTA ক্লিক করলে ১২ মাসের সম্পূর্ণ জার্মান টেক্সট দেখেন — সাইটের সবচেয়ে দামি, hard-paywalled ফিচারটি ৬টির মধ্যে ৫টি ভাষায় অব্যবহারযোগ্য। unique constraint-এর কারণে ওই বছরের জন্য আর কখনো সঠিক ভাষায় রি-জেনারেট করা যায় না।

**ফিক্স**  
> Pass `preferredLanguage` into generateAnnualContent, build per-language prompts/labels (as generate-astro-chart does with LANGUAGE_PROMPTS), add a language column to annual_readings and widen the unique constraint to (user_id, year, language).

---

<a id="bug-13"></a>
#### 13. generate-weekly-horoscope hard-coded জার্মান prompt ব্যবহার করে ও কোনো language সংরক্ষণ করে না

`☑ fixed` · 🔴 `high` · `i18n` · `WP3`

**অবস্থান:** [`supabase/functions/generate-weekly-horoscope/index.ts:189`](supabase/functions/generate-weekly-horoscope/index.ts#L189)

**কী হচ্ছে**  
Function request body-ই পড়ে না — শুধু Authorization header নেয়; "language" শব্দটি ৩০৫ লাইনের ফাইলে একবারও নেই। System ও user দুটো prompt-ই জার্মান, parseSection জার্মান লেবেলের regex ব্যবহার করে, এবং weekly_horoscopes টেবিলে language কলাম নেই (20260727120100 শুধু UNIQUE(user_id, week_start) যোগ করে)। বাকি ছয়টি generator (daily-horoscope, morning-impulse, weekly-energy, monthly-outlook, monthly-message, weekly-impulse) সবাই language নেয় ও সংরক্ষণ করে — শুধু এটিই migrate হয়নি।

**প্রভাব**  
পেইং তুর্কি/স্প্যানিশ/ফ্রেঞ্চ/ইতালীয়/ইংরেজি সাবস্ক্রাইবার সম্পূর্ণ অনূদিত UI-এর ভেতরে জার্মান গদ্য দেখেন, আর parsing ব্যর্থ হলে 'Eine Woche voller Möglichkeiten erwartet dich.' সেভ হয়ে যায়। week_start-ভিত্তিক cache-এর কারণে locale বদলালেও ওই সপ্তাহে জার্মান row-ই ফেরত আসে।

**ফিক্স**  
> Add a `language` column + UNIQUE(user_id, week_start, language), read `language` from the body, and switch to the multi-language prompt/label pattern used by generate-daily-horoscope (LANGUAGE_NAMES + 'Write ALL content in ${targetLanguage}').

---


### 🟠 MEDIUM

<a id="bug-7"></a>
#### 7. Refund ও chargeback কখনো purchase বাতিল করে না — entitlement আর রেভিনিউ দুটোই গুনতে থাকে

`☑ fixed` · 🟠 `medium` · `payment` · `WP9`

**অবস্থান:** [`supabase/functions/stripe-webhook/index.ts:123`](supabase/functions/stripe-webhook/index.ts#L123)

**কী হচ্ছে**  
charge.refunded handler শুধু recordRefund() ডাকে, যা কেবল commissions টেবিল স্পর্শ করে — purchases বা subscriptions-এ কিছুই লেখে না। পুরো রিপোতে কোথাও purchase status 'refunded' করা হয় না। charge.dispute.created-এর কোনো case-ই নেই। ফলে check-subscription/index.ts:479-486 এখনো status='completed' AND used_at IS NULL row টি unusedPurchases-এ ফেরত দেয় এবং hasSubscription=true সহ createdAt + ১ বছর subscriptionEnd সেট করে।

**প্রভাব**  
কাস্টমার দুটি €3.99 প্রিমিয়াম রিডিং কিনে একটি ব্যবহার করে পুরো টাকা রিফান্ড নিলেও দ্বিতীয় ক্রেডিট দিয়ে এক বছর প্রিমিয়াম অ্যাক্সেস ধরে রাখতে পারেন। পাশাপাশি useAdminStats.ts:183 ও পেমেন্ট হিস্ট্রি ফেরত দেওয়া টাকাকে চিরকাল রেভিনিউ হিসেবে দেখায় — অ্যাডমিনের কাছে অ্যাক্সেস কেড়ে নেওয়ার কোনো উপায় নেই সব purchase মুছে ফেলা ছাড়া।

**ফিক্স**  
> In the charge.refunded (and a new charge.dispute.created) handler, resolve the purchases row via payment_intent/invoice id and set status='refunded' (or used_at=now()), and filter refunded rows out of the admin revenue aggregates.

---

<a id="bug-11"></a>
#### 11. Coupon max_uses শুধু counter বাড়ানোর সময় enforce হয়, তাই limited কোড অতিরিক্ত রিডিম করা যায় (TOCTOU)

`☑ fixed` · 🟠 `medium` · `payment` · `WP8`

**অবস্থান:** [`supabase/functions/create-checkout/index.ts:137`](supabase/functions/create-checkout/index.ts#L137)

**কী হচ্ছে**  
create-checkout `current_uses < max_uses` চেক করে ডিসকাউন্টেড Stripe session বানায়, কিন্তু ইচ্ছাকৃতভাবে use গোনে না (লাইন ৩০৬-৩০৮) — counter কেবল checkout.session.completed-এ বাড়ে। Stripe coupon-টিও max_redemptions ছাড়াই বানানো হয় (লাইন ২২৩-২৩৬)। এমনকি stripe-webhook/index.ts:189-198 increment_coupon_use-এর return value ফেলে দেয়, তাই cap ছাড়ানোর পরে RPC NULL ফেরত দিলেও purchase upsert হয়ে অ্যাক্সেস দেওয়া হয়।

**প্রভাব**  
max_uses = 1 ও ১০০% ডিসকাউন্টের influencer কোড পাবলিকলি পোস্ট হলে একই মিনিটে ৫০ জন ক্লিক করলে ৫০ জনই ফ্রি সাবস্ক্রিপশন পেয়ে যান — কার্যকর cap দাঁড়ায় max_uses + চলমান অসমাপ্ত checkout সংখ্যা, আর Stripe session ২৪ ঘণ্টা বৈধ থাকে। সরাসরি রেভিনিউ লস।

**ফিক্স**  
> Reserve the redemption at session-creation time (insert into coupon_redemptions keyed on the new session id and hold the counter), release it on checkout.session.expired, and check increment_coupon_use's return value in the webhook before granting access.

---

<a id="bug-14"></a>
#### 14. আটটি per-user কনটেন্ট টেবিলে auth.users-এর FK নেই এবং কখনো ডিলিট হয় না — অ্যাকাউন্ট মুছলেও PII থেকে যায়

`☑ fixed` · 🟠 `medium` · `data-retention` · `WP2`

**অবস্থান:** [`supabase/migrations/20260202132736_3f6f3bb5-9c9a-4872-9ba9-f8985b92b5cf.sql:4`](supabase/migrations/20260202132736_3f6f3bb5-9c9a-4872-9ba9-f8985b92b5cf.sql#L4)

**কী হচ্ছে**  
compatibility_analyses, annual_readings, daily_tarot_astro_fusion, life_area_horoscopes এবং 20260202091351-এর চারটি টেবিল সবগুলোতেই `user_id UUID NOT NULL` কোনো REFERENCES auth.users(id) ON DELETE CASCADE ছাড়া। delete-account/index.ts:94-131 এবং admin-user-actions-এর 'delete-user' কেবল saved_readings, purchases, subscriptions, user_roles ও profiles মুছে।

**প্রভাব**  
"delete my account" চাপার পরেও person1_name, person1_birth_date, person1_birth_time, person2_name, person2_birth_date, person2_birth_time চিরকাল ডেটাবেসে থেকে যায় — GDPR Art. 17 erasure লঙ্ঘন। যেসব row-তে share_id সেট আছে সেগুলো "Anyone can view shared…" policy-র কারণে পাবলিকলি পঠনযোগ্য থাকে, অথচ DELETE policy auth.uid() = user_id চাওয়ায় এখন কেউই সেগুলো মুছতে পারে না।

**ফিক্স**  
> Add `REFERENCES auth.users(id) ON DELETE CASCADE` to user_id on all eight tables (after cleaning orphans), and explicitly delete from each of them in delete-account and admin-user-actions.

---

<a id="bug-15"></a>
#### 15. Deploy স্ক্রিপ্ট প্রতিটি migration replay করায় বাতিল করা permissive policy প্রতি ডিপ্লয়ে আবার live হয়

`☑ fixed` · 🟠 `medium` · `security` · `WP2`

**অবস্থান:** [`supabase/migrations/20260129102422_4393459f-1c8d-4132-bb92-f15daf178064.sql:3`](supabase/migrations/20260129102422_4393459f-1c8d-4132-bb92-f15daf178064.sql#L3)

**কী হচ্ছে**  
deploy/copy functions and migrations.sh:33-39 প্রতি ডিপ্লয়ে `for f in *.sql; do psql -f "$f"; done` চালায় — কোনো migration-tracking টেবিল বা ON_ERROR_STOP নেই। ফলে 20260129102422-এর `CREATE POLICY "deny_public_access" ON public.profiles FOR SELECT USING (auth.uid() IS NOT NULL)` (PERMISSIVE, তাই OR হয়ে own-row restriction গিলে ফেলে) এবং 20260121211824:67-এর `CREATE POLICY "Users can insert their own purchases" ... WITH CHECK (auth.uid() = user_id)` প্রতিবার আবার তৈরি হয় এবং কয়েক সেকেন্ড/কয়েক ডজন ফাইল পরে যথাক্রমে 20260201070750 ও 20260204200256 সেগুলো ড্রপ করে। একই ফাইলের পাশের দুটি policy ঠিক এই কারণেই in-place ফিক্স করা হয়েছিল (লাইন ৪৫-৫৬ কমেন্ট দ্রষ্টব্য) — এই দুটি বাদ পড়েছে।

**প্রভাব**  
ডিপ্লয় উইন্ডোতে যেকোনো লগইন করা ইউজার `GET /rest/v1/profiles?select=*` দিয়ে সব ইউজারের email, display_name, birth_date, birth_time, birth_place, stripe_customer_id ডাম্প করতে পারে; এবং purchases-এ নিজের নামে status='completed' row ঢুকিয়ে বিনামূল্যে এক বছরের প্রিমিয়াম নিতে পারে। ডিপ্লয় আংশিক ব্যর্থ হলে policy স্থায়ীভাবে থেকে যায়।

**ফিক্স**  
> Delete both access-widening CREATE POLICY statements from their migration files (or mark them AS RESTRICTIVE); never rely on a later migration to undo a widening statement under a replay-all deploy script. Better: add a schema_migrations ledger so files run once.

---

<a id="bug-16"></a>
#### 16. generate-personal-summary subscription invoice ও trial fee-কে entitlement ধরে — বাতিল করা সাবস্ক্রাইবার চিরকাল প্রিমিয়াম পান

`☑ fixed` · 🟠 `medium` · `correctness` · `WP2`

**অবস্থান:** [`supabase/functions/generate-personal-summary/index.ts:67`](supabase/functions/generate-personal-summary/index.ts#L67)

**কী হচ্ছে**  
purchases টেবিল entitlement-এর টেবিল নয়: stripe-webhook প্রতিটি পরিশোধিত subscription invoice সেখানে status='completed' হিসেবে লেখে (index.ts:347-356), আর convert-trial-subscriptions পুরনো invoice ব্যাকফিল করে। এখানে query শুধু status='completed' ফিল্টার করে — না `used_at IS NULL`, না product-tier ফিল্টার। check-subscription/index.ts:44-57-এ ENTITLEMENT_TIERS দিয়ে ঠিক এই বাগটিই ফিক্স করা আছে; এই function আপডেট হয়নি। সাবস্ক্রিপশন branch-ও দুর্বল: `.in('status',['active','trialing'])`-এ কোনো current_period_end bound নেই।

**প্রভাব**  
যিনি কখনো €1.99 trial ফি দিয়েছেন বা যার পুরনো renewal invoice টেবিলে আছে, তিনি সাবস্ক্রিপশন বাতিলের কয়েক বছর পরেও প্রিমিয়াম AI Personal Summary জেনারেট করতে থাকেন — churned ইউজারদের কাছ থেকে হারানো রিনিউয়াল রেভিনিউ প্লাস চলমান Gemini খরচ।

**ফিক্স**  
> Filter to entitlement-granting products and unconsumed rows — `.is('used_at', null)` plus `stripe_product_id IN (single/premium product ids)`, mirroring check-subscription's ENTITLEMENT_TIERS — and require `current_period_end > now()` on the subscription lookup.

---

<a id="bug-17"></a>
#### 17. Self-referral ব্লক করা নেই — অনুমোদিত পার্টনার নিজের কেনাকাটায় নিজেই কমিশন পান

`☑ fixed` · 🟠 `medium` · `security` · `WP3`

**অবস্থান:** [`supabase/functions/common/affiliate.ts:109`](supabase/functions/common/affiliate.ts#L109)

**কী হচ্ছে**  
ensureReferral coupon থেকে পার্টনার resolve করে শুধু isNewCustomer() চেক করে; partner.user_id-এর সঙ্গে ক্রেতার userId কখনো তুলনা করে না। partnerForCoupon তো user_id সিলেক্টই করে না। create-checkout বা validate-coupon-এও কোনো guard নেই, এবং partner_referrals টেবিলে কোনো CHECK/trigger নেই। অনুমোদনের সময় admin-partner-actions পার্টনারের জন্য auth অ্যাকাউন্ট বানায়, যেটির কোনো পূর্ববর্তী purchase না থাকায় isNewCustomer true হয়।

**প্রভাব**  
পার্টনার নিজের অ্যাকাউন্টে নিজের ২০% কোড দিয়ে yearly কেনেন (€89.90 → €71.92), আর নিজেকেই €34.16 কমিশন বুক হয় — অর্থাৎ নিজের টাকার উপর ২০% ছাড় প্লাস ৪৭.৫% ফেরত, এবং বন্ধু/পরিবারের প্রতিটি অ্যাকাউন্টে পুনরাবৃত্তিযোগ্য।

**ফিক্স**  
> Select partner.user_id in partnerForCoupon and, in ensureReferral, return null when partner.user_id === userId (and ideally when the buyer's email matches partners.email).

---

<a id="bug-18"></a>
#### 18. Trial কমিশনে কোনো Stripe charge/invoice/payment-intent আইডি থাকে না, তাই রিফান্ড হওয়া trial-ও পে হয়ে যায়

`☑ fixed` · 🟠 `medium` · `payment` · `WP1`

**অবস্থান:** [`supabase/functions/common/affiliate.ts:210`](supabase/functions/common/affiliate.ts#L210)

**কী হচ্ছে**  
Trial প্ল্যান mode:'subscription', আর subscription-mode Checkout Session-এ payment_intent = null। তাই trial কমিশন row লেখা হয় stripe_invoice_id, stripe_payment_intent_id ও stripe_charge_id তিনটিই NULL রেখে। recordRefund শুধু ওই তিনটি কলামে `.eq` করে ম্যাচ খোঁজে, আর NULL-এর বিপরীতে `.eq` কখনো ম্যাচ করে না।

**প্রভাব**  
কাস্টমারের €1.99 trial ফি রিফান্ড করা হলে charge.refunded ফায়ার হয়, কিন্তু কোনো trial কমিশন পাওয়া যায় না; ২০ দিন পরে সেটি 'released' হয়ে credit note-এ পে হয়ে যায়। "Refund → no payout" acceptance test প্রতিটি trial-এর ক্ষেত্রেই ফেল করে।

**ফিক্স**  
> Populate the trial commission from the subscription's first invoice (invoice id / charge id), or additionally match refunds via customer_user_id + the checkout session id stored in stripe_reference.

---

<a id="bug-19"></a>
#### 19. আংশিক রিফান্ড ভুলভাবে হ্যান্ডল হয়: প্রথমটি পুরো কমিশন বাতিল করে, দ্বিতীয়টি নীরবে হারিয়ে যায়

`☑ fixed` · 🟠 `medium` · `payment` · `WP11`

**অবস্থান:** [`supabase/functions/common/affiliate.ts:339`](supabase/functions/common/affiliate.ts#L339)

**কী হচ্ছে**  
দুটি পরিপূরক ত্রুটি। (ক) unsettled branch (`if (!commission.statement_id)`)-এ লাইন ৩৩৫-এ হিসাব করা refundedEur ব্যবহারই করা হয় না — settled branch যেখানে `ratio = min(1, refundedEur/gross)` দিয়ে prorate করে, সেখানে এটি নির্বিচারে পুরো কমিশন 'cancelled' করে দেয়। (খ) settled branch-এ adjustment row-এর key `${chargeId}:refund_adj`, অথচ commissions.stripe_reference হলো TEXT UNIQUE — তাই একই charge-এ দ্বিতীয় আংশিক রিফান্ড 23505 পেয়ে "idempotent skip" হিসেবে ফেলে দেওয়া হয় (return value চেকও হয় না)।

**প্রভাব**  
€89.90 বার্ষিক চার্জে €5 goodwill রিফান্ড দিলে পার্টনার পুরো €42.70 কমিশন হারান, আর idx_commissions_customer_type_once unique index-এর কারণে সেটি আর কখনো পুনরায় বুক করা যায় না। উল্টো দিকে, credit note-এ চলে যাওয়া কমিশনে দ্বিতীয় আংশিক রিফান্ড কখনো ব্যালেন্স কমায় না — মার্চেন্ট বেশি টাকা দিয়ে ফেলেন। কোনো reconciliation path নেই।

**ফিক্স**  
> Apply the same ratio pro-rating in the unsettled branch (only cancel outright at ratio >= 1), make the adjustment reference unique per refund (`${chargeId}:refund_adj:${refundId}`), book the delta rather than the cumulative ratio, and check insertCommission's return value.

---

<a id="bug-20"></a>
#### 20. কিছুই চার্জ না হলেও trial purchase €1.99 হিসেবে রেকর্ড হয় (`amount_total || 199`)

`☑ fixed` · 🟠 `medium` · `correctness` · `WP10`

**অবস্থান:** [`supabase/functions/verify-checkout/index.ts:245`](supabase/functions/verify-checkout/index.ts#L245)

**কী হচ্ছে**  
verify-checkout ইচ্ছাকৃতভাবে payment_status 'no_payment_required'-কে settled ধরে (লাইন ৮১-৮৪) — যেটি ঠিক তখনই হয় যখন ১০০%/পূর্ণ-অঙ্কের কুপন কিছুই চার্জ করার মতো রাখে না। এরপর `amount: session.amount_total || 199` লেখা হয়; amount_total = 0 falsy বলে fallback ফায়ার করে এবং কখনো না-নেওয়া €1.99 status='completed' হিসেবে purchases-এ ঢুকে যায়। verify-checkout-fallback/index.ts:221-এ হুবহু একই কোড। তুলনায় stripe-webhook/index.ts:316-319 শূন্য অঙ্কের invoice-এ কিছুই লেখে না।

**প্রভাব**  
অ্যাডমিন রেভিনিউ টোটাল (useAdminStats.ts:183) ফুলে যায়, এবং যে কাস্টমার এক পয়সাও দেননি তিনি নিজের পেমেন্ট হিস্ট্রিতে '€1.99 Testabo-Startgebühr' দেখেন — যা তিনি ব্যাংকে dispute করতে পারেন।

**ফিক্স**  
> Use `session.amount_total ?? 0` and skip writing a purchases row when the settled amount is 0 (a no_payment_required checkout collected nothing). Same at verify-checkout-fallback/index.ts:221.

---

<a id="bug-21"></a>
#### 21. একবারের রিডিং ক্রেতাদের "Monats-Abo" সক্রিয় সাবস্ক্রাইবার হিসেবে দেখানো হয়, সঙ্গে বানানো এক বছরের শেষ তারিখ

`☑ fixed` · 🟠 `medium` · `correctness` · `WP11`

**অবস্থান:** [`src/pages/UserDashboard.tsx:440`](src/pages/UserDashboard.tsx#L440)

**কী হচ্ছে**  
check-subscription অব্যবহৃত one-time purchase থাকলে ইচ্ছাকৃতভাবে hasSubscription=true দেয় এবং subscriptionTier = 'single'/'premium', subscriptionEnd = createdAt + ১ বছর সেট করে। UserDashboard শুধু hasSubscription দেখে, accessSource কখনো পড়ে না, আর tier ternary (লাইন ৪৪৯-৪৫৩) 'single'/'premium' কেস না থাকায় else-এ পড়ে 'Monats-Abo' দেখায়। ফলে লাইন ৫৪৮-৫৮২-এর জন্য লেখা "unused purchases" ক্রেডিট লিস্টটি dead code হয়ে গেছে।

**প্রভাব**  
€3.99-এ একটিমাত্র রিডিং কেনা কাস্টমার সোনালি "Monats-Abo" ব্যাজ, ঠিক এক বছর পরের "Abo endet" তারিখ এবং "Abo verwalten" বাটন দেখেন — যে বাটন এমন Stripe billing portal খোলে যেখানে কোনো সাবস্ক্রিপশনই নেই। বিলিং স্টেট ভুলভাবে উপস্থাপিত হয়, সাপোর্ট ও বিশ্বাসের সমস্যা তৈরি করে।

**ফিক্স**  
> Gate this block on `accessSource === 'stripe' || accessSource === 'manual_grant'` (already exposed by useSubscription) and render the existing one-time-purchase credit state otherwise.

---

<a id="bug-22"></a>
#### 22. একাধিক ইমেইল পাঠানোর পথ rate limiter ও email_logs লেজার সম্পূর্ণ বাইপাস করে

`☑ fixed` · 🟠 `medium` · `security` · `WP9`

**অবস্থান:** [`supabase/functions/send-password-reset/index.ts:519`](supabase/functions/send-password-reset/index.ts#L519)

**কী হচ্ছে**  
common/smtp.ts:108-123-এ checkEmailRateLimit শুধু তখনই চলে যখন sendEmail-কে দ্বিতীয় আর্গুমেন্ট হিসেবে supabaseClient দেওয়া হয়। send-password-reset/index.ts:519 (verify_jwt=false, body থেকে যেকোনো email নেয়), send-email/index.ts:91 (পাবলিক কন্টাক্ট ফর্ম), generate-weekly-impulse/index.ts:754 ও generate-monthly-message/index.ts:798 — সবগুলোই ক্লায়েন্ট ছাড়া কল করে এবং কোনো email_logs row লেখে না। forceEmail-এ কোনো admin/role চেকও নেই (কমেন্ট দাবি করে এটি অ্যাডমিন-only), আর অবৈধ `language` মান দিয়ে upsert conflict key মিস করিয়ে প্রতিবার নতুন Gemini জেনারেশন + SMTP send ট্রিগার করা যায়।

**প্রভাব**  
অননুমোদিত আক্রমণকারী লুপে POST করে যেকোনো নিবন্ধিত ভিকটিমের ইনবক্সে সীমাহীন আসল password-reset মেইল পাঠাতে পারে। যেহেতু এই send গুলো কখনো লগ হয় না, ৮০-মেইল/ঘণ্টার লেজার বাস্তব ব্যবহারের চেয়ে কম গোনে — SMTP কোটা নীরবে শেষ হয়ে যায় এবং weekly/monthly/dunning ব্যাচগুলো ফেল করে বা sender throttle/spam-flag হয়।

**ফিক্স**  
> Pass `supabaseAdmin` as the second arg to `sendEmail` and insert an `email_logs` row per send in all four call sites; add a per-recipient/IP throttle before generateLink; require an admin role for `forceEmail` and whitelist `language` against the six supported codes.

---

<a id="bug-23"></a>
#### 23. যাচাই না করা request প্যারামিটার cache/dedupe key হিসেবে ব্যবহৃত হয় — প্রতিদিনের generation cap সহজেই বাইপাস

`☑ fixed` · 🟠 `medium` · `security` · `WP12`

**অবস্থান:** [`supabase/functions/generate-daily-horoscope/index.ts:406`](supabase/functions/generate-daily-horoscope/index.ts#L406)

**কী হচ্ছে**  
generate-daily-horoscope `language`-কে যেকোনো string হিসেবে মেনে নেয় এবং সেটিকেই existence check ও `onConflict: 'user_id,date,language'`-এর তৃতীয় উপাদান বানায়। তাই {"language":"de1"}, "de2" … পাঠালে প্রতিবার cache miss হয়ে নতুন Gemini কল হয়। হুবহু একই প্যাটার্ন generate-morning-impulse, generate-weekly-energy, generate-monthly-outlook, generate-weekly-impulse, generate-monthly-message ও generate-daily-tarot-astro-fusion-এ। generate-astro-chart-এ একই সমস্যা sunSign/moonSign/risingSign নিয়ে — labels[sunSign] || sunSign fallback কাঁচা string সরাসরি prompt-এ ঢোকায় এবং প্রতিটি ভিন্ন junk key নতুন astro_chart_analyses row বানায়। কোনো টেবিলেই CHECK constraint নেই।

**প্রভাব**  
যেকোনো লগইন করা ফ্রি ইউজার ~৭টি এন্ডপয়েন্টে লুপ চালিয়ে অ্যাকাউন্টের AI খরচ যতখুশি বাড়াতে পারে এবং টেবিলগুলো সীমাহীনভাবে ফোলাতে পারে। bogus language-এর row গুলো UI কখনো দেখায় না (UI শুধু ৬টি আসল কোড query করে), তাই খরচ ধরা পড়ার আগে অনেক দেরি হয়ে যায়।

**ফিক্স**  
> Add a shared `const SUPPORTED = ['de','en','es','fr','it','tr']` guard (`language = SUPPORTED.includes(body?.language) ? body.language : 'de'`) in every generator, and validate sunSign/moonSign/risingSign against Object.keys(ZODIAC_LABELS.de) in generate-astro-chart, returning 400 otherwise.

---

<a id="bug-24"></a>
#### 24. useCookieConsent প্রতি কম্পোনেন্টে আলাদা state রাখে, তাই consent দেওয়া GoogleTagManager-এ পৌঁছায় না

`☑ fixed` · 🟠 `medium` · `correctness` · `WP10`

**অবস্থান:** [`src/hooks/useCookieConsent.ts:21`](src/hooks/useCookieConsent.ts#L21)

**কী হচ্ছে**  
hook-টি নিছক useState — কোনো React context, event emitter বা `storage` listener নেই। Layout.tsx-এ <GoogleTagManager /> (লাইন ৩০) আর <CookieBanner /> (লাইন ৪৪) sibling হিসেবে mount হয়, প্রত্যেকে নিজস্ব state instance বানায়। "Alle akzeptieren" চাপলে saveConsent localStorage লিখে শুধু CookieBanner-এর state আপডেট করে; GoogleTagManager-এর instance-এ consent এখনো null, তাই তার effect লাইন ৬০-এ bail করে। Footer.tsx:11-এর resetConsent-ও একই কারণে ব্যানার আর খোলে না।

**প্রভাব**  
যে ব্যবহারকারী স্পষ্টভাবে analytics/marketing consent দিলেন, তার বর্তমান পেজ-ভিউয়ে gtag consent update বা consent_update dataLayer push কিছুই যায় না — ল্যান্ডিং পেজে হওয়া কনভার্শনগুলো denied অবস্থায় ফায়ার হয়ে হারিয়ে যায়। উল্টোভাবে আগে consent দিয়ে পরে reject করলে downgrade সিগন্যালও দেরিতে যায়। ফুটারের কুকি-সেটিংস বাটন পুরোপুরি অকেজো।

**ফিক্স**  
> Hoist consent into a React context provider (or dispatch a custom event / listen for `storage`) so all consumers of useCookieConsent share one state.

---

<a id="bug-25"></a>
#### 25. ভাষা পরিবর্তনকারী DB-slug URL গুলো পুরনো ভাষার slug দিয়েই বানায়, ফলে প্রতিটি lexicon ও card-article পেজে "not found"

`☑ fixed` · 🟠 `medium` · `correctness` · `WP11`

**অবস্থান:** [`src/i18n/context.tsx:169`](src/i18n/context.tsx#L169)

**কী হচ্ছে**  
switchLanguage প্রথমে exact ROUTE_MAPPINGS ম্যাচ চেষ্টা করে; detail পেজে longest-prefix লুপে (লাইন ১৫৯-১৬৫) পড়ে যেখানে কেবল base segment অনুবাদ হয় এবং remainingPath হুবহু জোড়া লাগে। কিন্তু lexicon ও card-SEO-article slug প্রতি ভাষায় আলাদা (common/slug.ts সেগুলো localized card name থেকে বানায়; prerender ও prerender-db-pages card_id দিয়ে alternates resolve করে)। ক্লায়েন্ট-সাইডে cross-language slug resolver নেই।

**প্রভাব**  
/de/lexikon/der-narr-tarot-lexikon-এ থেকে EN চাপলে ব্যবহারকারী /en/lexicon/der-narr-tarot-lexikon-এ যান — এমন কোনো row নেই, তাই LexikonDetail নীরবে lexicon index-এ রিডিরেক্ট করে। /de/ratgeber/karten/<slug> → /en/guide/cards/<german-slug>-এ noIndex "not found" পেজ দেখায়। প্রায় ৭৮×৬ lexicon পেজ ও ৭৮×৪×৬ card article, অর্থাৎ সাইটের ইনডেক্সযোগ্য কনটেন্টের বড় অংশে ভাষা সুইচার ভাঙা।

**ফিক্স**  
> For lexicon/guideCards detail paths, look up the sibling-language slug (by card_id / card_id+context, as prerender-db-pages.ts already does) before navigating, and fall back to the localized index only when no translation exists.

---

<a id="bug-26"></a>
#### 26. Prerender edge function-এ `partner`/`affiliateTerms` রুট নেই, তাই sitemap-এ থাকা ১২টি URL ক্রলারকে 404 + noindex দেয়

`☑ fixed` · 🟠 `medium` · `seo` · `WP11`

**অবস্থান:** [`supabase/functions/prerender/index.ts:1592`](supabase/functions/prerender/index.ts#L1592)

**কী হচ্ছে**  
prerender function-এর নিজস্ব ROUTE_MAPPINGS-এ ৩৯টি key আছে, কিন্তু `partner` ও `affiliateTerms` নেই — যদিও দুটোই src/i18n/types.ts এবং sitemap function-এ (partner: 'partner', affiliateTerms: 'partner-agb') আছে। getRouteKeyFromPath null ফেরত দিলে লাইন ১৫৯২-এর fallback HTTP 404 ও `<meta name="robots" content="noindex, nofollow">` দেয়। Vercel-এ middleware.ts:96 প্রতিটি bot রিকোয়েস্ট নিঃশর্তে এই function-এ proxy করে; nginx-এ scripts/prerender.ts (যা ব্যর্থতা গিলে exit 0 করে) snapshot লিখতে না পারলেই একই ফল।

**প্রভাব**  
সাইটম্যাপে জমা দেওয়া affiliate ল্যান্ডিং পেজ ও affiliate-terms পেজ ছয়টি ভাষাতেই ডি-ইনডেক্স হয়ে যায় — নতুন পার্টনার অধিগ্রহণের প্রধান SEO চ্যানেলটি Google-এ অদৃশ্য থাকে, পাশাপাশি Search Console-এ sitemap বনাম 404-এর বিরোধ দেখায়।

**ফিক্স**  
> Add `partner` and `affiliateTerms` (with the six localized slugs) to ROUTE_MAPPINGS and PAGE_META in supabase/functions/prerender/index.ts, and extend src/i18n/edgeFunctionSlugs.test.ts to assert the prerender map has the same key set as src/i18n's ROUTE_MAPPINGS.

---

<a id="bug-27"></a>
#### 27. হাতে লেখা জন্মতারিখ ফেলে দেওয়া হয়, ফলে Chinese-zodiac প্রিমিয়াম সেকশন নীরবে উধাও হয়

`☑ fixed` · 🟠 `medium` · `correctness` · `WP7`

**অবস্থান:** [`src/pages/Legung.tsx:1621`](src/pages/Legung.tsx#L1621)

**কী হচ্ছে**  
`useProfileSigns` শুরুতেই true (লাইন ২৮৫) এবং এটি কেবল ওই toggle বাটনগুলো দিয়ে বদলায় যেগুলো শুধুমাত্র `hasProfileSigns && user` ব্লকের ভেতরে রেন্ডার হয়। যে পেইং ইউজার কখনো Astro profile পূরণ করেননি তার hasProfileSigns === false, তাই toggle দেখা যায় না, BirthDatePicker দেখা যায়, তিনি তারিখ টাইপ করেন — কিন্তু useProfileSigns এখনো true, তাই TarotResult-এ profile?.birth_date (null) পাঠানো হয়। অন্য memo গুলো (লাইন ৬০১-৬১৩) ঠিকই fallback করে, এই prop করে না।

**প্রভাব**  
ইউজার জন্মতারিখ দেওয়ার পরেও সম্পূর্ণ Chinese-zodiac সেকশন এবং PDF-এর প্রিমিয়াম East-West Harmony পেজ (pdfGenerator.ts:878) নীরবে অদৃশ্য থাকে — তিনি যে ফিচারের জন্য টাকা দিয়েছেন সেটি কোনো ত্রুটিবার্তা ছাড়াই গায়েব। AstroProfile.tsx:248 manual mode-এ birth_date null সেভ করায় ওই ইউজাররাও একই সমস্যায় পড়েন।

**ফিক্স**  
> Pass `(useProfileSigns && hasProfileSigns ? profile?.birth_date : birthdate) || birthdate || profile?.birth_date || null`, i.e. fall back to the typed birthdate whenever the profile has no birth_date.

---

<a id="bug-28"></a>
#### 28. অ্যাডমিনের "Open commission" পরিসংখ্যান অপরিশোধিত credit note-এর সবকিছু বাদ দেয়, ফলে বকেয়া কম দেখায়

`☑ fixed` · 🟠 `medium` · `correctness` · `WP7`

**অবস্থান:** [`src/pages/admin/AdminPartners.tsx:394`](src/pages/admin/AdminPartners.tsx#L394)

**কী হচ্ছে**  
ফিল্টারটি `(c.status === "pending" || c.status === "released") && !(c.statement_id && paidStatementIds.has(...))`। কিন্তু settlement run কমিশনগুলোকে statement_id সহ status='settled' করে দেয়, তাই প্রথম শর্তেই সেগুলো বাদ পড়ে — আর দ্বিতীয় শর্তটি dead code, কারণ 'pending'/'released' কমিশনে কখনো statement_id থাকে না। usePartnerData.ts:139-152 সঠিকভাবে `pending = unsettled + openStatements` হিসাব করে।

**প্রভাব**  
২৫ তারিখের settlement run-এর পরে যে পার্টনারের €300 একটি open credit note-এ চলে গেছে, অ্যাডমিন টেবিলের "Open commission" কলামে ও ড্যাশবোর্ড টাইলে €0 দেখান — অথচ পুরো €300 এখনো বকেয়া। অ্যাডমিন ও পার্টনার পোর্টাল একই টাকার জন্য পরস্পরবিরোধী সংখ্যা দেখায়, যা payout বিরোধের কারণ হয়।

**ফিক্স**  
> Add the sum of total_commission over that partner's statements with status 'open' to pendingCommission, mirroring usePartnerStats/usePartnerData.

---

<a id="bug-29"></a>
#### 29. অ্যাডমিন লগইনে বাতিল না করা ২ সেকেন্ডের redirect আসল অ্যাডমিনকে প্যানেল থেকে বের করে দেয়

`☑ fixed` · 🟠 `medium` · `correctness` · `WP7`

**অবস্থান:** [`src/pages/admin/AdminAuth.tsx:42`](src/pages/admin/AdminAuth.tsx#L42)

**কী হচ্ছে**  
AuthContext.signIn সফল হলে setUser/setSession/setIsLoading(false) সিঙ্ক্রোনাসলি commit করে, আর role লোডিং ব্যাকগ্রাউন্ডে চালায় (AuthContext.tsx:220-231)। তাই লগইনের পরের প্রথম render-এ user সেট, isLoading false, roles এখনো [] → isAdmin false। Effect তখন else শাখায় গিয়ে "not authorized" দেখিয়ে ২০০০ ms টাইমার arm করে। ~১০০-৩০০ ms পরে roles এসে isAdmin true হয় ও /admin-এ navigate হয়, কিন্তু effect কোনো cleanup ফেরত দেয় না বলে পুরনো টাইমারটি ঠিকই ফায়ার করে।

**প্রভাব**  
স্বাভাবিক ল্যাটেন্সির কানেকশনে প্রতিটি অ্যাডমিন লগইনেই একটি ভুয়া "not authorized" ফ্ল্যাশ দেখা যায় এবং ঠিক ২ সেকেন্ড পরে সদ্য লোড হওয়া অ্যাডমিন ড্যাশবোর্ড রিপ্লেস হয়ে পাবলিক হোমপেজে চলে যায়। role লোডিং ২ সেকেন্ডের বেশি লাগলে লগইন পেজ থেকেই বৈধ অ্যাডমিন বেরিয়ে যান।

**ফিক্স**  
> Store the timer id and clear it in the effect's cleanup (`return () => clearTimeout(id)`), and gate the else branch on roles having actually loaded (e.g. also require !isProfileLoading).

---

<a id="bug-30"></a>
#### 30. ব্যাচ sender-এ স্থায়ীভাবে ব্যর্থ প্রাপকরা প্রতি রানের পুরো বাজেট খেয়ে ফেলে

`☑ fixed` · 🟠 `medium` · `correctness` · `WP8`

**অবস্থান:** [`supabase/functions/send-weekly-impulse-emails/index.ts:400`](supabase/functions/send-weekly-impulse-emails/index.ts#L400)

**কী হচ্ছে**  
`pending` তালিকা তৈরি হয় unordered profiles select থেকে শুধুমাত্র status='sent' row বাদ দিয়ে; 'failed' row লেখা হলেও কখনো কাউকে বাদ দেয় না এবং কোনো attempt cap নেই। লুপ শর্ত `sentCount + errorCount < MAX_EMAILS_PER_RUN` হওয়ায় ব্যর্থতাগুলোও ৬-এর বাজেট থেকেই কাটে। সফল প্রাপকরা পরের tick-এ ফিল্টার হয়ে যান, ব্যর্থরা হন না — তাই ব্যর্থরা ধীরে ধীরে তালিকার সামনে জমা হন। send-monthly-message-emails/index.ts:409 অভিন্ন।

**প্রভাব**  
মাত্র ৬টি স্থায়ীভাবে অডেলিভারেবল ঠিকানা (মুছে ফেলা mailbox → SMTP 550) থাকলেই সোমবারের সব cron রানের পুরো বাজেট শেষ হয়ে যায় এবং তাদের পেছনের সব সুস্থ সাবস্ক্রাইবার নীরবে কোনো weekly impulse পান না — অথচ রেসপন্স HTTP 200-এ `sent: 0, errors: 6` দেখিয়ে স্বাভাবিক মনে হয়।

**ফিক্স**  
> Exclude recipients with N recent 'failed' rows for the same email_type/period (or only count successful sends against MAX_EMAILS_PER_RUN) and add a deterministic ORDER BY.

---

<a id="bug-31"></a>
#### 31. চান্দ্র উইন্ডো UTC মধ্যরাত অতিক্রম করলে new-moon রিমাইন্ডার দুইবার পাঠানো হয়

`☑ fixed` · 🟠 `medium` · `correctness` · `WP4`

**অবস্থান:** [`supabase/functions/send-new-moon-emails/index.ts:322`](supabase/functions/send-new-moon-emails/index.ts#L322)

**কী হচ্ছে**  
isNewMoonDay() নতুন চাঁদের মুহূর্তকে কেন্দ্র করে ~২৪ ঘণ্টার উইন্ডোতে true (daysIntoCycle < 0.5 || > 29.03), কিন্তু idempotency লেজার শুধু চলতি UTC ক্যালেন্ডার দিনে সীমাবদ্ধ। Cron ১০:০০-১১:৫৫ UTC-তে প্রতি ৫ মিনিটে চলে। নতুন চাঁদ ২৩:০০ UTC-তে হলে D দিনের ১১:০০-১১:৫৫ ticks যোগ্য হয়, আবার D+1 দিনের ১০:০০-১১:০০ ticks-ও যোগ্য — কিন্তু D+1-এ todayStart রোল হয়ে যাওয়ায় alreadySent খালি আসে। সহোদর sender গুলো (weekly/monthly) লেজার উইন্ডো eligibility উইন্ডোর সঙ্গে মিলিয়ে রাখে; এটিই একমাত্র ব্যতিক্রম।

**প্রভাব**  
বছরে প্রায় একবার (~৮% নতুন চাঁদে) প্রথম ~৭২ জন সাবস্ক্রাইবার হুবহু একই "New Moon Today" ইমেইল দ্বিতীয়বার পান, আর resume pointer তালিকার শুরুতে ফিরে যাওয়ায় ওই দিনের তালিকার শেষ অংশ কোনো মেইলই পান না — স্প্যাম অভিযোগ ও sender reputation ক্ষতির ঝুঁকি।

**ফিক্স**  
> Key the dedupe on the lunar cycle (store the new-moon instant's date in email_logs, or filter `.gte('created_at', newMoonInstant - 12h)`) instead of UTC midnight.

---

<a id="bug-32"></a>
#### 32. Compatibility পেজ ছয়টি ভাষাতেই কাঁচা translation key লেবেল হিসেবে রেন্ডার করে

`☑ fixed` · 🟠 `medium` · `i18n` · `WP12`

**অবস্থান:** [`src/components/astro/EastWestCompatibilityQuiz.tsx:625`](src/components/astro/EastWestCompatibilityQuiz.tsx#L625)

**কী হচ্ছে**  
লাইন ৬২১-এ ['love','communication','trust','values'] iterate করে লাইন ৬২৫-এ key বানানো হয় `zodiac.compatibility.<category>`। কিন্তু translation ফাইলগুলোতে আছে `zodiac.compatibility.score.love` ইত্যাদি — মাঝে `.score.` সেগমেন্ট সহ। src/i18n/context.tsx:26 lookup miss হলে key-টিই fallback হিসেবে ফেরত দেয়। লাইন ৬৫০-এ `chineseZodiac.compatibility.${category}`-এ অভিন্ন ত্রুটি, এবং compatibilityPdfGenerator.ts:223-227-এ একই key হার্ডকোড করা।

**প্রভাব**  
/de/kompatibilitaet-analyse, /en/compatibility-analysis ইত্যাদিতে "Western" ট্যাব খুললে ভিজিটর আক্ষরিকভাবে "zodiac.compatibility.love", "zodiac.compatibility.trust" ইত্যাদি লেখা দেখেন — পাবলিক পেজে ও ডাউনলোড করা PDF-এ, ছয়টি ভাষাতেই। translationKeys.test.ts এটি ধরতে পারে না কারণ template-literal key স্ক্যান করে না।

**ফিক্স**  
> Change both call sites to `t(`zodiac.compatibility.score.${category}`)` and `t(`chineseZodiac.compatibility.score.${category}`)`, fix compatibilityPdfGenerator.ts:223-227, and extend the key test to catch template-literal keys.

---

<a id="bug-33"></a>
#### 33. PDF-এর রাশি-ইম্পালস দুইবার prefix করা translation key বানায়, ফলে পেইড PDF-এ কাঁচা key ছাপা হয়

`☑ fixed` · 🟠 `medium` · `correctness` · `WP12`

**অবস্থান:** [`src/utils/pdfGenerator.ts:862`](src/utils/pdfGenerator.ts#L862)

**কী হচ্ছে**  
`zodiacSignKey` সবসময় `zodiac.aries` আকারে আসে (Legung.tsx `zodiac.${sunSign}` বানায়, আর TarotResult.tsx:360 ব্যবহারের আগে স্পষ্টভাবে `.replace('zodiac.','')` করে)। PDF জেনারেটর prefix ছাঁটে না, তাই lookup key হয় `legung.result.closingImpulse.zodiac.zodiac.aries` — কোনো ভাষার টেবিলে এটি নেই, এবং t() miss হলে key-টিই ফেরত দেয়।

**প্রভাব**  
প্রতিটি ডাউনলোড করা রিডিং PDF-এর সোনালি "Sternzeichen-Impuls" বক্সে আক্ষরিকভাবে "legung.result.closingImpulse.zodiac.zodiac.aries" লেখা থাকে। PDF export শুধু purchase/subscription থাকলেই পাওয়া যায়, অর্থাৎ ত্রুটিটি একমাত্র পেইং কাস্টমাররাই দেখেন।

**ফিক্স**  
> Strip the prefix like the UI does: t(`legung.result.closingImpulse.zodiac.${zodiacSignKey.replace('zodiac.','')}`)

---

<a id="bug-34"></a>
#### 34. Astro profile-এ "no selection" বাছলে রাশি হিসেবে আক্ষরিক 'none' string সেভ হয়

`☑ fixed` · 🟠 `medium` · `data-integrity` · `WP10`

**অবস্থান:** [`src/pages/AstroProfile.tsx:250`](src/pages/AstroProfile.tsx#L250)

**কী হচ্ছে**  
manual selector গুলো `<Select value={sunSign} onValueChange={setSunSign}>` ব্যবহার করে এবং sentinel `<SelectItem value="none">` রাখে, কিন্তু Profile.tsx:376 (`setSunSign(val === 'none' ? '' : val)`) ও AscendantSelector.tsx:101-এর মতো sentinel-টি কখনো ফেরত ম্যাপ করে না। profiles.sun_sign_manual-এ কোনো CHECK constraint নেই, তাই NULL-এর বদলে 'none' লেখা হয়ে যায়।

**প্রভাব**  
এরপর ড্যাশবোর্ডে ব্যাজে আক্ষরিকভাবে "zodiac.none" লেখা দেখা যায় (এই key কোনো অনুবাদ ফাইলে নেই), Legung প্রোফাইলকে sign-যুক্ত ধরে TarotResult-এ 'zodiac.none' দেখায়, এবং useAstroChart 'none' রাশির জন্য পেইড AI অ্যানালাইসিস জেনারেট ও cache করে। ব্যবহারকারী আগে সেভ করা রাশি আর কখনো মুছতেও পারেন না।

**ফিক্স**  
> Map the sentinel before saving/setting state, e.g. `sun_sign_manual: sunSign && sunSign !== 'none' ? sunSign : null` (as Profile.tsx:376 and AscendantSelector.tsx:101 already do).

---


### 🟡 LOW

<a id="bug-35"></a>
#### 35. generate-daily-tarot-astro-fusion UNIQUE constraint-এর বিপরীতে upsert-এর বদলে .insert() করে — একযোগে জেনারেশনে 500

`☑ fixed` · 🟡 `low` · `race-condition` · `WP4`

**অবস্থান:** [`supabase/functions/generate-daily-tarot-astro-fusion/index.ts:385`](supabase/functions/generate-daily-tarot-astro-fusion/index.ts#L385)

**কী হচ্ছে**  
Migration 20260224000001 `UNIQUE (user_id, date, language)` যোগ করে। লাইন ২৭৫-২৮১-এর `.maybeSingle()` existence check কোনো lock নয়, আর তার পরে বহু সেকেন্ডের Gemini fetch বসে আছে। দুটি overlapping রিকোয়েস্ট (দুই ট্যাব, বা double-click) দুটোই check পাস করে, দুটোই Gemini কল খরচ করে, দ্বিতীয় .insert 23505 পায় — যা catch না হয়ে লাইন ৩৯১-এ rethrow হয়। বাকি সব generator (weekly-horoscope, daily-horoscope, morning-impulse, weekly-energy, monthly-outlook, weekly-impulse, monthly-message) আগেই upsert-এ migrate করা হয়েছে।

**প্রভাব**  
ব্যবহারকারী কাঁচা Postgres বার্তা সহ 500 টোস্ট দেখেন — 'Failed to save fusion: duplicate key value violates unique constraint' — এবং একটি Gemini কল বৃথা যায়। ডেটা নষ্ট হয় না, রিফ্রেশ করলে সঠিক row-ই আসে।

**ফিক্স**  
> Replace `.insert(fusionData)` with `.upsert(fusionData, { onConflict: 'user_id,date,language' })` to match every other generator.

---

<a id="bug-36"></a>
#### 36. Suit-distribution চার্টে Cups বারের প্রস্থ swords-এর সংখ্যা থেকে হিসাব হয়

`☑ fixed` · 🟡 `low` · `correctness` · `WP10`

**অবস্থান:** [`src/components/tarot/TarotResult.tsx:1272`](src/components/tarot/TarotResult.tsx#L1272)

**কী হচ্ছে**  
Cups ব্লকটি লাইন ১২৬২-এ `suitDistribution.cups > 0` দিয়ে শুরু হয় ও লাইন ১২৭৭-এ `{suitDistribution.cups}` লেবেল ছাপে, কিন্তু লাইন ১২৭২-এর width হিসাব `suitDistribution.swords` ব্যবহার করে — copy-paste ত্রুটি (একই expression লাইন ১২৯৩-এর আসল Swords ব্লকেও আছে)। বাকি প্রতিটি row নিজের key ব্যবহার করে।

**প্রভাব**  
যে রিডিংয়ে cups ও swords সংখ্যা আলাদা (প্রায় সব Celtic Cross রিডিং), সেখানে পেইড রেজাল্টে Cups বারের দৈর্ঘ্য ভুল দেখায় — যেমন ৩ Cups ও ০ Swords হলে "3" লেবেলের পাশে ০% প্রস্থের বার। সম্পূর্ণ প্রসাধনিক, কিন্তু পেইড সারফেসে দৃশ্যমান।

**ফিক্স**  
> Use `suitDistribution.cups` for the Cups bar width.

---

<a id="bug-37"></a>
#### 37. display_name escape ছাড়াই email HTML-এ interpolate হয়, greeting ভেঙে যায়

`☑ fixed` · 🟡 `low` · `correctness` · `WP7`

**অবস্থান:** [`supabase/functions/send-weekly-impulse-emails/index.ts:127`](supabase/functions/send-weekly-impulse-emails/index.ts#L127)

**কী হচ্ছে**  
profile.display_name মুক্ত-ফর্ম ইউজার ইনপুট (ড্যাশবোর্ড সেটিংস ফর্ম থেকে সরাসরি আসে, কোনো maxLength/pattern/sanitizer নেই, কলামেও CHECK নেই) এবং লাইন ১৫৭-এ `<h2 ...>${greeting},</h2>`-এ কাঁচা বসে। send-email/index.ts:19-এ escapeHtml() ইতিমধ্যেই আছে কিন্তু কোনো email template-এ import করা হয়নি। একই সমস্যা send-monthly-message-emails/index.ts:168 এবং common/partnerEmails.ts:52-এ (যেখানে পাবলিক partner-register এন্ডপয়েন্ট থেকে অযাচাইকৃত first_name আসে — সেখানে unauthenticated caller প্রাপক ও markup দুটোই নিয়ন্ত্রণ করে)।

**প্রভাব**  
যার display name `<Nova>` ধরনের, তার মেইলের greeting "Hallo" পর্যন্ত এসে কেটে যায় কারণ mail client বাকি অংশ ট্যাগ হিসেবে গিলে ফেলে। partner-register পথে আক্রমণকারী 4mytarot-ব্র্যান্ডেড, DKIM-signed মেইলে নিজের markup/লিঙ্ক ঢোকাতে পারে — ফিশিং ঝুঁকি।

**ফিক্স**  
> Move escapeHtml() from send-email/index.ts:19 into common/emailBody.ts and run display_name/first_name (and any DB-sourced text) through it in all email templates, especially common/partnerEmails.ts.

---

<a id="bug-38"></a>
#### 38. পেমেন্ট হিস্ট্রির প্রোডাক্ট নাম ছয়টি ভাষাতেই হার্ডকোড করা জার্মান

`☑ fixed` · 🟡 `low` · `i18n` · `WP11`

**অবস্থান:** [`src/hooks/usePaymentHistory.ts:67`](src/hooks/usePaymentHistory.ts#L67)

**কী হচ্ছে**  
getProductName হুক-এ কোনো useLanguage/t import নেই; এটি amount-এর উপর ভিত্তি করে 'Testabo-Startgebühr', 'Premium-Legung', 'Einzel-Legung', 'Monats-Abo', 'Jahres-Abo' ফেরত দেয়, আর UserDashboard.tsx:790 কোনো translation layer ছাড়াই সেটি রেন্ডার করে — অথচ ওই একই টেবিলের প্রতিটি হেডার ও সেল t() ব্যবহার করে, এবং 'dashboard.monthlyPlan'/'dashboard.yearlyPlan' key ছয়টি ভাষাতেই বিদ্যমান।

**প্রভাব**  
ইংরেজি, স্প্যানিশ, ফরাসি, ইতালীয় ও তুর্কি কাস্টমাররা তাদের বিলিং হিস্ট্রিতে প্রতিটি সারিতে জার্মান লেবেল দেখেন, যদিও বাকি পুরো পেজ অনূদিত — পেশাদারিত্বের ঘাটতি, তবে অঙ্ক/তারিখ/স্ট্যাটাস সঠিক।

**ফিক্স**  
> Return translation keys from getProductName and resolve them through `t()` in the dashboard table, reusing the existing dashboard.monthlyPlan / dashboard.yearlyPlan keys.

---

## ☑ ফিক্স রেকর্ড

সব ৩৮টি বাগ ১৩টি ফাইল-বিচ্ছিন্ন work package-এ সমান্তরালে ফিক্স করা হয়েছে, তারপর একটি verification পাস চালানো হয়েছে।

### যাচাই

| চেক | আগে | পরে |
|---|---|---|
| `tsc --noEmit` | ১ এরর (TS2589) | **০ এরর** |
| `vitest run` | ১৪৯ টেস্ট পাস | **১৬২ টেস্ট পাস** (+১৩ নতুন) |
| `eslint . --quiet` | ১৬০১ এরর (১৫৯৪ `no-explicit-any`) | ১৬০১ — non-`any` ৭ → **৩** |
| `vite build` | — | ✅ সফল |

### নতুন ফাইল

| ফাইল | উদ্দেশ্য |
|---|---|
| [`supabase/functions/common/entitlement.ts`](supabase/functions/common/entitlement.ts) | ভাগ করা server-side entitlement gate — `requireEntitlement()`, `getEntitlement()`। `PRODUCT_TIERS` তৃতীয়বার কপি না করে `affiliateCalc.ts` থেকে import করা, কারণ `productTiers.test.ts` ওই ম্যাপকে sync-এ পিন করে |
| [`supabase/functions/common/languages.ts`](supabase/functions/common/languages.ts) | `normalizeLanguage()` — request-supplied `language` কে cache key হিসেবে ব্যবহারের আগে বৈধ করে |
| [`supabase/functions/common/emailBody.ts`](supabase/functions/common/emailBody.ts) | `escapeHtml()` — সব email template-এ ভাগ করা |
| `supabase/migrations/20260728100000_multilanguage_annual_and_weekly.sql` | `annual_readings` ও `weekly_horoscopes`-এ `language` কলাম + প্রশস্ত unique constraint |
| `supabase/migrations/20260728110000_block_enforcement_pii_cascade_and_grants.sql` | ব্লক enforcement grant, আটটি টেবিলে FK cascade, `profiles` কলাম-পর্যায়ে REVOKE |
| `supabase/migrations/20260728120000_email_logs_request_ip_throttle.sql` | `email_logs.request_ip` + throttle index |

### উল্লেখযোগ্য সিদ্ধান্ত

- **#1** — `profiles.stripe_customer_id` fallback মুছে দেওয়া হয়নি; বরং Stripe customer-এর `metadata.supabase_user_id` বা email মিলিয়ে যাচাই করা হয়। সঙ্গে Stripe-outage fallback-টি অক্ষত রাখতে mirrored `subscriptions` row-এর পথ যোগ করা হয়েছে।
- **#2** — `generate-daily-horoscope` ও `generate-weekly-impulse`-কেও gate করা হয়েছে (যাচাই করে দেখা গেছে দুটিই paywalled)। Batch sender-রা internal branch দিয়ে, অ্যাডমিন test-send `isAdmin` escape দিয়ে কাজ করে।
- **#6** — inline GA snippet মুছে দেওয়া হয়নি (তাতে consent দেওয়া ব্যবহারকারীর measurement React bundle-এর পেছনে চলে যেত); বরং `consent default` (সব denied) + `wait_for_update: 500` loader-এর আগে বসানো হয়েছে।
- **#11** — দুটি পুরনো migration in-place সংশোধন করা হয়েছে (পাশের দুটি policy আগেই এই কারণে একইভাবে সংশোধিত হয়েছিল), এবং deploy স্ক্রিপ্টে `schema_migrations` ledger + `ON_ERROR_STOP` যোগ করা হয়েছে, যাতে ভবিষ্যতে কোনো migration replay না হয়।
- **#20** — entitlement একটি latch-এ রাখা হয়, যা কেবল `isLoading === false` হওয়ার পর সেট হয় এবং কখনো সংকুচিত হয় না — ফলে `markPurchaseUsed` আর কাস্টমারের সদ্য কেনা রিডিং কেড়ে নিতে পারে না।
- **#9 / #10-এর ফলো-আপ** — `language` কলাম যোগ করার পর [`useAnnualReading.ts`](src/hooks/useAnnualReading.ts) ও [`useWeeklyHoroscope.ts`](src/hooks/useWeeklyHoroscope.ts)-এর `.maybeSingle()` দুই ভাষার row থাকলে PGRST116 দিত — দুটিতেই language ফিল্টার যোগ করা হয়েছে।

---

## 📌 অবশিষ্ট / ফলো-আপ

এগুলো উপরের ৩৮টি বাগের অংশ নয় — ফিক্স করতে গিয়ে বেরিয়ে আসা পরবর্তী পদক্ষেপ।

| # | আইটেম | কেন এখনই করা হয়নি |
|---|---|---|
| ১ | Stripe Dashboard-এ webhook endpoint-কে `charge.dispute.created` ও `checkout.session.expired` ইভেন্টে subscribe করতে হবে | কোড নয় — Stripe ড্যাশবোর্ডে ম্যানুয়াল সেটিং। না করলে dispute revocation ও coupon reservation release চলবে না |
| ২ | `src/integrations/supabase/types.ts` রিজেনারেট | লাইভ DB অ্যাক্সেস লাগে। স্টেল types-এর কারণেই TS2589, তিন জায়গায় `.filter()` workaround ব্যবহার করতে হয়েছে |
| ৩ | অ্যাকাউন্ট ban-এর পরেও বিদ্যমান access token ≤১ ঘণ্টা বাঁচে | supabase-js v2-এ "revoke sessions by user id" এন্ডপয়েন্ট নেই |
| ৪ | `coupon_redemptions`-এ `status`/`expires_at`, `purchases.amount_refunded` | ঐচ্ছিক hardening। বর্তমান ledger দিয়েই ফিক্স কাজ করে; কোড ছাড়া কলাম যোগ করলে ভুল বোঝাবে। ফল: আংশিক রিফান্ড এখনও অ্যাডমিন রেভিনিউতে পুরোটা গণ্য হয় |
| ৫ | `supabase/config.toml`-এ `generate-tarot-variants(-tr)`-এর `verify_jwt = false` | `denyUnlessAdmin` guard বাগটি বন্ধ করেছে। `true` করলে defence in depth বাড়ত — সুপারিশ করা হলো, কিন্তু এখানে যাচাই করা সম্ভব নয় |
| ৬ | `dashboard.trialStartFee` ও `dashboard.purchase` translation key | বর্তমানে কাছাকাছি অর্থের বিদ্যমান key পুনর্ব্যবহার করা হয়েছে — কার্যকর, শুধু শব্দচয়ন ঠিক নয় |
| ৭ | `git stash list`-এ দুটি এন্ট্রি | `stash@{0}` একটি এজেন্টের তৈরি। তার হারানো কাজ ফিরিয়ে আনা হয়েছে; এখন ড্রপ করা নিরাপদ, তবে সিদ্ধান্তটি আপনার |

---
## 🔧 টুল-চেক ফলাফল (অডিটের সময়)

| চেক | ফলাফল |
|---|---|
| `vitest run` | ✅ ১৬ ফাইল / ১৪৯ টেস্ট — সব পাস |
| `tsc --noEmit` | ⚠️ ১টি এরর — [`useMonthlyMessageArchive.ts:25`](src/hooks/useMonthlyMessageArchive.ts#L25) `TS2589: Type instantiation is excessively deep` |
| `eslint .` | ⚠️ ১৬৪৬টি problem, তবে ১৫৯৪টি `no-explicit-any` (noise)। বাস্তব: ২০টি `react-hooks/exhaustive-deps`, ১টি `no-control-regex`, ৩টি `prefer-const` |
| `.env` git-tracked? | ✅ হ্যাঁ, কিন্তু শুধু public `VITE_SUPABASE_ANON_KEY` / URL — কোনো secret নেই |
| `dist/` committed? | ℹ️ ইচ্ছাকৃত (prerender), `.gitignore`-এ কারণ নথিভুক্ত |

lint/tsc ফিক্সগুলো `WP13`-এ ধরা হয়েছে।

---

## 🧪 পদ্ধতি

১০টি স্বাধীন dimension সমান্তরালে অডিট করা হয়েছে:

`payments` · `authz` · `subscriptions` · `affiliate` · `database` · `email` · `frontend` · `routing-i18n` · `ai-functions` · `config`

প্রতিটি auditor-কে বাধ্য করা হয়েছে আসল সোর্স থেকে offending লাইন উদ্ধৃত করতে। এরপর প্রতিটি finding একজন আলাদা skeptic-এর কাছে গেছে, যার নির্দেশ ছিল **refute করার চেষ্টা করা** — call site, guard, RLS policy ও constraint পড়ে। অনিশ্চিত হলে refute করাই ছিল default। ৮টি finding এভাবে বাদ পড়েছে (যেমন `.env` leak — যাচাই করে দেখা গেছে শুধু public key আছে)।

শীর্ষ ৪টি finding পরে হাতে আলাদাভাবে যাচাই করা হয়েছে (`supabase/config.toml`-এ `verify_jwt = false`, `index.html`-এ consent-পূর্ব `gtag('config')`, `check-subscription`-এর profiles fallback, `generate-weekly-energy`-এ entitlement lookup-এর অনুপস্থিতি) — চারটিই নিশ্চিত।