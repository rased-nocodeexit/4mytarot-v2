# v2 build conventions (read before writing any page)

4mytarot v2 is a rebuild of the live v1 site (`i:\4mytarot`, Vite + React + Supabase) in Next.js 16 +
MongoDB. **Goal: SEO first, every v1 feature kept (even tiny ones), new modern design, fast.**

## Non-negotiables

1. **Feature parity.** Port every feature, text, calculation, option and edge case of the v1 page
   (`i:\4mytarot\src\pages\*.tsx` + the components they use). Read the v1 source fully before writing.
   Keep v1 texts verbatim (translation keys or the per-language text tables inside v1 pages). Do not
   invent content, numbers or claims.
2. **SEO on every public page.**
   - `generateMetadata` → `pageMetadata()` from `@/seo/metadata` (canonical, hreflang, robots, OG).
     Titles/descriptions: reuse v1 templates (`@core/utils/seoMeta`, `@core/data/astroSeoMeta`, the page's
     `t('<page>.meta.title')` keys). Use the v1 OG image for the page if one exists (`/og/<name>.jpg`).
   - Exactly one `<h1>`; logical `h2`/`h3` order.
   - JSON-LD with `<JsonLd>` and builders from `@/seo/jsonld` (Article, CollectionPage/ItemList,
     WebApplication for tools, FAQPage only where a visible FAQ exists, Product for pricing).
   - `<Breadcrumbs>` from `@/ui/Breadcrumbs` on every page below home (renders BreadcrumbList too).
   - **All text and links in the server HTML.** Interactive tools are client islands *inside* a
     server-rendered page that already carries the explanatory text, FAQ and links. Accordions/tabs must
     keep their content in the DOM (`<details>`, `forceMount`).
   - Internal links with `next/link` and URLs from `href(locale, route)` (`@/routes/registry`). Never
     hand-write a localised path.
   - Private pages (account, checkout, partner portal) use `privateMetadata()` (noindex).
3. **Speed.** Server Components by default. `'use client'` only for interactive islands; keep them
   small and pass only the strings they need (see i18n). No heavy libraries on public pages
   (framer-motion is not used; CSS transitions/animations instead). Images via `next/image`
   (`@/ui/TarotCardImage` for cards) with `sizes`; `priority` only on the single LCP image.
4. **Design.** New v2 look: dark-first night sky, gold accent, serif headings. Use only semantic
   tokens (`bg-surface`, `bg-surface-raised`, `text-ink`, `text-ink-muted`, `ring-line`, `text-accent`,
   `bg-accent`) and the primitives in `@/ui/primitives` (`Container`, `PageHero`, `Section`,
   `SectionHeading`, `Card`, `Badge`, `ButtonLink`, `Button`, `Prose`, `Faq`, `LinkGrid`). Rounded
   `rounded-3xl` panels with `ring-1 ring-line`, generous spacing, mobile-first (test 360 px).
   Accessible: labels on inputs, visible focus, `aria-*` on custom widgets, contrast AA,
   `prefers-reduced-motion` respected. The reference page is
   `src/app/[lang]/(site)/lexicon/[slug]/page.tsx` — match its structure and quality.

## Where things go

