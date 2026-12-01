---
applyTo: "automation/**"
---

# automation — Stack Overview (`automation-playwright`)

One Playwright + TypeScript suite for the UI and API of every environment. It complements, and doesn't replace, the components' unit, integration, and mocked e2e tests. Environment model: `.agent-os/product/delivery.md`.

## Commands

Run from `automation`. Set the target with `TARGET_ENV=n2a` (bash) or `$env:TARGET_ENV='n2a'` (PowerShell); the default is `local`.

```bash
npm ci && npx playwright install chromium
npx playwright test                                   # local: everything; needs the stack running with real APIs (web: npm run dev)
TARGET_ENV=n2a npx playwright test --grep "@smoke|@regression"
TARGET_ENV=prod npx playwright test                   # prod: only @readonly tests run (enforced by config)
npx playwright test --project=guards                  # local only: unit-level proof of the read-only guards (fixtures/guards.spec.ts)
node explore/crawl.ts > explore-findings.json      # exploratory crawl + axe (n2a or local; refuses prod); used by ai-explore.yml
npm run lint && npm run typecheck && npm run format:check && npx playwright test --list   # gate
```

## Layout

```
config/environments.ts   TARGET_ENV → { web, api, readonly }
fixtures/test.ts         The ONLY place that imports @playwright/test: env, readonly guard, request/apiClient, dataFactory
setup/auth.setup.ts      Login once per run (only if the system has authentication) → .auth/state.json (git-ignored)
ui/{flow}.spec.ts        Browser flows (ui-desktop, ui-mobile); only if the system has a UI
api/{resource}.spec.ts   API checks (api project); only if the system has an HTTP API
security/*.spec.ts       Header and cookie baseline (security project)
data/                    Synthetic data builders (ids prefixed `auto-`)
perf/{flow}.js           k6 load scripts with thresholds; run nightly on n2a (there is no n1; DEC-021) (`.github/playbooks/testing.md`)
```

## Environments

```ts
const app = 'angelux';
export const environments = {
  local: { web: 'http://localhost:5173', api: 'http://localhost:5173/api', readonly: false },
  n2a: { web: `https://${app}n2a.io`, api: `https://${app}n2a.io/api`, readonly: false },
  prod: { web: `https://${app}.io`, api: `https://${app}.io/api`, readonly: true },
} as const;
```

`playwright.config.ts` resolves `TARGET_ENV` (failing on unknown values), sets `baseURL` per project, `retries: 2` in CI only, and `trace: 'on-first-retry'`. When an `EDGE_ACCESS_HEADER`/`EDGE_ACCESS_TOKEN` pair is set (n2a), the secret never leaves the target origin: API calls go through an origin-checked `apiClient` (adds the header, `maxRedirects: 0`), and browsers get Vercel's host-scoped bypass cookie (obtained once with `x-vercel-set-bypass-cookie`) instead of a header. Never use `extraHTTPHeaders` or `route.continue({ headers })` for it: both follow absolute URLs and redirects to third parties. Guard tests cover other origins and cross-origin redirects. Secrets come from environment variables only (`.env.local` locally, GitHub Environment secrets in CI).

## Tags

Every test has at least one tag: `test('...', { tag: ['@smoke', '@readonly'] }, ...)`.

| Tag | Meaning |
|---|---|
| `@smoke` | Critical path, fast; runs everywhere (in prod only if also `@readonly`) |
| `@regression` | Full functional coverage; local, n2a |
| `@readonly` | No writes of business data; the only tests allowed in prod |
| `@security` | Header and cookie baseline; always tagged `@smoke @security @readonly`, so it runs in every environment |

## Production safety (read-only environments)

Enforced in code, never by convention:

1. **Filter:** when `readonly`, the config sets `grep: /@readonly/`, and `automation.yml` always passes `@readonly` for prod (measured: a CLI `--grep` is combined with the config filter, not a replacement, so an untagged test can't be selected in prod; rule 2 stays as the second layer)
2. **Auto fixture:** fails any test without `@readonly` before its body runs
3. **Traffic guard:** the browser context (`context.route('**/*')`) and the `request`/`apiClient` fixtures abort every non-GET/HEAD request, except the authentication endpoints listed in `READONLY_AUTH_ALLOWLIST` (the identity provider's login and token URLs)
4. **Data:** `dataFactory` throws when called
5. **Auth:** prod uses a pre-provisioned, least-privilege synthetic account; the login in `auth.setup.ts` (tagged `@readonly`) is the only allowed POST

Never weaken these guards. A test that needs a write isn't a prod test.

## Writing rules

- Import `test` and `expect` only from `fixtures/test.ts` (enforced by a lint rule), so the guards always apply
- **Data:** each test creates its own synthetic data through `dataFactory` and cleans it up; tests are independent and parallel-safe
- **UI:** role-based locators; web-first assertions; no `waitForTimeout`, CSS or XPath selectors, or copy that varies per environment. Run an axe scan (`@axe-core/playwright`, WCAG 2.2 AA) on every new page or state
- **API:** assert the status, the envelope (`content` / `errors[].code`), and the shape from `.github/playbooks/architecture/api-conventions.md`. Every protected endpoint gets `401` (no token) and `403`/`404` (another user's resource) checks
- **Version:** smoke checks that `GET /api/health` returns `{ "status": "UP", "version": "{expected}" }` when `EXPECTED_VERSION` is set
- **Static site (no API yet):** check `GET /version.json` returns `{ "version": "{expected}" }` instead of `/api/health`; the `setup` and `api` projects are omitted until the system has authentication or an HTTP API
- **Security specs:** every header in `.github/playbooks/security.md` (HSTS except local, `noindex` on n2a), plus `Secure; HttpOnly; SameSite` on auth cookies
- Never log or attach credentials or tokens; scrub them from traces. Await every Playwright call. Known product bugs get `test.fixme` with an issue link, never a deleted test

## Spec & Task Requirements

- New or changed flows or endpoints get `ui/` or `api/` specs: `@regression`, plus `@smoke` for the critical path, plus `@readonly` only if they write nothing
- New pages or states get an axe scan; new protected endpoints get `401` and `403`/`404` checks
- New variables or secrets are listed by name in `delivery.md` and `.env.example`
- New or changed hot endpoints get a `perf/` k6 script with thresholds (read `BASE_URL` and the edge-access header from the environment; never target prod)
- The expected deliverable names the environments where the specs must pass (local, then n2a after merge)

## Common Issues

| Symptom | Cause | Fix |
|---|---|---|
| `TLS`/certificate errors installing browsers | TLS-inspecting proxy | `$env:NODE_OPTIONS='--use-system-ca'; npx playwright install chromium` (never disable TLS verification) |
| n2a runs get `403` | The runner isn't allowed through the environment's access restriction | Set `EDGE_ACCESS_HEADER` and `EDGE_ACCESS_TOKEN` in the `automation-{env}` environment |
| A prod run fails with "write blocked in read-only environment" | A non-`@readonly` test, or a write in a `@readonly` test | Fix the tag or the test; never relax the guard |
