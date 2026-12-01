# Tasks: Web Skeleton (Order 01)

> Read snapshot files only by the line ranges in `sub-specs/technical-spec.md`; apply A1-A17.

- [x] 1. Scaffold & tooling
  - [x] 1.1 Write `src/App.test.tsx`: `App` renders a `main` landmark
  - [x] 1.2 `npm create vite@latest apps/web -- --template react-ts`; remove demo files; add the snapshot favicon; make `App` render a `main` element (the full composition comes in 5.5)
  - [x] 1.3 Install the dependencies (A11, `--save`/`--save -D`)
    - Versions deviating by major from the snapshot: `@types/node` 26 (snapshot 24); `react-router` 8 (not in the snapshot)
  - [x] 1.4 Config files from the snapshot with A3, A5, A6; `.env.mock`, `src/vite-env.d.ts` (A4); `index.html` (A2)
    - `playwright.config.ts` was added here (not in 6.3) because `tsc -b` fails when `tsconfig.e2e.json` has no inputs
  - [x] 1.5 `npx shadcn@latest init` (A12); create the folders (`app`, `components/{layout,ui,shadcn,sections}`, `pages`, `hooks`, `data`, `services`, `mocks`, `styles`, `lib`, `test`); `src/test/setup.ts` with jest-dom, axe matchers, `scrollIntoView` and canvas stubs
    - `shadcn init` needs `compilerOptions.paths` in the root `tsconfig.json`, and the nova preset's colors in `index.css` are replaced in task 2; its `button.tsx` lives in `components/shadcn/`; `@fontsource-variable/geist` removed (Geist loads from `index.html`); `oxlint` ignores `react/only-export-components` under `components/shadcn/`; MSW lifecycle in `setup.ts` comes in 6.2
  - [x] 1.6 Verify: lint, typecheck, format:check, test, build

- [x] 2. Design tokens & theming
  - [x] 2.1 Write `tokens.test.ts` (snapshot, extended for A14 and both themes: A16), `shadcnAliases.test.ts`, and `ThemeProvider`/`ThemeToggle` tests (system default, toggle, persistence, `aria-pressed`, axe in both themes)
  - [x] 2.2 Implement `tokens.ts` (light + dark), `theme.css`, `utilities.css`, `index.css`, `ThemeProvider`, `ThemeToggle`, the no-flash bootstrap, `AppProviders.tsx` (no MUI)
    - The dark proposal in `design-system.md` passes every required contrast pair, so it's confirmed as is
    - Added `primary-foreground` (light `#ffffff`, dark `#08190f`) and `lime-foreground` (`#111a15` in both themes) as color tokens: the text on primary and on lime differs from `white`/`ink` in dark. Both reuse existing values
    - Dark overrides live under `:root.dark` in `@layer theme`; shadcn aliases are raw variables on `:root` (`--background: var(--color-surface)`), because shadcn components read `var(--secondary)` directly, plus `@theme inline` colors; `--radius` → `--radius-control`
    - Two-state toggle (modern-web-guidance `dark-mode-toggle`): choosing the system theme clears the stored value; system changes apply while nothing is stored; `storage` events sync tabs; `<meta name="color-scheme">` follows the theme
    - `ThemeProvider`/`useTheme`/`theme.ts` live in `src/app/theme/`; `ThemeToggle` takes its `label` as a prop (copy comes from `useCopy()` in task 5); `src/test/matchMedia.ts` fakes the color-scheme query
  - [x] 2.3 Verify

- [x] 3. Content layer
  - [x] 3.1 Write `data.test.ts` (snapshot, per locale) and the es/en key-parity test
  - [x] 3.2 Implement `types`, `sectionIds`, and `src/data/{es,en}/{site,navigation,sectionIntros,contactChannels,uiLabels}` (A2, A17), plus `useCopy()`
    - Section anchors are English and shared by both locales (`#services`, `#process`, `#use-cases`, `#about`, `#contact`), so the language switcher keeps them (developer decision)
    - `src/data/dictionaries.ts` holds `DEFAULT_LOCALE`, `LOCALES`, `LOCALE_TAGS` (`es-AR`, `en`), and the dictionaries; `LocaleProvider` (`src/app/locale/`) sets `<html lang>`; `useCopy()` lives in `src/hooks/`
    - `uiLabels` adds `darkTheme`, `language`, and `languageNames` for the theme toggle and the language switcher
  - [x] 3.3 Verify, and that a case-insensitive search of `apps/web` for `novair` finds nothing

- [x] 4. UI primitives
  - [x] 4.1 Write the `Button`, `Heading`, `Section`, `TextField` (A12) and `cn` (A13) tests, with axe per visual state
  - [x] 4.2 Implement `cn`, `Button` (`primary lime outline ghost glass`; `sm md lg`), `Badge`, `Heading`, `SectionHeader`, `Section`, `Container`, `Card`, `GlowPanel`
    - `primary` and `lime` (Button, Badge) use `text-primary-foreground` / `text-lime-foreground` so they stay readable in dark; `Section` title ids are `{id}-title`
    - `cn` derives the custom `text-*`, `rounded-*`, `shadow-*` groups from `tokens.ts`, so new tokens merge correctly without editing `cn`
  - [x] 4.3 Add shadcn `input` and `label`; implement `TextField`
    - `shadcn add` writes `import { cn } from "cn"` even with `utils: @/lib/cn`; fix it to `@/lib/cn` after every add. `sheet` is added in 5.2 (the CLI stops to ask about overwriting `button.tsx`)
    - `TextField` sizes the shadcn `Input` with `h-12 rounded-control bg-surface px-4`; the textarea mirrors the input classes; required fields show an `aria-hidden` asterisk
  - [x] 4.4 Verify
    - Vitest once crashed a worker on Windows (exit `3221225477`, access violation under Node 26) with every test passing; three reruns were clean

