# Playbook: Delivery (Environments, Promotion, Automation)

Read when setting up a project (`/agent-os:init`), building the delivery pipeline, adding configuration, secrets, or migrations, or writing automation. The project's filled-in version is `.agent-os/product/delivery.md`.

## Environments

`<app>` is the app slug chosen at init: lowercase letters and digits, for example `acme`. The UI and the API share one origin, with the API under `/api`, so no CORS is needed and the frontend needs no API URL per environment. URLs below use the default **subdomain** layout.

| Env | Purpose | Web | API | Data | Access | Deployed |
|---|---|---|---|---|---|---|
| **local** | Development | `http://localhost:<port>` | `/api` via the dev-server proxy | Local containers and seed scripts | Developer | By the developer |
| **n2a** | Integration, every merge | `https://n2a.<app>.com` | `https://n2a.<app>.com/api` | Synthetic, resettable | Team only, `noindex` | Automatically on `main` |
| **n1** | Pre-production / UAT (standard mode only) | `https://n1.<app>.com` | `https://n1.<app>.com/api` | Production-like, anonymized | Team and testers, `noindex` | After approval |
| **prod** | Production | `https://<app>.com` | `https://<app>.com/api` | Real | Public | After approval |

### Environment modes

| Mode | Environments | Pipeline | Use when |
|---|---|---|---|
| **solo** (default) | local, n2a, prod | `deploy-solo.yml`: build once → n2a (automatic) → `@smoke` → prod (approval) → `@readonly`. PaaS with git-push or CLI deploys and scale to zero; platform config files instead of Terraform; access protection from the platform | A solo developer or a small team, a tight budget, no production data yet |
| **lean** | local, n2a, prod | `deploy.yml` + `promote.yml` with Terraform, edge rules, ZAP, SBOM and provenance | A small team that owns cloud infrastructure, or compliance needs evidence from the pipeline |
| **standard** | local, n2a, n1, prod | As lean, plus n1 with UAT and anonymized data | Testers or customers who need a production-like UAT environment |

The mode is chosen at `/agent-os:init` and recorded in `.agent-os/agent-os.yml` (`environments`) and the delivery ADR. Read every n1 reference in playbooks, profiles, and templates this way in **solo** and **lean** modes: performance tests and full AI evals run on n2a, on demand or scheduled so they don't overlap other n2a runs; UAT happens on n2a; prod is promoted straight from n2a; the `n1` GitHub environments and the `envs/n1` infrastructure root don't exist.

**Solo mode defers** these until their trigger (record them in the roadmap's "Later (by trigger)"): the ZAP baseline after each deploy (first external users or a public API), k6 in the promotion path (a hot endpoint or a latency SLO), SBOM and build provenance (a customer or compliance asks), SLO burn-rate alerts and runbooks (first paying customer), Terraform (more than one cloud resource that the platform can't configure from a file), n1 (a tester or customer needs UAT). CI security scans (gitleaks, dependency and license scanning, CodeQL or Semgrep, Dependabot) run in every mode from day one: they're free and cost no tokens. The **weekly verification** jobs (below) run in every mode once n2a exists.

### Domain layout

- **Subdomains of the prod domain** (default): `n2a.<app>.com` (and `n1.<app>.com`); one domain to buy. Lower environments are **same-site** with prod, so: host-only `__Host-` cookies, an exact `Origin` allowlist per environment (prod never trusts a lower environment), separate identity tenants or apps, secrets, and data stores per environment, lower environments always behind access protection, and never real data outside prod
- **Separate domains:** `<app>n2a.com`, `<app>n1.com`, `<app>.com`, when full cookie and site isolation between environments is required
- **Per-PR previews** (optional, solo mode): the web platform's preview deployments (for example Vercel) point at the n2a API, are protected by the platform, and are never given prod credentials. A database branch per preview (for example Neon branching) is optional

### Contracts every environment meets

- **Same origin:** the host or CDN routes `/api/*` to the API (or BFF) and everything else to the web app. With several backends, the primary one owns `/api` (and `/api/health`); each other backend gets a prefix `/api/{name}/` (health at `/api/{name}/health`), routed longest-prefix-first at the edge and in the dev proxy. Locally, the dev server proxies `/api` (for example Vite `server.proxy`). On a web PaaS this is a rewrite (`vercel.json` `rewrites`, Cloudflare `_redirects`/Workers route), not a paid edge product
- **Build once:** one versioned artifact per component (tagged with the git SHA) is promoted unchanged. Environment-specific values come from the environment at deploy or run time, never from a rebuild. The web app reads public runtime settings from `/config.json` when it needs any
- **Non-production protection:** n2a and n1 send `X-Robots-Tag: noindex` and are restricted: the platform's deployment protection, SSO, or an IP allowlist for people, plus a secret request header (`EDGE_ACCESS_HEADER: EDGE_ACCESS_TOKEN`; on Vercel, the protection-bypass header) for automation. Production data never reaches a lower environment unless it's anonymized
- **Health contract:** the backend behind `/api` answers `GET /api/health` anonymously with `{ "status": "UP", "version": "<commit sha>" }` and nothing else. Static sites without a backend publish `/version.json` (`{ "version": "<commit sha>" }`). Automation checks the deployed version is the expected one
- **Polyrepo:** only the repository that owns `automation` holds `automation.yml`; the others trigger it remotely after each deploy (see the comment at the top of the workflow templates)

