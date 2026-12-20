# Noir & Or — the 4mytarot v2 design system

**The idea:** black and gold, like a jeweller's window at night. A true black canvas, warm ivory
type, gold-foil hairlines, and one signature finish — the **foil** (pale gold → deep gold → pale
gold) — for one headline line, the main button and the edge of the one featured element. Pages are
built as **full-screen scenes**; the tarot artwork is lit like an object on display.

Chosen by the owner (2026-11-30) from options: layout "Immersive scenes", mood "Black + gold
luxury". It replaces Nocturne (violet aurora), Atelier (ivory minimal) and Lumen (light purple).
**No violet, no pink, no rainbow gradients.** The light theme is the same system on ivory.

**Logo:** always through `<Logo />` (`src/ui/Logo.tsx`): an inline SVG mark (front card of solid gold foil with a four-pointed star cut out, a second card fanned behind as a foil hairline, a small spark) + the wordmark in the display serif, "4my" italic in foil, "tarot" upright. Redrawn twice on the owner's request (2026-11-30). `/img/logo.png` (old artwork) is still used by e-mails, JSON-LD and OG images.
**Artwork rule:** never use the Star card (id 17, a nude figure) as decoration.

## Foundations (`src/app/globals.css`, `src/ui/*`, `src/shell/*`)

| Token / helper | Use |
|---|---|
| `bg-surface`, `bg-surface-raised`, `bg-surface-sunken` | black canvas, panels, wells |
| `text-ink`, `text-ink-muted` | ivory text, secondary text (AA in both themes) |
| `ring-line` / `border-line` | gold hairlines (14 % on black) |
| `text-accent`, `bg-accent text-accent-ink`, `bg-accent-soft` | gold: marks, numerals, selected states |
| `.aura-text` | gold-foil text: ONE line of a headline, large numerals, a price |
| `.aura-btn` | the main button (`buttonClass('primary')`): foil pill, glow, light sweep |
| `.aura-ring` | 1 px foil edge for the one featured element of a view |
| `.glass`, `.glass-strong` | smoked glass panels |
| `.lift` | hover: rise + gold light |
| `.aurora`, `.stars`, `.halo` | warm light, gold dust, rotating foil halo (aria-hidden) |
| `.scene`, `.scene-in`, `.scene-art(-left)`, `.scene-rule` | full-screen scene + scroll-driven entrances |
| `gold-50…900`, `ink-50…950` | the two scales; `uv-*`, `ember-*`, `sun-*` … are aliases |

**Dark islands:** `data-theme="dark"` or `bg-ink-950` give an element the dark tokens in a light page.

Type: display `font-serif` = **Instrument Serif** (one weight, real italic; never fake bold);
text `font-sans` = **Geist**. Scale in `src/ui/page.tsx` (`h1Class` …); the home is larger.
Shape: panels `rounded-3xl` (20 px), controls `rounded-xl`, buttons and chips pills, cards of
the deck `rounded-xl` with a gold hairline. Column: `max-w-7xl px-5 sm:px-8 lg:px-12`.

## Scenes

A scene (`.scene`) is at least one viewport high with centred content. Inside it, `.scene-in`
content rises as the scene enters, `.scene-art` (the lit card) glides in from the side and turns
to face the viewer, `.scene-rule` draws a gold line — all with CSS view timelines; without
support or with reduced motion the content is simply there. On desktop the home page snaps
softly to scenes (`scroll-snap-type: y proximity`).

