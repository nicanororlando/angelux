---
paths:
  - "automation/fixtures/**"
  - "automation/config/**"
  - "automation/playwright.config.ts"
---

# Environments and production guards (automation)

These files enforce production safety. Changing them needs a PR call-out and a test of the guard itself.

- `config/environments.ts`: one entry per environment with `web`, `api`, and `readonly`; URLs are those recorded in `.agent-os/product/delivery.md`, with no URL pattern built from an app slug
- `n1` entries exist only in standard mode; delete them (and the `automation-n1` environment) in solo and lean
- `playwright.config.ts`
  - fails on an unknown `TARGET_ENV`
  - sets `grep: /@readonly/` when the environment is read-only
  - `retries: 2` in CI only; `trace: 'off'` while `EDGE_ACCESS_TOKEN` is set (else `'on-first-retry'`) and always for the `setup` project
  - sets no `extraHTTPHeaders`: the edge-access secret stays scoped to the environment origin (see `fixtures/test.ts`)
- `BASE_URL` replaces `web` and `api` (`api` = `BASE_URL` + `/api`) for per-PR preview deployments; it throws when `TARGET_ENV=prod`, and `readonly` is never derived from the URL
- `EDGE_ACCESS_HEADER` doubles as the platform's bypass header (`x-vercel-protection-bypass`); never log it or attach it to traces and reports
- Never pass the secret through `extraHTTPHeaders` or `route.continue({ headers })`: both follow absolute URLs and redirects to third parties. API calls use `apiClient` (origin-checked, `maxRedirects: 0`, adds the header); browsers get Vercel's host-scoped bypass cookie (`x-vercel-set-bypass-cookie`, obtained once). `fixtures/guards.spec.ts` (project `guards`, local only) covers other origins and cross-origin redirects
- `fixtures/test.ts`
  - the only module that imports `@playwright/test`; a lint rule enforces it
  - an `auto: true` fixture fails any test without `@readonly` when the environment is read-only
  - the traffic guard aborts non-GET/HEAD requests in the browser context and in `apiClient`, except the exact URLs in `READONLY_AUTH_ALLOWLIST` (identity provider only; full URLs, never path patterns; empty until Entra authentication lands)
  - `request` is disabled in favor of `apiClient`, which refuses other origins
  - `dataFactory` throws when read-only, and cleans up what it created otherwise
- Never loosen a guard to make a test pass; fix the tag or the test
- Examples: `.agent-os/stacks/automation/patterns.md` › Environments, Guards
