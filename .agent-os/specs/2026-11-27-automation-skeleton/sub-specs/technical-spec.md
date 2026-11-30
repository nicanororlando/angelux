# Technical Spec: Automation Skeleton

Follow `.github/instructions/automation.overview.instructions.md` (environments, tags, guards, writing rules).

- **Scaffold:** `npm init playwright@latest automation` (TS); dev deps `@axe-core/playwright dotenv oxlint prettier`; `.npmrc` (public registry); `.gitignore` adds `.env*.local .auth/ playwright-report/ test-results/ blob-report/`.
- **`config/environments.ts`:** the overview's map (`.io` URLs) plus `resolveEnv()`, which throws on an unknown `TARGET_ENV`.
- **`playwright.config.ts`:**
  - loads `.env.local`; projects `ui-desktop` (Desktop Chrome), `ui-mobile` (Pixel 7), `security`
  - `baseURL` = env `web`; `retries` 2 in CI only; `trace: 'on-first-retry'`
  - `grep: /@readonly/` when readonly; reporters `list` + `html` (`github` in CI)
  - **No `extraHTTPHeaders`.**
- **Edge-access secret:** never set as a context-wide header (`extraHTTPHeaders` and `route.continue({ headers })` both follow absolute URLs and redirects):
  - **API:** an `apiClient` fixture wraps `request` and rejects any URL whose origin isn't the env origin; it adds the header itself and uses `maxRedirects: 0`
  - **Browser:** a setup step calls the env origin through `apiClient` with the bypass header plus `x-vercel-set-bypass-cookie: true`, then copies the returned bypass cookie (scoped to the env host) into the browser context with `context.addCookies`; no header is added to browser requests (confirm the cookie flow in the current Vercel docs)
  - Guard tests: `apiClient` refuses another origin; a cross-origin redirect (stubbed) carries neither the header nor the cookie
- **`fixtures/test.ts`** (the only importer of `@playwright/test`):
  - `env`, `makeAxeBuilder()` (`wcag2a wcag2aa wcag21a wcag21aa wcag22aa`), and `dataFactory` (throws when readonly)
  - a readonly auto fixture that fails tests without `@readonly`
  - `apiClient` (origin-checked, see above) and a traffic guard that aborts non-GET/HEAD requests when readonly (allowlist `READONLY_AUTH_ALLOWLIST = []`); page errors fail tests
- **Lint:** `.oxlintrc.json` `no-restricted-imports` for `@playwright/test`, except `fixtures/**` and `playwright.config.ts`.
- **Specs:**
  - `ui/home`: `/` 200, one `h1`, banner, and navigation "Principal" (desktop) or the menu button (mobile); axe
  - `ui/version`: skipped unless `EXPECTED_VERSION`; `/version.json` = `{ version }`
  - `security/headers`: skipped on local; asserts the `security.md` baseline (HSTS; CSP present with `frame-ancestors 'none'` and `object-src 'none'`; `nosniff`; `strict-origin-when-cross-origin`; `Permissions-Policy`; COOP `same-origin`; `X-Frame-Options DENY`; no `Server`/`X-Powered-By` version); `X-Robots-Tag` includes `noindex` on n2a and is absent on prod
- **`perf/home.js`:** `BASE_URL` + optional edge header; `/` and `/version.json`; `p(95)<500`, `rate<0.01`; refuses the prod URL.
- **`.env.example`:** `TARGET_ENV EXPECTED_VERSION EDGE_ACCESS_HEADER EDGE_ACCESS_TOKEN`. Scripts: `test test:ui report lint typecheck format format:check`.
- **Workflows:** `ci.yml` → `.github/workflows/automation-ci.yml`; `run.yml` → `automation.yml` without `AUTOMATION_USER`/`PASSWORD` and with `schedule` commented out ("enabled by spec 05"). Pin actions.
- **Playwright Test Agents (DEC-023):**
  - `npx playwright init-agents --loop=vscode` (regenerate after Playwright upgrades)
  - `seed.spec.ts` uses `fixtures/test.ts`; generated specs must import from `fixtures/test.ts`, carry tags, and pass the lint rule
  - planner output goes to `specs/*.md` (human-reviewed before generation)
- **`ai-explore.yml`** (nightly on n2a, **non-blocking**):
  - runs the planner agent headless against n2a with the automation identities (from spec 09 on), through the Copilot CLI with the Playwright MCP (verify the current headless invocation; fallback: a scripted Playwright crawl + axe)
  - turns failures, console errors, and axe violations into GitHub issues labeled `ai-explore` (deduplicated by title)
  - `permissions: issues: write, contents: read`; timeout 30 min; never runs against prod
- **Instruction impact:**
  - before: in `automation.overview`, add "static site: `/version.json` instead of `/api/health`" and "`setup`/`api` omitted until there's auth or an API" (the origin-scoped header rule was already applied at planning)
  - after: measured **Commands**, the `copilot-instructions.md` commands section, and the roadmap