- Public pages: `src/app/[lang]/(site)/<internal path>/page.tsx`. Internal paths use the **English**
  structure (the proxy rewrites localised URLs to them):

  | route key | folder under `src/app/[lang]/(site)/` | public example |
  |---|---|---|
  | home | `page.tsx` | /de/ |
  | reading | `reading/` | /de/legung/ |
  | firstCard | `first-card/` | /de/erste-karte/ |
  | dailyCard | `daily-card/` | /de/tageskarte/ |
  | gallery | `gallery/` | /de/galerie/ |
  | prices / premium | `prices/`, `premium/` | /de/preise/ |
  | faq / about / contact | `faq/`, `about/`, `contact/` | /de/ueber-uns/ |
  | guide, guideCards, guideCombinations | `guide/`, `guide/cards/`, `guide/combinations/` | /de/ratgeber/karten/ |
  | guideArticle | `guide/[slug]/` | /de/ratgeber/was-ist-tarot/ |
  | cardArticle | `guide/cards/[slug]/` | /de/ratgeber/karten/der-narr-tarot-liebe/ |
  | lexicon, lexiconEntry | `lexicon/`, `lexicon/[slug]/` | /de/lexikon/ |
  | tarotGroup | `tarot-cards/[group]/` (group = EN slug: major-arcana, minor-arcana, wands, cups, swords, pentacles, court-cards) | /de/tarotkarten/kelche/ |
  | legal | `imprint/`, `privacy-policy/`, `terms/`, `affiliate-terms/`, `disclaimer/`, `advertising-disclaimer/` | /de/impressum/ |
  | siteMap | `site-map/` | /de/seitenuebersicht/ |
  | moonSigns, astroProfile | `moon-signs/`, `astro-profile/` | /de/mondzeichen/ |
  | horoscopesOverview | `horoscopes/` | /de/horoskope/ |
  | dailyHoroscopeSign / weeklyHoroscopeSign | `horoscopes/today/[sign]/`, `horoscopes/week/[sign]/` (sign = EN key: aries…) | /de/horoskope/heute/widder/ |
  | lifeAreaHoroscope | `horoscopes/[area]/[sign]/` (area = love, career, finance, health) | /de/horoskope/liebe/widder/ |
  | westernSigns, westernSign | `zodiac-signs/`, `zodiac-signs/[sign]/` | /de/sternzeichen/widder/ |
  | chineseHoroscope | `chinese-horoscope/` | /de/chinesisches-horoskop/ |
  | chineseSigns, chineseSign | `chinese-zodiac/`, `chinese-zodiac/[animal]/` (animal = EN key: rat…) | /de/chinesische-sternzeichen/ratte/ |
  | zodiacComparison, chineseZodiacComparison, combinedCompatibility | `zodiac-comparison/`, `chinese-zodiac-comparison/`, `compatibility-analysis/` | |
  | tarotOnline, tarotFree, whyUs | `tarot-reading-online/`, `free-tarot-reading-online/`, `why-4mytarot/` | |
  | yesNo, yearCard, rauhnaechte (de only) | `yes-no-tarot/`, `tarot-year-card/`, `rauhnaechte/` | |
  | birthCard, loveTarot | `tarot-birth-card/`, `love-tarot/` | /de/tarot-geburtskarte/, /de/liebestarot/ |
  | yearlyHoroscope, yearlyHoroscopeSign (de only, years in `src/routes/yearly.ts`) | `horoscopes/year/[year]/`, `horoscopes/year/[year]/[sign]/` (the internal `year` segment keeps it apart from `[area]/[sign]`) | /de/horoskope/2027/, /de/horoskope/2027/widder/ |
  | partner (public signup) | `partner/` | /de/partner/ |

  Every page validates `lang` with `isLocale()` and dynamic params against known keys (`notFound()`
  otherwise — the proxy already filters, this is defence in depth). Provide `generateStaticParams` for
  dynamic segments (the `[lang]` layout already provides the locales).
- Feature code: `src/features/<area>/` (server helpers `server.ts`, client islands `*.client.tsx` or
  files starting with `'use client'`, area-specific UI). Do **not** edit shared files
  (`src/ui`, `src/shell`, `src/seo`, `src/routes`, `src/i18n`, `src/db`, `src/server`, `src/proxy.ts`,
  `next.config.ts`, `docs/FEATURE-PARITY.md`). If a shared change is unavoidable, describe it in your
  final report instead.
- v1 logic and data are already in `src/core/` (same file names as v1 `src/data`, `src/utils`,
  `src/lib`, `src/i18n/translations`), imported as `@core/...`. Reuse them; don't duplicate.

## Data

- MongoDB (local dev: `mongodb://127.0.0.1:27017`, db `4mytarot`, already seeded with v1 content).
  Read through `src/server/content.ts` (cached repositories) or your own `src/features/<area>/data.ts`
  with `'use cache'` + `cacheLife()` + `cacheTag()`. Cached functions must return plain serialisable
  objects (no `ObjectId`; Dates are fine).
