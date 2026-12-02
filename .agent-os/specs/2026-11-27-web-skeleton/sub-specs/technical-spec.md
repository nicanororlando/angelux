# Technical Spec: Web Skeleton

## Reference snapshot

Read only the cited line ranges of `.github/replicate/project-snapshot.md` (`view` with `view_range`). Snapshot path `X` → `apps/web/X`. Never run `restore-snapshot.mjs`. Never read lines 1-1250 (old docs), 1512-6117 (lockfile), or 6231-6833 (MSW worker).

| Group | Files (snapshot line ranges) |
|---|---|
| Config | `.gitignore` 1261-1295 · `.npmrc` 1297-1301 · `.oxlintrc.json` 1303-1314 · `.prettierignore` 1316-1329 · `.prettierrc.json` 1331-1343 · `index.html` 1484-1510 · `package.json` 6119-6183 · `playwright.config.ts` 6185-6220 · `public/favicon.svg` 6222-6229 · `tsconfig.app.json` 8880-8912 · `tsconfig.e2e.json` 8914-8944 · `tsconfig.json` 8946-8956 · `tsconfig.node.json` 8958-8983 · `vite.config.ts` 8985-9014 |
| Styles | `index.css` 8451-8498 · `theme.css` 8583-8651 · `tokens.test.ts` 8653-8723 · `tokens.ts` 8725-8815 · `utilities.css` 8817-8839 · (MUI, reference only) `AppProviders.tsx` 8427-8449, `muiTheme.ts` 8522-8581 |
| Data | `contactChannels` 7958-7969 · `data.test` 7971-8011 · `navigation` 8013-8029 · `sectionIds` 8031-8053 · `sectionIntros` 8055-8091 · `site` 8093-8108 · `types` 8110-8162 · `uiLabels` 8164-8178 |
| UI | `Badge` 7382-7415 · `Button.test` 7417-7491 · `Button` 7493-7581 · `Card` 7583-7611 · `Container` 7613-7638 · `GlowPanel` 7640-7669 · `Heading.test` 7671-7693 · `Heading` 7695-7734 · `Section.test` 7736-7778 · `Section` 7780-7829 · `SectionHeader` 7831-7872 · `TextField.test` 7874-7925 · `TextField` 7927-7956 · `lib/cn` 8230-8235 |
| Layout | `Footer.test` 6866-6916 · `Footer` 6918-6993 · `Header.test` 6995-7079 · `Header` 7081-7152 · `Logo` 7154-7202 · `MobileNav` 7204-7294 · `SiteLayout.test` 7296-7332 · `SiteLayout` 7334-7357 · `SkipLink` 7359-7375 · `useScrolled.test` 8180-8209 · `useScrolled` 8211-8228 · `scrollToAnchor` 8237-8250 · `HomePage.test` 8327-8361 · `HomePage` 8363-8420 · `App.test` 6835-6847 · `App` 6849-6864 |
| Mocks, test, e2e | `main.tsx` 8252-8271 · `mocks/browser` 8273-8279 · `handlers.test` 8281-8300 · `handlers` 8302-8317 · `server` 8319-8325 · `test/setup` 8841-8866 · `vitest-axe.d.ts` 8868-8878 · `e2e/accessibility` 1364-1398 · `e2e/fixtures` 1400-1426 · `e2e/navigation` 1428-1482 |

## Adaptations