## Configuration & secrets

- GitHub Environments `n2a`, `n1` (standard), and `prod` hold per-environment **variables** (non-secret) and **secrets**. `n1` and `prod` require reviewers and deploy only from `main`. With an `infra` component, `plan-n2a`, `plan-n1`, and `plan-prod` hold only the read-only plan identity used by PR plans; `plan-n1` and `plan-prod` require reviewers. Cloud identities trust only their environment's OIDC subject
- Prefer OIDC federation to the cloud provider (`id-token: write`) over long-lived deploy keys; when a PaaS only offers tokens, scope them to one project and rotate them
- Automation secrets live in `automation-n2a`, `automation-n1`, and `automation-prod` (no reviewers, `main` only), so scheduled runs aren't blocked by deploy approvals (AI components add `ai-evals`): `AUTOMATION_USER` and `AUTOMATION_PASSWORD` (synthetic, least-privilege accounts), and for n2a/n1 `EDGE_ACCESS_HEADER` and `EDGE_ACCESS_TOKEN`
- Local: `.env.local` files are git-ignored; each component documents its variables in `.env.example` (names only, never values)
- `delivery.md` lists every variable and secret **by name** per environment. Values never appear in the repository

## Pipeline

Created from the plugin's `templates/workflows/` by the Phase 0 "Delivery pipeline" roadmap item:

```
solo:
deploy-solo.yml (push main)  security gates + build (gate per component, publish artifacts tagged <sha>)
                             → migrations + deploy n2a → automation @smoke
                             → [approval] migrations + deploy prod → automation @readonly
                             (workflow_dispatch with version=<sha>: prod rollback)

lean / standard:
deploy.yml  (push main)      security gates + build (gate per component, image scan, SBOM + provenance, publish <sha>)
                             → infra apply n2a → deploy n2a → automation @smoke|@regression (+ @security) + ZAP baseline
promote.yml (manual)         version=<sha> verified on n2a → [approval] infra + deploy n1 → automation → k6
                             → target=prod: [approval] deploy prod → automation @readonly
```

- **Build once:** artifacts are published to durable storage (registry, package feed, or release asset) under the commit SHA. Deploys fetch that version and never rebuild. Workflow-run artifacts are not used for promotion
- **Separate stages:** a pending prod approval never blocks n2a deploys of later commits (separate `concurrency` groups)
- **Gates:** n2a deploys only after the security workflow passes for that SHA; prod requires a successful n2a verification of the same version; a failed stage stops promotion
- **Infrastructure** (lean/standard, `hosting.md`) is applied by the pipeline before the app, with the same approvals
- **Migrations** run before the app deploys and are backward compatible (expand, migrate, contract; `data.md`), so the previous version keeps working during rollout and rollback
- **Rollback:** redeploy a previously verified `version` to the target environment (solo: `deploy-solo.yml` dispatch; lean/standard: `promote.yml` with `rollback: true`), verified with `@smoke`. The workflow refuses a version that never reached that environment through the pipeline from `main`. n2a is rolled forward with a revert commit. A destructive migration is never rolled back by redeploying: restore per `data.md`
- **Repository settings** (once, during the delivery pipeline spec): protect `main` (merges via PR, required checks: every `<component> gate`, the `security / ...` jobs, and `pr-policy`; no force pushes; no bypass, so admins follow the same checks); allow auto-merge; set the variable `PR_OWNER_LOGIN`; create the environments of the mode with reviewers on prod (and n1), the `automation-*` environments, and with `infra` the `plan-*` environments (reviewers on `plan-prod` and `plan-n1`)

## Merge policy

Pull requests merge by themselves unless they are sensitive. `/agent-os:execute` opens each spec's pull request and enables auto-merge (`gh pr merge --auto --squash`); `pr-policy.yml` is a required check that decides:

| Pull request | Rule | Result |
|---|---|---|
| Ordinary (features, docs, tests, refactors) | Passes | Merges when the gates, the security jobs, and `pr-policy` pass |
| Sensitive: `fix` or `revert` title, "security" in the title, a `security` or `fix` label, a `fix/`, `hotfix/`, or `security/` branch, or a file under CI, `.claude/`, `CLAUDE.md`, infrastructure, migrations, auth, the security doc, the automation guards, or the ZAP rules (`SENSITIVE_PATHS` in the workflow) | Labeled `needs-owner-review`; fails until the owner (`PR_OWNER_LOGIN`) adds `owner-approved` | The owner reviews, adds the label, and auto-merge completes |

- A new commit removes `owner-approved`: approval covers the commits that were reviewed
- Agents never approve, never add `owner-approved`, never merge directly, and never use `--admin`: the guard hook blocks it locally, and the required check blocks it on GitHub
- Fix pull requests from the weekly cloud tasks are always sensitive (`fix` titles), so every fix waits for the owner

