# Technical Spec: Delivery Pipeline

## Web (`apps/web`)

- **`vercel.json`:**
  - headers for every path: HSTS, `nosniff`, `strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, COOP `same-origin`, `X-Frame-Options: DENY`
  - CSP `default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self' {faro-origin}; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`
  - `X-Robots-Tag: noindex, nofollow` on every host other than exactly `angelux.io` (a Vercel `missing` host condition with an anchored match, e.g. `^angelux\.io$`; `n2a.angelux.io` contains the string `angelux.io`, so an unanchored match would leave n2a indexable); the header test asserts `noindex` on `n2a.angelux.io`
  - Fonts are self-hosted by `2026-12-02-public-site-polish`, which runs before this spec; if it has not shipped when this spec runs, stop and ask
  - SPA fallback to `/index.html` excluding `/api/`, `/assets/`, `/version.json`, `/config.json`, and the static files of `2026-12-02-public-site-polish` (`/robots.txt`, `/sitemap.xml`, `/og-image.png`, `/apple-touch-icon.png`, `/favicon.svg`); the legal pages (`/privacidad`, `/terminos`, `/en/*`) fall back to `index.html`
  - When Faro ships, add its section to the privacy notice (`src/data/{es,en}/legal.ts`)
- **`/version.json`:** a Vite plugin emits `{ "version": process.env.VERSION ?? "local" }`.
- **Runtime config** (`src/app/runtimeConfig.ts` + `src/app/configDefaults.ts`):
  - **Shape:** `{ environment, faroUrl?, turnstileSiteKey?, features: { business, contactForm, agents } }`, validated with a schema (no auth or data modes: the backend is always real; DEC-016)
  - **Loading:** fetches `/config.json` once (3 s timeout); on 404, timeout, invalid JSON, or HTML it uses `configDefaults[import.meta.env.MODE]` without throwing
  - **Defaults by mode:**
    - `mock` (`dev:mock`, MSW serves `/api`): everything on
    - `development` (real local stack via `docker compose`): everything on
    - `test`: same as `mock`
    - `production`: everything off (fail closed)
  - The deploy writes `/config.json` per environment
- **Faro** (`@grafana/faro-web-sdk`): initialized only when `faroUrl` is set; `app: { name: 'web', version, environment }`; no session replay; URLs without query strings. `telemetry.ts` routes errors and Web Vitals to Faro.
- **Speed Insights:** `<SpeedInsights />` in `App`.
- **CSP test (e2e):** serve the built `index.html` with the `vercel.json` CSP via `page.route`, open the mobile sheet, and fail on any `securitypolicyviolation`. If Radix injects a `style` element and behavior breaks, `style-src 'unsafe-inline'` is allowed only through an ADR (task 1).
- **Tests:** `vercel.json` (headers, noindex rule, fallback exclusions), `runtimeConfig` (valid, 404, timeout, invalid, HTML; defaults per mode), telemetry routing, the version plugin. The e2e fixtures mock `/config.json` (`n2a`, business on).

## Infra & observability

- **`modules/observability`** (`grafana/grafana`, pinned):
  - a Faro app per env, whose URL becomes `FARO_COLLECTOR_URL`
  - synthetic checks of `/` and `/version.json` (prod 1 min, n2a 5 min with the bypass header)
  - an email contact point
  - alerts: availability burn rate 14.4×/1 h and 6×/6 h → page, 1×/3 d → ticket; JS error spike; each annotated with its runbook
- `GRAFANA_CLOUD_ACCESS_POLICY_TOKEN` is a sensitive HCP variable.
- **Runbooks:** `docs/runbooks/{availability-burn-rate,prod-readonly-failing,js-error-spike}.md`.

## Workflows (from `<agent-os plugin>/templates/workflows/`)

- **`deploy.yml`:**
  - `security` → `build`: web gate; `vercel pull` (n2a ids) + `VERSION=$GITHUB_SHA vercel build --prod`; `tar` `.vercel/output` → `web-{sha}.tgz`; `gh release create web-{sha}` (prerelease); build provenance; SPDX SBOM of `apps/web`
  - `infra-n2a` (HCP apply) → `deploy-n2a`: download, attestation verify, write `/config.json` from vars, `vercel deploy --prebuilt --prod`
  - `verify-n2a` (automation `@smoke|@regression`, expected version) → `dast-n2a` (ZAP with `x-vercel-protection-bypass`)
- **`promote.yml`:** prod only (target input removed): the same download, verify, config, and deploy, with infra apply first, and rollback per the template. The Vercel CLI is pinned.
- **`automation.yml`:** enable hourly prod (`@readonly`) and nightly n2a (`@smoke|@regression` + k6 `perf/*.js`). **`ai-explore.yml`:** enable nightly on n2a.

## Repository settings

- Environments `n2a` (no reviewers: deploys automatically from `main`), `prod` (reviewer nicanororlando; `main` only), and `automation-{env}` (no reviewers); variables and secrets per `delivery.md`.
- Protect `main`: PR only; required checks: component gates + `security / ...`; no force pushes.
- Ruleset on `main`: automatic Copilot code review on every PR, including new pushes (DEC-031). No required approvals (the agent acts with the developer's account and can't approve its own PRs).

## Security

- Tampered artifact → attestation verified before deploy.
- XSS → `script-src 'self'`.
- Clickjacking → `frame-ancestors`.
- Indexing of n2a → noindex + protection.

## Open questions (task 1)

1. Attestations on a private repository may need GitHub Enterprise Cloud; fallback: a `sha256` checksum verified before deploy.
2. Confirm that the n2a prebuilt output deploys unchanged to the prod project; otherwise ADR + build per project.
3. The exact Faro collector origin for `connect-src` (no wildcards).

## Instruction impact

- **Before:** ADR "CSP for the static site" (next DEC number).
- **After:** `delivery.md` (artifact, durations, ids, dashboards); `apps/web/CLAUDE.md` (`vercel.json`, runtime config); the roadmap.

## Follow-up from `2026-12-01-hero-whatsapp`

- With Faro, add a `trackEvent` API to `src/lib/telemetry.ts` for the guided form's steps and the WhatsApp link clicks, with no personal data (never the name, note, or message).
