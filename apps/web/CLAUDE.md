# web (`web-react`)

The `Angelux website` web frontend: a static React + Vite single-page app with **two areas on one domain**: the public site (`/`, `/en/...`) and the private Angelux Business area (`/business/*`, registered users). User-facing copy is in `Spanish (es-AR, voseo), English` (default `es`). It owns no server data and calls the `gateway` (`.agent-os/product/architecture.md`) only through `src/services` and the Business repositories, with **relative** `/api/...` URLs (same origin everywhere; the Vite dev server proxies `/api` to `http://localhost:8080`, one entry per `/api/{name}` prefix, longest first).

Trust this file; fix it through `/agent-os:sync` when wrong. Code patterns: `.agent-os/stacks/web/patterns.md`.

## Stack

| Area              | Choice                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| UI / build        | React, Vite, TypeScript strict (`tsc -b`)                                                             |
| Styling           | Tailwind CSS 4+ (tokens in `src/styles/theme.css`) plus custom components                             |
| Components        | shadcn/ui (Radix, copied into `src/components/shadcn`) plus branded primitives in `src/components/ui` |
| Routing           | React Router: public routes (`/`, `/en/...`) and lazy private `/business/*` behind `RequireAuth`      |
| Charts            | Recharts, only `chart-*` tokens; each chart has an accessible name and a text/table alternative       |
| Icons             | `lucide-react`                                                                                        |
| Quality           | oxlint, Prettier 3 + `prettier-plugin-tailwindcss` (enforce style)                                    |
| Unit / a11y tests | Vitest, Testing Library, jsdom, `vitest-axe`, `@vitest/coverage-v8`                                   |
| E2E               | Playwright + `@axe-core/playwright` (desktop and mobile Chromium, production build)                   |
| API mocking       | MSW (`src/mocks/`): Node server in tests; browser worker only in `npm run dev:mock`                   |

Tailwind 4 is CSS-first (`@theme`). For HTML/CSS/browser JS work, use the `modern-web-guidance` skill first.

## Commands

Run from `apps/web`. Durations are approximate; use them to spot a hung command, not as limits. Measured in `2026-12-02-public-site-polish` (Windows, Node 26; CI uses Node 24): lint + format check ~4 s, typecheck ~2 s, `npm test` ~25 s (43 files, 377 tests), build ~3 s including the bundle-size check, `test:e2e` ~40 s plus the build (116 passed, 10 skipped by viewport: desktop and mobile Chromium).

```bash
npm run dev              # Vite against the real API (/api proxy)
npm run dev:mock         # Vite with the MSW worker
npm run build            # tsc -b && vite build -> dist/
npm run format           # fix Prettier
npm test                 # Vitest (test:watch, test:coverage)
npm run test:e2e         # Playwright: builds, serves :4173, desktop + mobile (test:e2e:ui, test:e2e:report)
```

Gate: `npm run lint && npm run typecheck && npm run format:check && npm test && npm run build && npm run test:e2e`. First run: `npx playwright install chromium`.

## Layout

```
src/
  main.tsx       Entry (MSW worker only when VITE_USE_MOCKS=true)
  App.tsx        Root: AppProviders + RouterProvider
  app/           router.tsx, routes.tsx, LocaleLayout, theme/, locale/, RequireAuth, runtimeConfig/
  auth/          Session client, AuthProvider, useAuth
  business/      Angelux Business (private, lazy): layout/, access/ (roles, can(), entitlements), data/ (HTTP repositories), agent/, features/ (one folder per module: inbox, tasks, invoices, ...)
  components/    layout/ (SiteLayout, Header, MobileNav, Footer, SkipLink), ui/ (branded, incl. GlowPanel), shadcn/, sections/ (section-only parts live beside their section)
  pages/ hooks/ lib/   Public page compositions; shared hooks; helpers (`cn` = clsx + tailwind-merge for Angelux token classes)
  data/          Typed copy: data/es/* (default), data/en/*, data/business/ (Business copy), types.ts
  services/      API clients (the only place that calls fetch)
  mocks/         MSW handlers, worker, Node server
  styles/        tokens.ts (source of truth), theme.css, utilities.css, index.css, AppProviders.tsx
  test/          setup.ts, render.tsx (renderWithProviders), css.ts (contrast helpers)
e2e/             Playwright specs and fixtures.ts
build/           Vite plugins and build checks: seoFiles (robots, sitemap, site URL in index.html), fontPreload, checkBundleSize + budget.json
scripts/         One-off generators run by hand (og-image.mjs renders public/og-image.png and apple-touch-icon.png)
public/          Static assets
```

