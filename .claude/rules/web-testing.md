---
paths:
  - "apps/web/src/**/*.test.ts"
  - "apps/web/src/**/*.test.tsx"
---

# Testing (web)

| Change | Required tests |
|---|---|
| New or changed UI component | Behavior with Testing Library + user-event (query by role/label), plus a `vitest-axe` test for each distinct visual state it introduces or touches (default, disabled, error, open/closed, with/without optional content) |
| UI in a portal (dialogs, drawers, menus) | Audit `document.body` instead of `container` |
| Design tokens | `tokens.test.ts` keeps `tokens.ts` and `theme.css` in parity; edit both |
| Multi-language copy | A unit test enforces identical keys across `src/data/es/*` and `src/data/en/*` |
| Business data | Repositories and selectors tested against MSW handlers (generated from the OpenAPI examples); components never touch `localStorage` or `fetch` |
| API call in `src/services` | MSW handlers in `src/mocks/handlers.ts` for success and failure; per-test overrides with `server.use(...)` |
| New or changed flow | Also an e2e spec (see `e2e` rules) |

- Wrap components that need providers in `renderWithProviders` (`src/test/render.tsx`); contrast helpers are in `src/test/css.ts`; contrast pairs are asserted in both light and dark themes
- Tests sit next to the code as `*.test.ts(x)`; shared setup is `src/test/setup.ts` (jest-dom and `vitest-axe` matchers, `scrollIntoView`/canvas/`matchMedia`/`ResizeObserver` stubs, MSW server lifecycle)
- jsdom has no layout, scrolling, canvas or color contrast: assert the call in the unit test and cover real behavior and contrast in Playwright
- Coverage runs through `npm run test:coverage` (`@vitest/coverage-v8`, `lcov`, 80% thresholds)
- Examples: `.agent-os/stacks/web/patterns.md` › Tests