- **Cache Components is on**: any uncached async work (DB, fs, `Date.now()` for content) during
  prerender fails the build. Put data loading in `'use cache'` functions. Time-dependent content
  (daily/weekly horoscopes, Rauhnächte season, "today" cards) must compute the date *inside* a cached
  function with a short `cacheLife` (e.g. `{ stale: 300, revalidate: 900, expire: 3600 }`), Europe/Zurich
  day boundaries as in v1 `@core/lib/astroDay`. Read `node_modules/next/dist/docs/01-app/...` for
  `use cache`, `cacheLife`, Suspense and `connection()` before inventing patterns.
- Card texts: `loadCards(locale)` from `@/features/cards/server` (`card(id)`, `name(id)`). Card link graph:
  `getCardLinkIndex(locale)`, `<CardRelatedLinks>`.

## Server building blocks (use these, don't re-invent)

| Need | Module |
|---|---|
| Signed-in user in a page | `requireUserPage(locale, returnTo)` / `requireRolePage('admin'|'partner', loginPath)` (`@/server/auth/guards`) |
| Signed-in user in a route handler / server action | `requireUser()`, `requireRole()`; wrap in try/catch and return `errorResponse(e)` |
| Optional session | `getSessionUser()` (`@/server/auth/session`) — reading cookies makes the route dynamic; keep such parts in private pages or `Suspense`, and `await connection()` (`next/server`) first: the Mongo driver reads the clock, which fails during prerender otherwise |
| Login required | The proxy already sends a 307 to login (`?next=`) for dashboard, profile, my readings and the partner portal when no session cookie is present; the page guard still runs |
| CSRF on POST/PUT/DELETE | `assertSameOrigin(request)`, `readJson(request)`, `noStore` headers (`@/server/http`) |
| Rate limits | `rateLimit(key, limit, windowSeconds)`, `clientIpHash()` (`@/server/rateLimit`) |
| E-mail | `sendMail({type, to, subject, html, ...})`, `brandedEmail({...})` (`@/server/mailer`); `type` must be one of `EMAIL_TYPES` in `src/db/schemas/system.ts` |
| Paid access | `getEntitlements(userId)`, `consumeSingleReading(userId)`, `PRODUCT_TIERS`, `classifyProduct()` (`@/server/entitlements`) |
| Files | `putFile/getFile/deleteFile/publicFileUrl` (`@/server/storage`), buckets media / email-assets / commission-notes |
| After content edits | `revalidateContent(...tags)` (`@/server/revalidate`) |
| Database | `getDb()` (`@/db/client`); document types in `src/db/schemas/*`; collection map `src/db/collections.ts`. Do not edit those shared files: if you need a new collection or index, use `db.collection<YourType>('name')` with a type in your feature folder and list the indexes you need in your report. |
| Client account state | `useAccount()`, `accountApi` (`@/features/session/client`) |

Users are documents in `users` (see `src/db/schemas/users.ts`): roles `user|admin|partner`, `isBlocked`,
`birth`, `signOverrides`, `emailOptIns`, `stripeCustomerId`. Passwords: `@/server/auth/password`.

## i18n

- Server: `const { t } = await getTranslator(locale)` (`@/i18n/server`); `t(key, vars?, seed?)`. Variant
  lists return variant 0, or a stable variant for a `seed` (never random on the server).
- Client islands: wrap them in `<I18nProvider locale messages={await pickMessages(locale, ['reading.', 'common.'])}>`
  and use `useI18n().t` inside. Random variants only after mount (useEffect), never during render.

## Checks (run before you finish)

```bash
npx tsc --noEmit
npx eslint <your files>
npx vitest run <your tests>
```

Do **not** run `next build` (one central build at the end). To look at your pages, run a dev server with
its own build folder and port, e.g. `NEXT_DIST_DIR=.next-astro npx next dev -p 4821`, then fetch pages
with curl and check status, `<title>`, canonical/hreflang, `<h1>`, JSON-LD and that the main text is in
the HTML. Stop your dev server when done.