- [x] 5. Layout shell & pages
  - [x] 5.1 Write the `useScrolled`, `Header` (axe with the menu open and closed, audited on `document.body`), `Footer`, `SiteLayout`, `HomePage`, `NotFoundPage`, and `LanguageSwitcher` tests
    - Also `scrollToAnchor.test.ts` and `routes.test.tsx`; `src/test/render.tsx` renders inside a memory router plus the theme and locale providers
  - [x] 5.2 Implement `useScrolled`, `scrollToAnchor`, `Logo`, `SkipLink`, `Header`, `MobileNav` (shadcn `sheet`), `Footer`, `SiteLayout`
    - Header, footer, and mobile menu links are `toLocaleHref(locale, anchor)` (`/#services`, `/en/#services`) so they also work from the not-found page; `scrollToAnchor` navigates when the anchor is on another page
    - `MobileNav` owns the menu button as the `SheetTrigger`, so focus returns to it on close (found in the browser smoke test, covered by a test); the shadcn close button is replaced by one labelled from `uiLabels`; the sheet is `w-full max-w-sm`
    - Theme toggle and language switcher sit in the header from `lg` and inside the mobile sheet below it
    - `SkipLink` uses `bg-ink text-surface` and the logo stroke `primary-foreground`, so both work in dark
    - shadcn `dropdown-menu` added for the language menu; `setup.ts` stubs `ResizeObserver` for Radix
  - [x] 5.3 Implement `HomePage`, `NotFoundPage`, `LanguageSwitcher`, `src/app/router.tsx` with `/` and `/en/`, and the final `App` (A15, A17)
    - The route table lives in `src/app/routes.tsx` (one entry per locale via `LocaleLayout`, an index `HomePage` and a `*` `NotFoundPage` each); `router.tsx` only calls `createBrowserRouter(routes)`
    - `notFound` copy added to both dictionaries
    - Known gap: `<title>` and the meta description stay Spanish on `/en/` (no per-locale head yet)
  - [x] 5.4 Verify, then check 1440px and 390px with the keyboard and no console errors
    - Production build checked with Playwright: desktop nav, theme toggle (two-state, persisted), ES→EN keeping `#services`, mobile sheet open/Escape/close with focus return, anchor scroll below the 72px header, no horizontal overflow, no console errors

- [x] 6. Mocks, telemetry, e2e, CI
  - [x] 6.1 Write `handlers.test.ts`, `telemetry.test.ts`, `e2e/navigation.spec.ts` (both locales, language switch), `e2e/accessibility.spec.ts` (both themes)
    - The e2e fixture also fails a test on any console error; the accessibility spec adds a theme-toggle persistence test; the navigation spec covers the not-found page
  - [x] 6.2 Implement `src/mocks/*` (A8), the MSW lifecycle in `setup.ts`, `main.tsx` (A4, `startWebVitals()` after render), `telemetry.ts` (A9)
    - `ErrorContext` is `{ source, code? }` (opaque ids only); MSW 3 uses `onUnhandledFrame`
    - Section id `process` renamed to `how-we-work`: `<section id="process">` became `window.process` and crashed MSW's `typeof process` check in `dev:mock`; `data.test.ts` now rejects ids that shadow common globals
    - Switching locale remounts `LocaleLayout` (`key={locale}`); otherwise the mobile sheet stayed open on `/en/` (found by the mobile e2e run)
  - [x] 6.3 Add `playwright.config.ts` and `e2e/fixtures.ts`; `npx playwright install chromium`
    - `use.locale` is `es-AR`
  - [x] 6.4 Add `web-ci.yml` (A10)
    - Actions `checkout`, `setup-node`, `upload-artifact` at `v7` (current majors, checked with `git ls-remote`); Node 24 in CI
  - [x] 6.5 Verify the full gate, coverage ≥ 80%, no MSW in `dist/`, `dev:mock` vs `dev`; push and confirm the workflow is green
    - Local gate green (Windows, Node 26): lint + format ~2 s, typecheck ~1 s (incremental), `test:coverage` ~21 s (24 files, 230 tests; lines 91.4%, branches 87.6%, functions 82%, statements 90.9%), build ~3 s, e2e ~19 s (23 passed, 7 skipped by viewport)
    - `vite.config.ts` drops `mockServiceWorker.js` from `dist/` (Vite copies `public/` otherwise); `dist/` has no MSW reference
    - `dev:mock`: `POST /api/contact` → 201 from MSW, no console errors; `dev`: the same request goes through the `/api` proxy (502 without a gateway), no MSW
    - GitHub Actions `web` run #1 on `web-skeleton` (22ecd03): green in ~1.5 min, every step including e2e

- [x] 7. Update instructions with measured facts (see the technical spec's Notes)
  - `web.overview` Commands: measured durations and test counts; `copilot-instructions.md`: "After the skeleton spec" removed for web; `design-system.md`: dark theme confirmed, `primary-foreground`/`lime-foreground` tokens, alias implementation, updated AA pairs; `tech-stack.md`: installed versions; roadmap item checked