| # | Change |
|---|---|
| A1 | Everything lives in `apps/web`; commands run there |
| A2 | Brand Angelux everywhere (Spanish copy adapted to es-AR voseo, for example "Contanos tu caso"): `package.json` name `angelux-web`, `hola@angelux.example`, title `Angelux \| Software, IA y automatización para empresas`, "Sobre Angelux", "Angelux, ir al inicio", test names |
| A3 | Scripts `dev dev:mock build preview lint typecheck format format:check test test:watch test:coverage test:ui test:e2e test:e2e:ui test:e2e:report`; no `replicate:*`. `dev:mock` = `vite --mode mock` + committed `.env.mock` (`VITE_USE_MOCKS=true`) |
| A4 | MSW worker starts only when `import.meta.env.VITE_USE_MOCKS === 'true'`, typed in `src/vite-env.d.ts` |
| A5 | `vite.config.ts`: `server.proxy['/api'] = 'http://localhost:8080'`; coverage thresholds 80 for lines, functions, branches, statements |
| A6 | `.prettierignore` drops `.agent-os`, `.github`, `novair.md`; `.oxlintrc.json` also ignores `dist`, `coverage` |
| A7 | No `.gitattributes` in `apps/web` (repository root has it) |
| A8 | Generate `public/mockServiceWorker.js` with `npx msw init public/ --save` |
| A9 | `src/lib/telemetry.ts`: `reportError(error, context?)` and `startWebVitals(report?)` (`onCLS`, `onINP`, `onLCP`); console in dev, no-op otherwise; context never contains form values |
| A10 | `.github/workflows/web-ci.yml` from `<agent-os plugin>/stacks/web-react/ci.yml` (component `web`, path `apps/web`, actions pinned to current majors) |
| A11 | Latest stable versions; snapshot versions are minimums; record major-version deviations in `tasks.md` |
| A12 | No MUI. `npx shadcn@latest init` (`components.json`: `ui` → `@/components/shadcn`, `utils` → `@/lib/cn`, CSS `src/styles/index.css`); add `sheet`, `input`, `label`. `MobileNav` = `Sheet` (right, title "Menú", closes on navigation). `TextField` keeps its props and renders `Label` + `Input` (or a `textarea`), with `aria-invalid` and `aria-describedby`. `shadcnAliases.test.ts` replaces `muiTheme.test.ts`. Layers `theme, base, components, utilities` |
| A13 | `cn` = `clsx` + `tailwind-merge` (`extendTailwindMerge` with the custom `text-*`, `rounded-*`, `shadow-*` token classes); `cn.test.ts` |
| A14 | `tokens.ts`/`theme.css` add the shadcn alias and `chart-1..3` tokens from `.agent-os/product/design-system.md` (aliases only, no new colors) |
| A15 | `src/app/router.tsx` (`createBrowserRouter`): `/` and `/en/` → `SiteLayout` + `HomePage` (locale from the path), `*` → `NotFoundPage`; `App` = `AppProviders` + `RouterProvider` |
| A16 | **Dark mode:** `tokens.ts` exports `light` and `dark` color maps (values in `design-system.md` › Dark theme); `theme.css` declares light under `:root` and dark under `.dark` (Tailwind 4 `@custom-variant dark`); `ThemeProvider` sets `.dark` on `html` from the stored choice or `prefers-color-scheme` (an inline-free bootstrap in `main.tsx` before render to avoid a flash); `ThemeToggle` (`Sun`/`Moon`, `aria-pressed`, persisted in `localStorage`). `tokens.test.ts` checks parity and the contrast pairs **in both themes** |
| A17 | **i18n:** the snapshot's `src/data/*` copy becomes `src/data/es/*` (es-AR, voseo: "Contanos", "Escribinos") with a typed `Dictionary` type and a mirrored `src/data/en/*`; `useCopy()` returns the active dictionary; a key-parity test; `LanguageSwitcher` (ES/EN menu next to `ThemeToggle`) navigates between `/` and `/en/` keeping the section anchor; `<html lang>` follows the locale; e2e runs the navigation spec in both locales. Identifiers stay English |

## Notes

- Security: no secrets in `VITE_*`; MSW excluded from `dist/` (checked); external links `rel="noopener noreferrer"`.
- Dependencies (approved stack): react, react-dom, react-router, vite, @vitejs/plugin-react, typescript, tailwindcss, @tailwindcss/vite, clsx, tailwind-merge, lucide-react, web-vitals, shadcn (Radix); dev: vitest, @vitest/coverage-v8, @vitest/ui, jsdom, @testing-library/{react,dom,user-event,jest-dom}, vitest-axe, msw, @playwright/test, @axe-core/playwright, oxlint, prettier, prettier-plugin-tailwindcss, @types/*. Run `npm audit` after installing.
- Dependencies add nothing for i18n or theme (typed dictionaries, CSS variables).
- Instruction impact (after): measured gate durations and test counts in `apps/web/CLAUDE.md` **Commands**; drop "After the skeleton spec" for web in `CLAUDE.md`; code differences in `design-system.md`; installed versions in `tech-stack.md`; check the roadmap item.
