# 4mytarot v2

SEO-first rebuild of [4mytarot.com](https://4mytarot.com) on Next.js (App Router) and MongoDB.
The live v1 site (React + Supabase) is in `i:\4mytarot`; every v1 URL and feature carries over.

- Plan: "4mytarot v2 — SEO-First Rebuild Plan" (Claude Docs)
- Feature checklist: [docs/FEATURE-PARITY.md](docs/FEATURE-PARITY.md)

## Stack

Next.js 16 (App Router, Cache Components, Turbopack) · React 19 · TypeScript strict · Tailwind CSS v4 ·
MongoDB 7 driver + Zod 4 · Vitest · deployed with PM2 behind nginx on one Ubuntu server with MongoDB Community (no CDN in front; push to `main` → checks → automatic deploy, see `deploy/README.md`). A Dockerfile for Coolify is kept as an alternative.

## Getting started

```bash
cp .env.example .env.local   # set MONGODB_URI
npm install
npm run dev                  # http://localhost:3000/de/
npm run check                # typecheck + lint + tests
```

Tests start their own in-memory MongoDB; no database is needed to run them.

## How routing works

`src/routes/registry.ts` is the single source of every public URL.

- `src/proxy.ts` resolves each request through the registry: known URLs are rewritten to their
  `app/[lang]/…` folder (English folder names), legacy or malformed URLs get **one** 301, and
  everything else is a real 404 (`app/global-not-found.tsx`).
- Build links with `href(locale, route)`; never hand-write a localised path.
- `fixtures/v1-urls.txt` lists the 3,230 URLs v1 prerendered. The registry test fails if any of
  them stops resolving to itself.
- Do not add a top-level dynamic segment directly under `app/[lang]/` (see `NOT_FOUND_PATH` in the proxy).

## Indexing safety

Every response carries `X-Robots-Tag: noindex` unless `SITE_ENV=production`, so staging and
preview deployments can never be indexed.

## Local tooling note

Windows Application Control on the development machine blocks the native binary of rolldown,
which Vitest 4+ uses. The project therefore pins Vitest 3.2 (Vite + rollup), whose binaries load.