## Weekly verification

Three separate families, each its own workflow, scheduled so they never load n2a at the same time. Deploy-triggered checks stay in the deploy workflows; these are the weekly sweep. A failed run opens or updates one issue per family; two weekly Claude Code cloud tasks (created with `/schedule` from `templates/scheduled/`) turn the issues into fix pull requests for the owner to review.

| Family | Workflow | When (UTC) | What runs | Against | Fixed by |
|---|---|---|---|---|---|
| Functional | `functional.yml` | Sunday 02:00 | Full Playwright suite: login, every use case and endpoint (`@smoke`, `@regression`) | n2a (+ n1); prod `@readonly` | `weekly-fixes.md`, issue label `regression` |
| Performance | `performance.yml` | Sunday 04:00 | Every k6 script with many concurrent users, each with its own synthetic account (`PERF_USERS`) | n2a (n1 in standard); never prod | `weekly-fixes.md`, label `performance` |
| Security, static | `security.yml` | Every push and PR, Monday 06:00 | Secrets, dependencies, licenses, SAST, IaC | The code | Dependabot, `weekly-security.md` |
| Security, attack | `security-dast.yml` | Sunday 06:00 | `@abuse` tests, ZAP active API and full scans, nuclei | n2a only | `weekly-security.md`, label `security` |
| Security, review | `weekly-security.md` (cloud task) | Monday 08:00 | Reads the week's results and alerts, reviews the week's commits against the threat model, fixes Critical and High | The code | Itself (fix PRs, owner review) |

The weekly families are a Phase 0 roadmap item ("Weekly verification"), chosen at `/agent-os:init`. Accounts: `AUTOMATION_USER_B` (the attacker in `@abuse` tests) and the `PERF_USERS` pool are synthetic accounts created by the seed scripts, in the `automation-n2a` environment only.

## Automation per environment

The `automation` component (profile `automation-playwright`) runs one Playwright suite against any environment, selected by `TARGET_ENV` (or `BASE_URL` for a preview deployment):

| Env | When | Tags run | Creates data |
|---|---|---|---|
| local | By developers, before committing flow changes (web in real-API mode) | All | Yes (local) |
| n2a | After every deploy | solo: `@smoke`; lean/standard: `@smoke`, `@regression` | Yes: synthetic data, cleaned up |
| n1 | After promotion and nightly | `@smoke`, `@regression` | Yes: synthetic data, cleaned up |
| prod | After promotion (and hourly in lean/standard) | `@readonly` only | **Never** |

- `@smoke`: fast critical-path checks (health, version, main pages, login)
- `@regression`: full functional coverage of flows and endpoints (in solo mode, run on demand against n2a or locally)
- `@readonly`: safe in production (GET only, synthetic account, no writes). Production safety is enforced in code (filter, fixture, and traffic guard); see the automation profile
- `@security`: header and cookie checks, always also tagged `@smoke @readonly`, so they run in every environment
- Component-level tests (unit, integration, mocked e2e) stay in each component and run in its pre-merge gate

## Output: `.agent-os/product/delivery.md`

```markdown
# Delivery

> App slug: [app] · Mode: [solo | lean | standard] · Domains: [subdomains | domains] · Pipelines: [deploy-solo.yml | deploy.yml + promote.yml] · Decided: DEC-[NNN]

| Env | Web | API | Hosting target | Access | Promotion |
|---|---|---|---|---|---|
| local | http://localhost:[port] | /api (dev proxy) | Developer machine | Developer | — |
| n2a | https://n2a.[app].com | https://n2a.[app].com/api | [hosting or "undecided"] | [protection], noindex | Automatic on main |
| n1 (standard) | https://n1.[app].com | https://n1.[app].com/api | [...] | [protection], noindex | Approval by [reviewers] |
| prod | https://[app].com | https://[app].com/api | [...] | Public | Approval by [reviewers] |

## Data

[Store and provider per environment, backups and PITR window, restore drill cadence, migration command (`data.md`)]

## Variables & secrets (names only)

| Name | Kind | Used by | local | n2a | n1 | prod |
|---|---|---|---|---|---|---|

## Automation

[Accounts per environment (names only), schedules, owners of failures]

## Observability & performance

[Backend, dashboards, SLOs (defaults: 99.9% availability, p95 < 500 ms), alert routing and owner, k6 thresholds per hot endpoint (lean/standard)]

## Cost estimate (`hosting.md` › Cost per stage)

| Stage | Monthly estimate | Dominant cost |
|---|---|---|
| Building (n2a only) | | |
| Go-live | | |
| First customers | | |

## Later (by trigger)

| Capability | Trigger |
|---|---|

## Prod go-live (only with a backend-later start; `hosting.md`)

[Trigger (the first real data); the checklist: identity tenant, prod data store with backups verified, enable the backend jobs, runtime flags, bootstrap admin, read-only automation, rollback and restore check, legal notices]

## Progressive scaling

| Resource | Start | Trigger | Next step |
|---|---|---|---|

## Rollback

[Procedure; who may approve]
```
