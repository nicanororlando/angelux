# automation (`automation-playwright`)

One Playwright + TypeScript suite that tests the UI (browser) and the API (`request` fixture) of any environment, chosen by `TARGET_ENV`. It complements the components' own tests, owns no product code, and must never write to production. Environments, URLs, and secret names: `.agent-os/product/delivery.md`.

Trust this file; fix it through `/agent-os:sync` when wrong. Code patterns: `.agent-os/stacks/automation/patterns.md`.

## Stack

| Area          | Choice                                                            |
| ------------- | ----------------------------------------------------------------- |
| Runner        | `@playwright/test`, TypeScript, Node LTS                          |
| Accessibility | `@axe-core/playwright` (WCAG 2.2 AA)                              |
| Config        | `dotenv` (`.env.local` locally, GitHub Environment secrets in CI) |
| Load tests    | k6 in `perf/`                                                     |
| Quality       | oxlint, prettier, `tsc`                                           |

## Commands

Run from `automation`. Target with `TARGET_ENV=n2a` (bash) or `$env:TARGET_ENV='n2a'` (PowerShell); the default is `local`. Preview deployments: `BASE_URL={preview-url}`.

```bash
npm ci && npx playwright install chromium
npx playwright test                                   # local: everything; web must be running (`npm run dev`)
TARGET_ENV=n2a npx playwright test --grep "@smoke|@regression"
TARGET_ENV=prod npx playwright test                   # only @readonly tests run (enforced by config)
npx playwright test --project=guards                  # local only: unit-level proof of the read-only guards (fixtures/guards.spec.ts)
node explore/crawl.ts > explore-findings.json         # exploratory crawl + axe (n2a or local; refuses prod); used by ai-explore.yml
npm run lint && npm run typecheck && npm run format:check && npx playwright test --list   # gate
```

## Layout

```
config/environments.ts   TARGET_ENV (+ BASE_URL override) → { web, api, readonly }
fixtures/test.ts         The ONLY importer of @playwright/test: env, read-only guards, request/apiClient, dataFactory
fixtures/guards.ts       Guard logic (+ guards.spec.ts: project `guards`, local only)
ui/                      Browser flows (projects ui-desktop, ui-mobile)
security/                Header and cookie baseline (project security); abuse/ for `@abuse` specs
explore/crawl.ts         Scripted exploratory crawl + axe; used by ai-explore.yml
specs/                   Markdown test plans (e.g. home.md); excluded from the run
seed.spec.ts             Seed for the planner agent
perf/                    k6 scripts with thresholds (home.js)
```

Projects follow what the system has: `ui-desktop` + `ui-mobile`, `security`, and `guards` (local only). `setup`, `api`, and `data/` arrive with authentication and the HTTP API.

## Environments

- `config/environments.ts` holds the web and API URL of each environment, copied from `.agent-os/product/delivery.md`; `readonly` is true only for prod. There is no `n1` (DEC-021)
- `playwright.config.ts` resolves `TARGET_ENV` (failing on unknown values), sets `baseURL` per project, `retries: 2` in CI only, and `trace: 'on-first-retry'` (`'off'` while `EDGE_ACCESS_TOKEN` is set)
- `BASE_URL` overrides web and API for a per-PR preview deployment (for example a Vercel preview); it is ignored and rejected when `TARGET_ENV=prod`, and `readonly` always comes from `TARGET_ENV`, never from the URL
- When `EDGE_ACCESS_HEADER` and `EDGE_ACCESS_TOKEN` are set (n2a, previews), the secret never leaves the target origin: API calls go through the origin-checked `apiClient` (adds the header, `maxRedirects: 0`), and browsers get Vercel's host-scoped bypass cookie (obtained once with `x-vercel-set-bypass-cookie`). Never use `extraHTTPHeaders` or `route.continue({ headers })` for it: both follow absolute URLs and redirects to third parties. Guard tests cover other origins and cross-origin redirects. Set the header name to the platform's bypass header (for example `x-vercel-protection-bypass`)
- Secrets come only from environment variables, listed by name in `delivery.md` and `.env.example`
- Local web is `http://localhost:5173` (API under `/api`)

## Tags

Every test has at least one tag: `test('...', { tag: ['@smoke', '@readonly'] }, ...)`.