The public origin lives only in `src/config/site.ts` (`PUBLIC_SITE_URL`); canonical, Open Graph, sitemap and robots always name prod, because the same build is promoted from n2a. Pages set their head with `PageMeta` (`src/components/seo`). Section motion goes through `Reveal` (`src/components/ui`): it renders content fully visible under reduced motion or without `IntersectionObserver`, so axe scans in e2e run with `reducedMotion: 'reduce'` to measure final colors.

`vercel.json`: static host config.

Flow: event handler or effect → `src/services` (relative `/api` URL) → backend.

## Rules

- Imports use the `@/` alias; classes combine with `cn()` from `@/lib/cn`
- Add dependencies with `npm install --save` (user-level `save=false` skips `package.json`). Keep LF endings. `.npmrc` pins `registry=https://registry.npmjs.org/`: never remove it or commit a lockfile resolving from a private registry
- **Tokens:** `tokens.ts` is the source of truth and `theme.css` mirrors it; every token edit goes into both or `tokens.test.ts` fails. New color pairs meet WCAG AA. Never write raw hex/rgb or arbitrary values (`bg-[#165a3c]`, `p-[13px]`) when a token exists; if none fits, follow the ladder in `design-system.md` (token, utility/primitive, sibling component, ask), never a "closest" value
- **Primitives first:** `Container`, `Section`, `SectionHeader`, `Card`, Tailwind layout utilities, then custom CSS; hero and closing panels use `GlowPanel`. Visual identity and the ladder: `.agent-os/product/design-system.md`
- **Copy:** all user-facing text lives in `src/data/*`, never in components; e2e specs import it. Several languages: `src/data/{locale}/*` with identical keys (unit-tested); the active locale drives `lang`, `Intl` and `/{locale}/...` routes; critical flows run in e2e per locale. Code, identifiers and data models are in English. Public: `/` (es), `/en/...` with `hreflang`; Business keeps its URLs and stores the choice (user preference, then `localStorage`). Spanish copy uses es-AR voseo (DEC-018)
- **CSS layer order** `theme, base, components, utilities` in `src/styles/index.css`
- **Theme (DEC-018):** light and dark (`.dark` on `html`), `prefers-color-scheme` until the user picks via the persisted toggle. Every color token has a dark value; contrast tested in both themes
- **shadcn/ui:** `npx shadcn@latest add {name}` into `src/components/shadcn`, themed by the alias tokens in `tokens.ts`/`theme.css`. App code uses the branded `Button`, `Card`, `Badge` from `src/components/ui`, no parallel shadcn versions; edit a copied component only for accessibility or token fixes
- **Routing:** the public site never imports from `src/business` (lint rule); `/business/*` and auth pages are lazy route areas, each in a local `ErrorBoundary` + `Suspense`; `/business/*` is guarded by `RequireAuth` and mounted only when `/config.json` enables Business. Navigation shows the modules of the organization's template (DEC-019); unbuilt modules are disabled "Próximamente" items, never working screens
- **Business data:** only through repository interfaces in `src/business/data/repositories` (HTTP); never `fetch` or `localStorage` in components. Every record carries an `organizationId`; metrics come from pure selectors. Enums are `UPPER_SNAKE_CASE` like the API. MSW handlers come from the OpenAPI examples
- **Authentication lives in the gateway:** no tokens in the browser (HttpOnly cookie; the web only reads `GET /api/auth/session`; sign-in redirects to `/api/auth/login`). No client-side OAuth, token storage or simulated login outside tests and `dev:mock`
- **AI output is untrusted:** sanitized Markdown only (no raw HTML; links show their domain), labeled AI-generated, never executed
- **Components:** about 200 lines max, presentation split from containers; effects clean up (`AbortController`). Icons from `lucide-react`, decorative ones `aria-hidden="true"`
- **Performance:** no inline object/array literals as props to memoized components; no network calls during render; honor `prefers-reduced-motion`
- **Dates:** shown with `Intl.DateTimeFormat` in the active locale; no raw `Date` across component boundaries
- **Lazy loading:** `React.lazy` only for conditionally rendered, heavy components
- **ErrorBoundary + Suspense:** every `React.lazy` component and optional async UI (embeds, widgets) gets a **local** `ErrorBoundary` (`react-error-boundary`) plus `Suspense`, fail-closed (`fallback={null}` or placeholder). Never add lazy or suspending UI to the shell (`SiteLayout`, `Header`, `MobileNav`, `Footer`, `AppProviders`) without its own boundary
- **Client security:** everything shipped is public: no secrets or tokens in client code (every `VITE_*` variable is in the bundle); `dangerouslySetInnerHTML` only with static trusted content; `rel="noopener noreferrer"` on `target="_blank"`; every failed or non-2xx response shows a user-visible error. The production build works under the CSP baseline in `.agent-os/playbooks/security.md` (no inline scripts, `eval` or `style` element injection); `'unsafe-inline'` for styles only with an ADR (static host has no per-request nonce)
- **MSW:** every new endpoint needs a handler in `src/mocks/handlers.ts` (unit tests fail on unhandled requests) and a `page.route()` mock in its e2e spec (MSW does not run in e2e)
- Never ship fabricated testimonials, client logos or results

