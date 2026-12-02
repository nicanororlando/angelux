# Spec: Web Skeleton

> Created: 2026-11-27 · Status: Implemented · Order: 01 · Roadmap: Stage 0 - Skeleton: web

## Overview

Rebuild the reference app in `.github/replicate/project-snapshot.md` at `apps/web`, branded Angelux, with shadcn/ui instead of MUI, a React Router tree that later specs extend, **dark mode**, and **Spanish (es-AR) + English** (DEC-018).

## User Stories

- As the developer, I want tokens and typed primitives so every section stays on-brand without raw values.
- As a visitor, I want a sticky header with anchor links, a "Hablemos" CTA, a mobile menu sheet, a skip link, and theme and language switchers.
- As the owner, I want copy in typed modules and every commit gated by lint, types, unit, axe, and e2e tests.

## Scope

1. Scaffold & tooling (Vite, React, TS strict, Tailwind 4, shadcn/ui, React Router, oxlint, Prettier, Vitest, `/api` proxy)
2. Design tokens in light and dark (+ shadcn alias and chart tokens), utilities, theme provider and toggle
3. Primitives, layout shell, content in `es` and `en`, `HomePage` at `/` and `/en/`, `NotFoundPage`, language switcher
4. vitest-axe, coverage 80%, MSW (browser worker only in `dev:mock`), Playwright + axe
5. `web-ci.yml`; `web-vitals` + error reporter hooks

## Out of Scope

Final sections (10-11), Business (09), motion and SEO (public polish), `vercel.json`/config/deploy (05).

## Expected Deliverable

1. `npm run dev` at 1440px and 390px: Angelux header, GlowPanel with "Hacemos simple lo complejo." and "Menos complejidad. Más negocio.", an intro per nav anchor, footer; links scroll, the mobile sheet navigates and closes; `/no-existe` shows the 404 page. The theme toggle switches light/dark (and follows the system until used); `/en/` shows the same page in English and the language switcher moves between them. No `NOVAIR` or `@mui` in `apps/web`.
2. `dev:mock` starts the MSW worker, `dev` doesn't; `dist/` has no `mockServiceWorker` reference.
3. The full gate passes (axe in both themes and both languages), coverage ≥ 80%, and the `web` workflow is green.