**Home** (`src/features/home`), thirteen scenes (order in `scenes.ts`) with a counter (`01 — 13`) and dot navigation at
the right edge (`SceneDots.client.tsx`): 1 opening "the drawn card" (text left; a full-screen three.js scene behind it — `HeroStage.client.tsx` +
`hero-scene.ts`: one large gold-rimmed card that rises in, turns to a new card every few seconds and catches a sheen of light; behind it an astrolabe dial
(rings, ticks, Roman numerals) and rays of light; ten small cards orbit it like a planet's ring, facing the viewer; trust line as three cells; the site header is clear glass over it) → 2 tools (lit card + main tool left, numbered index right) → 3 everything is connected (three pillars whose marks light up with the example under the pointer, `ConnectionsDiagram.client.tsx`; five-elements cycle) → 4 the premium
showcase as a real 3D stage (`ShowcaseStage.client.tsx` + `showcase-scene.ts`, three.js, lazy: seven
gold-rimmed cards in a ring around a glowing sphere inside a dark vitrine; HTML text, arrows, seven tabs —
the version the owner kept) → 5 three steps with foil numerals + flow / not / result lists → 6 the difference (plain panel vs. foil-edged panel) → 7 topics as artwork tiles + east-west row →
8 sample result (profile, card, summary, premium parts) → 9 personal summary (text left, preview card right) → 10 digital analysis (centred) → 11 decision mirror (three face-down cards) →
12 pricing (free card, trial card with foil edge) × trust × expectations → 13 popular cards, guides, closing panel.
Scenes 3, 6 and 8–11 are in `more.tsx`; they carry every sentence of the v1 home sections.

**Other pages** (`src/ui/page.tsx`): `PageHeader` is a half-screen opening (title left, `CardFan`
right, warm light); `PageSection`s rise in; `CtaPanel` closes the page.

## Shell and apps

- **Header:** slim full-width bar; clear at the top of a page, black glass with a gold hairline once
  the page scrolls (`.site-header`, scroll-driven CSS); menus open a full-width sheet
  (artwork + entry left, link columns right). **Mobile:** full-screen sheet, serif accordions.
- **Footer:** four columns — the site (logo, tagline, social chips), two link columns, legal — and the
  legal row. No art panel and no big wordmark (owner removed both).
- **Member / partner:** same bar, plain sidebar column, bottom tab bar on phones.
- **Admin:** `.admin-theme` + `.app-sans`; sidebar with Radix Collapsible groups that folds
  into an icon rail with Radix Tooltips (remembered), gold working accent, `rounded-md` controls.

## Dialogs and toasts (`src/ui/dialog`)

One surface for every site dialog (`DialogShell`, Radix Dialog): blurred backdrop, a 24 px
`rounded-4xl` panel with a gold hairline and a warm glow, icon tile or lit card art, Instrument
Serif title, Geist text. Phones get a bottom sheet with a grab bar; from `sm` a centred panel. The
entrance (`dlg-*` in globals.css) becomes instant with reduced motion. Buttons are 48 px on phones
(stacked, main action on top) and 44 px from `sm` (main action right). The admin keeps its own.

- `confirmDialog({ tone: 'danger', icon, title, description, confirmLabel })` → `Promise<boolean>`.
  Destructive or irreversible actions always ask first; a destructive question starts focused on Cancel.
- `successDialog({ icon | art, title, description, copyValue, actions })` → the chosen action id.
  For completions with a next step: reading saved ("Zum Tagebuch" / "Weiter"), PDF ready, share link
  made, account or password changed, newsletter link confirmed.
- `toast(text, { tone })` for small confirmations (copied, toggles, removed). At most three; errors stay longer.
- `useLeaveGuard(active, ask)`: an unsaved reading asks before a link leaves the page (and the
  browser's own prompt on reload/close). `CardZoomButton`: a drawn card opens large.
- Not for every tab switch or step: a dialog has to protect something or point to a next step.
- Texts: `dialog.*` in `src/core/i18n/translations/dialogs/<lang>.ts` (picked by the `[lang]` layout).

## Hard rules (SEO, a11y, performance — do not break)

- Never change: h1 text or count, heading order, visible text, links/hrefs, metadata, JSON-LD,
  URLs, `alt` texts, server-rendered content, data fetching/business logic.
- No new visible copy: only strings from the translations or the database.
- CLS 0; decoration is CSS only; WCAG 2.2 AA in both themes; touch targets ≥ 44 px on phones;
  works at 360 px; reduced motion respected.

## WebGL scene (three.js)

`src/shell/Cosmos.client.tsx` + `cosmos-scene.ts`, mounted in the public site layout: one fixed,
aria-hidden canvas behind the page (z-index -10; `<body>` turns transparent, `<html>` keeps the
page colour). Gold dust in depth with scroll parallax, and an armillary sphere of gold rings
behind any element marked `data-cosmos-anchor` (home hero stage, `CardFan`). three.js loads in
its own chunk on idle after load; not with reduced motion, data saver or without WebGL. It is
decoration only — never put content, links or text into it.
