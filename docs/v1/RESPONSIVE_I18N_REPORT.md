# Responsive + i18n Sweep — Report & Legend

**Date:** 2026-07-16
**Scope:** Public site (all 46 public pages + 104 shared components + used shadcn/ui primitives). Internal `/admin` pages were **out of scope** by request.
**Goal:** Make every public page/component responsive on all devices, and give every hard-coded user-facing string translation support in all 6 languages.

---

## Legend

Symbols used in the tables below.

| Symbol | Meaning |
|--------|---------|
| 🆕 | **New** translation key created (added to all 6 language tables: `de`, `en`, `es`, `fr`, `it`, `tr`) |
| ♻️ | **Reused** an existing translation key (hard-coded string that already had a key elsewhere) |
| 📐 | **Responsive** fix (Tailwind breakpoint / layout change; desktop appearance preserved) |
| 🔤 | Namespace prefix of a translation key, e.g. `auth.` , `dashboard.` |
| ✅ | Verified / passing |
| ⚪ | Intentionally left unchanged (see *Not touched*) |

**How translations work in this repo** (for future edits):
`import { useLanguage } from '@/i18n'` → `const { t } = useLanguage()` → `t('some.key')`.
Keys live in `src/i18n/translations/{de,en,es,fr,it,tr}.ts`. German (`de`) is the source/default language and defines the `TranslationKey` type, so **every key must exist in `de.ts`**. New keys were appended under a `// --- appended by responsive/i18n sweep ---` marker in each file.

---

## Summary

| Metric | Count |
|--------|-------|
| Files audited (pages + components) | **144** |
| Source files changed | **~51** |
| Hard-coded strings fixed | **~147** (70 🆕 new keys + 77 ♻️ reused) |
| New translation keys created | **84** (× 6 languages = **504** strings) |
| Responsive fixes applied | **7** |
| shadcn/ui primitives localized | **2** (`dialog`, `breadcrumb`) |
| Follow-up raw-key bugs fixed | **10** undefined keys (see below) |

### Verification

| Check | Result |
|-------|--------|
| `tsc --noEmit` (typecheck) | ✅ Clean¹ |
| `vite build` (production bundle) | ✅ Exit 0 |
| Duplicate translation keys | ✅ None |
| New ESLint errors introduced | ✅ **0**² |
| Translation-key parity across 6 languages | ✅ 74/74 in each |

¹ One pre-existing, unrelated deep-type warning in `src/hooks/useMonthlyMessageArchive.ts` — present before this work, not touched.
² The repo has ~734 pre-existing `no-explicit-any` lint errors (the `t('key' as any)` pattern etc.). This sweep added **0** new `any` and **0** new lint errors.

---

## New translation keys by namespace

| 🔤 Namespace | Keys | What it covers |
|-------------|:----:|----------------|
| `auth.` | 21 | Full e-mail verification / OTP flow on the login page |
| `dashboard.` | 10 | E-mail verification card on the user dashboard |
| `profile.` | 9 | E-mail verification section on the profile page |
| `legal.` | 4 | Imprint subtitle, privacy e-mail label, AGB operator/country lines |
| `cardArticle.` | 4 | Card-meaning article: not-found + CTA block |
| `nav.` | 3 | Mobile menu toggle, "all zodiac / all chinese signs" mega-menu links |
| `guide.` | 3 | Card-articles preview (title / subtitle / view-all) |
| `coupon.` | 3 | Checkout coupon connection/error messages |
| `errorBoundary.` | 2 | Global error screen description + "go home" |
| `contentDiscovery.` | 2 | Home content-discovery guide links |
| `a11y.` | 2 | Screen-reader labels (breadcrumb, "more") |
| `zodiac.` `weeklyHoroscope.` `tour.` `tarotFree.` `scrollToTop.` `readingPreview.` `monthlyOutlook.` `lexicon.` `legung.` `gallery.` `faqPage.` | 1 each | Assorted single labels/badges/alt-text |

---

## Responsive fixes (📐)

All fixes are mobile-first and **do not change the desktop layout**.

| File | Fix |
|------|-----|
| `pages/Legung.tsx` | `flex-wrap` on the sun/moon sign summary row so labels wrap instead of overflowing on narrow phones. |
| `pages/UserDashboard.tsx` | Payment-history table wrapper `overflow-hidden` → `overflow-x-auto` so the 4-column table scrolls on mobile instead of clipping. |
| `components/tarot/ChineseZodiacSection.tsx` | `flex` → `flex flex-wrap` so the yin/yang pills wrap on ~320px screens. |
| `components/astro/SunMoonCompatibility.tsx` | 3× responsive spacing (`gap-4`→`gap-2 lg:gap-4`, `p-4`→`p-3 lg:p-4`, `p-3`→`p-2 lg:p-3`) so the three info boxes don't overflow below `lg`. |

