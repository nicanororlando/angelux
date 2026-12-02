---
paths:
  - "apps/web/e2e/**"
---

# E2E testing (web)

Vitest covers component behavior and visual states. Playwright covers what jsdom cannot: real browser, layout, scrolling, focus, color contrast. Cross-environment tests live in `automation`.

- Add or extend a spec for every new or changed user flow (in-page navigation, mobile menu, form submission, anything viewport- or focus-dependent) and an axe scan for every new page and interactive state (open menu, open dialog, form error). Do not re-test variants, props or copy here
- Keep the suite small and fast: `npm run test:e2e` is part of the gate

## Structure

- One file per flow or area in `e2e/*.spec.ts` (`navigation`, `accessibility`, `contact`)
- Import `test` and `expect` from `./fixtures`, never from `@playwright/test`: the fixture fails tests whose page throws and provides `makeAxeBuilder()` (WCAG 2.2 A/AA tags)
- Every test runs in `desktop-chromium` and `mobile-chromium` (Pixel 7); for a viewport-specific flow use the `isMobile` fixture with `test.skip(condition, 'reason')`
- Tests run against the production build (`vite build` + `vite preview` on port 4173, started by `webServer`)
- Copy and ids come from `src/data` (`@/data/uiLabels`, `@/data/navigation`, `@/data/sectionIds`); never hard-code them in a spec

## Network

- MSW is not active in e2e. Mock each API call with `page.route()` (for example `page.route('**/api/contact', ...)`), covering success and failure. Never call a real external service

## Locators and assertions

- Role-based locators (`getByRole`, `getByLabel`; `getByText` last), scoped to a landmark when a control appears twice
- Web-first assertions (`toBeVisible`, `toBeInViewport`, `toBeFocused`, `toHaveURL`); wait for transitions by asserting the final state (for example `toHaveCSS('transform', 'none')` on the mobile menu sheet) before an axe scan
- No `page.waitForTimeout()`; never select by CSS class, Tailwind utility or XPath (only section anchors defined in `src/data` as ids)

## Accessibility

- `const results = await makeAxeBuilder().analyze(); expect(results.violations).toEqual([])`. This is where color contrast is enforced
- axe reports contrast as incomplete for text over gradients or images: check those pairs by hand against the required pairs in `.agent-os/product/design-system.md`
- Never use `disableRules()`, `exclude()` or narrower tags to pass a scan; fix the UI, or record the problem and ask

## Running

```bash
npm run test:e2e                                                       # full suite
npx playwright test e2e/navigation.spec.ts --project=mobile-chromium   # one file, one project
```

- A server already on port 4173 is reused locally: stop stale `vite preview` processes if results look outdated
- Artifacts go to `playwright-report/` and `test-results/` (git-ignored); traces on first retry; CI uploads the HTML report