| Tag           | Meaning                                                                                                                                                                                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@smoke`      | Critical path, fast; runs everywhere (in prod only if also `@readonly`)                                                                                                                                                      |
| `@regression` | Full functional coverage; local and n2a                                                                                                                                                                                      |
| `@readonly`   | No writes of business data; the only tests allowed in prod                                                                                                                                                                   |
| `@security`   | Header and cookie baseline; always tagged `@smoke @security @readonly`, so it runs everywhere                                                                                                                                |
| `@abuse`      | Abuse cases from the threat model (another user's resources, missing roles, tampered ids or amounts, replayed tokens); tagged `@security @abuse`, never `@readonly`; run weekly on n2a by `security-dast.yml`, never in prod |

## Production safety

Enforced in code, never by convention. Never weaken them: a test that needs a write isn't a prod test.

1. **Filter:** when `readonly`, the config defaults to `grep: /@readonly/`; `automation.yml` always passes `@readonly` for prod (measured: a CLI `--grep` is combined with the config filter, not a replacement, so an untagged test can't be selected in prod; guard 2 stays as the second layer)
2. **Auto fixture:** fails any test without `@readonly` before its body runs
3. **Traffic guard:** the browser context (`context.route('**/*')`) and the `request`/`apiClient` fixtures abort every non-GET/HEAD request, except the login and token URLs in `READONLY_AUTH_ALLOWLIST`
4. **Data:** `dataFactory` throws when called
5. **Auth:** prod uses a pre-provisioned, least-privilege synthetic account; the login in `auth.setup.ts` (tagged `@readonly`) is the only allowed POST

## Rules

- Import `test` and `expect` only from `fixtures/test.ts`, so the guards always apply (a lint rule enforces it)
- Each test creates and cleans up its own synthetic data through `dataFactory`; tests are independent and parallel-safe
- Known product bugs get `test.fixme` with an issue link, never a deleted test
- Never log or attach credentials or tokens; scrub traces

## Don't use

| Don't use                                  | Use instead                               |
| ------------------------------------------ | ----------------------------------------- |
| `waitForTimeout`, CSS or XPath selectors   | Web-first assertions, role-based locators |
| A `--grep` that drops `@readonly` for prod | `@readonly` only                          |
| Writes in a `@readonly` test               | A `@regression` test                      |

## Done

Gate passes; new or changed specs pass with `TARGET_ENV=local` against the running stack (or the spec states why not); every test is tagged; new variables and secrets are listed by name in `delivery.md` and `.env.example`. PR call-outs: new secrets, variables, or tags, and anything that runs against prod.

## Known deviations

- Static site, no API or authentication yet: no `setup` or `api` projects and no `data/`; the version check is `GET /version.json` returning `{ "version": "{expected}" }` (when `EXPECTED_VERSION` is set) instead of `/api/health` — add them with the backend (DEC-024)
- Specs live in `ui/` and `security/` at the project root, not under `tests/` — flat layout for the current scope; `playwright.config.ts` ignores `specs/**` (plans)
- Extra project `guards` (local only) and `explore/crawl.ts` (nightly exploratory run, `ai-explore.yml`) — guard proof and AI exploration are not in the profile
- Edge-access secret goes through `apiClient` and a Vercel bypass cookie, never `extraHTTPHeaders` — a header would leak to third parties on redirects
- k6 runs nightly on n2a; there is no n1 (DEC-021)

## Spec & task requirements

- New or changed flows or endpoints get `ui/` or `api/` specs: `@regression`, plus `@smoke` for the critical path, plus `@readonly` only if they write nothing
- New pages or states get an axe scan; new protected endpoints get `401` and `403`/`404` checks
- Each abuse case in the spec's Security section gets an `@abuse` spec in `security/abuse/`, using the second synthetic account (`AUTOMATION_USER_B`) as the attacker
- New or changed hot endpoints get a `perf/` k6 script
- The deliverable names the environments where the specs must pass (local, then n2a after merge)

## Common issues

| Symptom                                                             | Cause                                                                 | Fix                                                                                                                                       |
| ------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `TLS`/certificate errors installing browsers                        | TLS-inspecting proxy                                                  | `$env:NODE_OPTIONS='--use-system-ca'; npx playwright install chromium` (never disable TLS verification)                                   |
| n2a runs get `403`                                                  | The runner isn't allowed through the environment's access restriction | Set `EDGE_ACCESS_HEADER` and `EDGE_ACCESS_TOKEN` in the `automation-{env}` environment                                                    |
| A preview deployment (`BASE_URL`) returns the platform's login page | Deployment protection blocks the runner                               | Set `EDGE_ACCESS_HEADER` to the platform's bypass header (for example `x-vercel-protection-bypass`) and `EDGE_ACCESS_TOKEN` to its secret |
| A prod run fails with "write blocked in read-only environment"      | A non-`@readonly` test, or a write in a `@readonly` test              | Fix the tag or the test; never relax the guard                                                                                            |
| `BASE_URL cannot override a read-only environment`                  | `BASE_URL` set together with `TARGET_ENV=prod`                        | Unset `BASE_URL`; production is tested only at its recorded URL                                                                           |