## Don't use

| Don't use                                         | Use instead                         |
| ------------------------------------------------- | ----------------------------------- |
| Raw colors, arbitrary Tailwind values             | Design tokens and utilities         |
| `fetch` outside `src/services`, absolute API URLs | `src/services`, relative `/api/...` |

## Done

Gate passes; Core Web Vitals budget respected (`.agent-os/playbooks/testing.md`); new or changed UI has a `vitest-axe` test per visual state (jsdom cannot check contrast); changed flows have Playwright coverage plus axe scans; visible UI changes smoke-tested with `npm run dev` (mobile and desktop widths, keyboard, no console errors). PR call-outs: new dependencies, new `VITE_*` variables (public), new external endpoints, design-token changes, accessibility exceptions.

## Known deviations

- shadcn/ui (Radix) replaces Material UI; no `muiTheme.ts` or `mui` CSS layer (DEC-011)
- Adds React Router, Recharts and the private lazy `/business/*` area (DEC-011)
- Dark mode and es/en with es-AR voseo are required (DEC-018)
- Auth is gateway-owned (Entra External ID, HttpOnly cookie); no auth pages in the SPA
- CSP: `'unsafe-inline'` for styles needs an ADR; the profile accepts it by default (static host, no nonces)

## Spec & task requirements

- Resolve every visual value through the `design-system.md` ladder; unresolved ones become open questions
- Accessibility tests per visual state; mocked Playwright specs for new or changed flows, with success and failure of API calls
- Deliverables are browser-testable: steps for desktop and mobile widths, environments to check (URLs in `.agent-os/product/delivery.md`)
- New or changed flows also get `automation` specs (`ui/`, `@regression`, `@smoke` for the critical path)

## Common issues

| Symptom                                                                          | Cause                                                                                  | Fix                                                                                                                                                            |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm install {package}` doesn't update `package.json`                            | A user-level npm config sets `save=false`                                              | `npm install --save {package}` (or `--save -D`)                                                                                                                |
| Prettier fails on line endings                                                   | A file was saved with CRLF                                                             | `npm run format`; keep the editor on LF                                                                                                                        |
| Unit test fails with "unhandled request"                                         | The MSW test server errors on unhandled requests                                       | Add a handler in `src/mocks/handlers.ts` or a per-test `server.use(...)`                                                                                       |
| A unit test needs scrolling, canvas, or contrast                                 | jsdom has none of these (the first two are stubbed in `src/test/setup.ts`)             | Assert the call in the unit test; cover real behavior and contrast in an e2e spec                                                                              |
| `npx playwright install chromium` fails with `UNABLE_TO_GET_ISSUER_CERT_LOCALLY` | A TLS-inspecting corporate proxy                                                       | Trust the OS store for that command only: `$env:NODE_OPTIONS='--use-system-ca'; npx playwright install chromium` (Node 22.15+). Never disable TLS verification |
| `npm run test:e2e` fails with "Executable doesn't exist"                         | Browser missing, or `@playwright/test` upgraded                                        | `npx playwright install chromium`                                                                                                                              |
| E2E results don't reflect the latest change                                      | A stale server on port 4173 is reused locally                                          | Stop it and rerun `npm run test:e2e`                                                                                                                           |
| Passes locally, fails in CI                                                      | Different Node version, `npm install` instead of `npm ci`, timing-dependent assertions | Use the CI Node version and `npm ci`, use web-first assertions, inspect the `playwright-report` artifact                                                       |