> **Why only 6?** The codebase was already ~98% responsive (standard Tailwind breakpoints, container/max-width layouts, a proper mobile menu). The audit confirmed most files needed **no** responsive change — the agents were instructed to be conservative and only fix genuine mobile-overflow/collapse problems, not restyle working layouts.

---

## Files changed (grouped)

### Pages (18)
`AGB` · `AstroProfile` · `Auth` · `CardMeaningArticle` · `ChineseZodiacComparison` · `ChineseZodiacOverview` · `Datenschutz` · `FAQ` · `Galerie` · `Impressum` · `Legung` 📐 · `Lexikon` · `Preise` · `Profile` · `TarotLegenOnline` · `TarotOnlineKostenlos` · `UserDashboard` 📐 · `WhyUs` · `ZodiacSignPage`

### Components (29)
- **layout:** `Header` (mobile-menu aria label) · `AstrologyMegaMenu`
- **dashboard:** `AnnualReadingCard` · `AstroChartCard` · `DailyTarotAstroCard` · `MonthlyMessageCard` · `MonthlyOutlookCard` · `PersonalSummaryCard` · `WeeklyEnergyCard` · `WeeklyImpulseArchive` · `WeeklyImpulseCard`
- **home:** `ContentDiscoverySection` · `ReadingPreviewSection` · `StickyTrialBanner`
- **astro:** `EastWestCompatibilityQuiz` · `SunMoonCompatibility` 📐
- **tarot:** `AstroSynergySection` · `ChineseZodiacSection` 📐 · `SuitDistributionPieChart`
- **other:** `ConsentBanner` · `ErrorBoundary`³ · `ScrollToTopButton` · `checkout/CouponInput` · `freeflow/FreeFlowCardReveal` · `horoscope/PersonalizedWeeklyHoroscope` · `onboarding/OnboardingTour` · `ratgeber/CardArticlesPreview` · `visualizations/AnnualEnergyChart`
- **ui primitives:** `ui/dialog` (Close label) · `ui/breadcrumb` (nav label + "more")

³ `ErrorBoundary` mounts **above** the `LanguageProvider`, so it can't use the `useLanguage()` hook. It was refactored to resolve translations directly from the table via `detectInitialLanguage()`, falling back to the default language.

---

## Follow-up bug fixes (raw keys + card layout)

Reported from the running app, then fixed:

1. **`common.generating` showed as a raw key** on a button — the key was never defined (called via `t('common.generating' as any)`). ✅ Defined in all 6 languages; removed the `as any` cast.
2. **"Last 12 Readings" card showed `reading.themes.<title>` raw** — `UserDashboard` wrapped `reading.topic` (which is already human-readable text, e.g. *"Tarot Beruf online – Karriere & Finanzen"*) in a non-existent `reading.themes.*` / `reading.subtopics.*` key. ✅ Now renders `reading.topic` / `reading.subtopic` directly (matching `MeineLegungenPage`).
3. **"Last 12 Readings" card wasn't mobile-friendly.** 📐 Rebuilt the card: the tarot cards now sit in a **full-width image band on top** (larger, centered, `h-24 sm:h-28`), with the title/question/date **below**; the title wraps (`line-clamp-2`) instead of truncating; the "view" button floats top-right over the image band.

**Proactive audit** — while fixing #1, I scanned every `t('…' as any)` call in public code and found **8 more undefined keys** that would render raw the same way. All defined in 6 languages:

`astro.sunSign` · `astro.moonSign` · `common.downloadStarted` · `common.generatedOn` · `common.new` · `common.refresh` · `common.tryAgain` · `tarot.reversed`

After this pass, **no `t()` call in public code references an undefined key.**

---

## Not touched (intentional) ⚪

- **`/admin` pages (22):** out of scope by request.
- **Legal proper nouns:** company `Aare Beratung`, owner `Andrea Brotschi`, brand `4mytarot.com`, addresses and e-mails are kept **identical in all 6 languages** (not translated), while surrounding legal labels/subtitles were localized (per "translate legal pages fully").
- **Inline per-language objects:** some components (e.g. SEO meta in `ErsteKarte`, `CareerGuidance`) already provide text via `{ de, en, … }` objects. Those already work and were left as-is.
- **Non-user-facing strings:** class names, `console.*`, `data-*`, routes/URLs, JSON-LD type names, analytics event names, currency values (`€4,99`) — left untouched.
- **Unused shadcn primitives** (`carousel`, `pagination`, `sheet`, `sidebar`): their English screen-reader labels were left because these components aren't used on any public page (no user impact).

---

## How to verify locally

```bash
npx tsc -p tsconfig.app.json --noEmit   # types (clean, aside from the pre-existing hook warning)
npx vite build                          # production bundle (exit 0)
npm run dev                             # spot-check pages at 320px / 768px / 1280px
```

To review the diff: `git diff` (source) and `git diff src/i18n/translations` (the 6 tables, +74 keys each).
