# CLAUDE.md

<!-- agent-os:managed:begin status -->
> **Status: INITIALIZED** (2026-11-27; plan revised 2026-11-29 with the owner's business plan; migrated to Agent OS 2 for Claude Code on 2026-12-02) · static public site + private SPA area, gateway (BFF) + modular business service + AI engine on Azure · single repo · lean mode. Use `/agent-os:sync` to add components or evolve the architecture.
<!-- agent-os:managed:end status -->

## Project

<!-- agent-os:managed:begin overview -->
**Purpose:** Angelux, one application on one domain with two areas:
- the **public website** (premium marketing site for SMBs, startups, and modernizing companies: "Hacemos simple lo complejo."), open to everyone
- **Angelux Business** (`/business/*`), a private operations hub for invited users: notes and idea maps, tasks, administration (contacts, invoices, expenses, payments, budgets, blue-dollar rate, dashboard), marketing, sales, configured per business type by templates, and a **team of AI agents** (a leader plus subagents per area)

Users are in Argentina (ARS/USD, `es-AR`). The UI is in Spanish (default) and English, light and dark; code and data models are always in English (DEC-017, DEC-018).

**Architecture:**
- `apps/web` (Vercel) holds both areas and calls only `/api/*`
- `apps/gateway` (Java WebFlux BFF on Azure Container Apps) handles Entra External ID sign-in (hosted pages), cookie sessions, and forwarding
- `services/business-svc` (.NET modular monolith) and `services/ai-engine` (Python LangGraph) are internal, both backed by MongoDB Atlas
- `packages/contracts/` holds the OpenAPI documents and shared fixtures (permissions, metrics)

Built end to end from the start (no mock phase, DEC-016). Agents follow the identity, tool-class, and limit rules in `.agent-os/product/security.md` §5. Source of truth: `.agent-os/product/architecture.md`. Execution order of specs: `.agent-os/product/roadmap.md`.

**Environment mode:** lean (local, n2a, prod; Terraform in `infra`, `deploy.yml` + `promote.yml`).

**Repository:** https://github.com/nicanororlando/angelux.git

**Reference implementation:** `.github/replicate/project-snapshot.md` holds the original public app (at the repository root, branded NOVAIR, with MUI). The `web` skeleton spec rebuilt it in `apps/web` as Angelux with shadcn/ui; read the snapshot only when a spec task cites it.
<!-- agent-os:managed:end overview -->

## Components

<!-- agent-os:managed:begin components -->
| Component | Path | Kind | Stack profile |
|---|---|---|---|
| web | `apps/web` | frontend | `web-react` |
| automation | `automation` | automation | `automation-playwright` |
| infra | `infra` | infra | `infra-terraform` |
| gateway | `apps/gateway` | bff | `java-remote` |
| business-svc | `services/business-svc` | service | `net-services` (MongoDB) |
| ai-engine | `services/ai-engine` | ai | `ai-python-langgraph` (Atlas Vector Search) |
<!-- agent-os:managed:end components -->

Each component has its own `CLAUDE.md` in its folder (loaded when you work there) and path-scoped rules in `.claude/rules/{component}-*.md`. Read a component's `CLAUDE.md` before planning or reviewing work on it.

## Commands

<!-- agent-os:managed:begin commands -->
### web (web-react), from `apps/web`

```bash
npm run lint && npm run typecheck && npm run format:check && npm test && npm run build && npm run test:e2e
```

### automation (automation-playwright), from `automation`

```bash
npm run lint && npm run typecheck && npm run format:check && npx playwright test --list
npx playwright test --project=guards   # local only: proves the read-only guards
```

### infra (infra-terraform), from `infra`

After the skeleton spec (`2026-11-27-infra-skeleton`):

```bash
terraform fmt -check -recursive && tflint --recursive && terraform -chdir=envs/n2a init -backend=false && terraform -chdir=envs/n2a validate && terraform -chdir=envs/prod init -backend=false && terraform -chdir=envs/prod validate && trivy config --severity HIGH,CRITICAL --exit-code 1 .
```

### gateway (java-remote), from `apps/gateway`

After the skeleton spec (`2026-11-27-gateway-skeleton`):

```bash
./gradlew build && ./gradlew checkstyleMain pmdMain spotbugsMain
```

### business-svc (net-services), from `services/business-svc`

After the skeleton spec (`2026-11-27-business-svc-skeleton`):

```bash
dotnet build -warnaserror && dotnet test && dotnet format --verify-no-changes
```

### ai-engine (ai-python-langgraph), from `services/ai-engine`

After the skeleton spec (`2026-11-29-ai-engine-skeleton`):

```bash
uv sync --locked && uv run ruff check . && uv run ruff format --check . && uv run pyright && uv run pytest --cov=ai_engine --cov-fail-under=80
```
<!-- agent-os:managed:end commands -->

## Environments

<!-- agent-os:managed:begin environments -->
| Env | Web | API | Deployed |
|---|---|---|---|
| local | http://localhost:5173 | `/api` via the Vite dev proxy → gateway on http://localhost:8080 (compose: business-svc, ai-engine, MongoDB; `npm run dev:mock` uses MSW) | By the developer |
| n2a (pruebas) | https://n2a.angelux.io | https://n2a.angelux.io/api → Vercel middleware → gateway (Azure Container Apps) | `deploy.yml`, automatically on `main` |
| prod | https://angelux.io | https://angelux.io/api, from the prod backend go-live (until then the public site only; DEC-027) | `promote.yml`, after approval |

Three environments (DEC-021); infrastructure starts at the lowest tiers and scales by the triggers in `delivery.md` (DEC-027). Domains are provisional until bought (DEC-008). Details: `.agent-os/product/delivery.md`.
<!-- agent-os:managed:end environments -->

## Project rules

<!-- agent-os:managed:begin critical-rules -->
- Two areas, one app: the public site is for everyone; Angelux Business (`/business/*`) requires an Entra session (through the gateway) and organization membership. Public code never imports `src/business` (DEC-010, DEC-020)
- Sign-up is invite-only until Stage 9; no payments, subscriptions, plans, or self-service sign-up before their ADR (DEC-009, DEC-020)
- Every business record carries `organizationId`; authorization uses permissions per area (`{area}:read|write|delete`, DEC-026) through `can()` (web), `IOrganizationAccess` and policies (business-svc), and the verified `UserContext` (ai-engine). Metrics are computed on the server from records, never hard-coded (DEC-013, DEC-019)
- AI agents act only with the signed-in user's identity and organization; each subagent has a closed tool list; destructive, financial, and external actions need human confirmation; external sends without per-message confirmation only under DEC-033 (owner-approved templates triggered by deterministic rules; never LLM-generated text); limits and budgets per `security.md` §5. AI output is untrusted content (DEC-022)
- Angelux staff never have standing access to client data: they enter an organization only through a support session backed by the `OWNER`'s active grant, with sensitive endpoints denied by default (every organization endpoint declares its support access; DEC-025)
- Money is `ARS`/`USD` with the day's blue-dollar rate stored on each record; dates are UTC on the wire and shown in the organization's time zone (DEC-017)
- UI copy in Spanish (default, voseo) and English, light and dark themes; code, identifiers, enums, and data models always in English (DEC-018)
- Every business module follows the module contract in `architecture.md` (permission area, export/purge lifecycle, support access per endpoint, outbox events, lazy web chunk, optional subagent; DEC-026)
- Don't introduce a service, database, or infrastructure the current spec doesn't need; when one is introduced, the spec states the problem it solves
- Never fabricate testimonials, client logos, metrics, or completed projects; use cases are labeled as illustrative (DEC-007)
- The brand is **Angelux** everywhere, including code rebuilt from the NOVAIR-branded snapshot (DEC-008)
- The domain `angelux.io` (n2a at `n2a.angelux.io`) is provisional until bought; keep them in configuration, never scattered in code
- Environment changes (Vercel, Azure, Atlas, Entra, variables) happen only through `infra` and the pipeline, never in a portal or dashboard
- **Pull requests and merges (DEC-034, replaces DEC-031):** `main` is protected; every change reaches it through a PR. Ordinary PRs merge by themselves (auto-merge); fixes, security work, CI, infrastructure, migrations, auth, and agent configuration wait for the owner's `owner-approved` label (`.agent-os/playbooks/delivery.md` › Merge policy). Until `pr-policy.yml` is a required check (roadmap, Stage 0), PRs are opened without auto-merge and the owner merges them. The agent never approves, merges, adds `owner-approved`, bypasses checks or branch protection, deletes branches, or promotes to prod
<!-- agent-os:managed:end critical-rules -->

## Core rules

Apply to every component; a component's files add stack detail and may be stricter, never weaker.

**Changing code**
- Smallest change that completes the task. No unrelated refactors, renames, or reformatting unless asked; mention problems you notice instead. A bug fix touches the bug and its immediate cause
- Follow the existing pattern of the same feature. Search for existing code, types, and helpers before writing new ones. Across modules or services share contracts, never business logic
- Check installed versions in the component's manifest before using a library API

**Architecture**
- `.agent-os/product/architecture.md` is the source of truth. Code goes in the component and module that owns the capability; never import another module's internals or touch another module's data
- HTTP APIs follow `.agent-os/playbooks/architecture/api-conventions.md`; published contracts change additively or by version
- A new component, module, data store, technology, environment, or communication path needs an approved ADR in `.agent-os/product/decisions.md`

**Reliability and security**
- Handle every async failure; never fire and forget or swallow errors. Remote calls have timeouts; retry only idempotent operations
- UTC and ISO 8601 on the wire; "now" from an injectable clock
- Default deny: authenticate every endpoint except an explicit allowlist, and authorize every resource access (owner or tenant). Identity comes only from the validated token
- Validate input at trust boundaries; parameterize queries; never build queries, commands, paths, URLs, or HTML from raw input
- No secrets in code, config, tests, logs, or docs. Structured logs with a correlation id, never personal data or tokens. Clients get generic errors
- New dependencies: maintained, license-compatible, no known high or critical vulnerabilities; commit lockfiles

**Tests**
New or changed behavior gets tests first: success, error paths, edge cases. Coverage 80% floor, 90% on changed lines. Unit and integration tests never call real third-party services or shared databases; no sleeps or wall-clock time.

**Push back** when a request breaks these rules, a component's rules, or `architecture.md`: explain why and propose the compliant alternative. The developer decides once the tradeoff is clear.

## Workflow

- **Gate:** before every commit, run the gate of every component the change touches (Commands above). Never commit failing tests or lint/type errors; report failures that were already there
- **Git:** one branch per spec (spec folder name without its date). Conventional Commits `{type}[({component})]: {description}`, one commit per completed parent task, pushed right after. Never force-push or rewrite history unless asked
- **Pull requests:** `/agent-os:execute` opens one per spec; merges follow DEC-034 (Project rules). Never approve, merge directly, or add `owner-approved`
- **Specs** (`.agent-os/specs/`) are local, git-ignored working files sized by `/agent-os:feature` (small: none; medium: `tasks.md`; full: `spec.md` + `tasks.md`). Never commit them; finished ones are deleted
- **Product docs** (`.agent-os/product/`: mission, tech stack, architecture, delivery, security, roadmap, decisions, ideas) belong to the developer: never change them without asking first, even when a task needs it. Explain the problem and the proposed change, then wait
- **Delivery:** only through the pipeline (`.agent-os/product/delivery.md`). Never deploy or change environment config or secrets by hand
- **Instructions are code:** when a change adds or removes a component, command, data store, CI workflow, environment, or recurring issue, propose the update via `/agent-os:sync`. Never weaken a rule to make a change pass

## Model routing

The main session (Opus) plans, decides, reviews, and commits. Delegate with the user-level agents:
- `explorer` (Haiku): find and summarize code before planning
- `architect` (Opus): design non-trivial features and write specs
- `coder` (Sonnet): parent tasks marked `[coder]` in `tasks.md`, with a complete brief
- Opus writes tasks marked `[opus]` (auth, authorization, money, migrations, agents and their tools, concurrency, cross-cutting changes) and any task the `coder` failed once

## Read on demand

| Need | File |
|---|---|
| Product: mission, tech stack, architecture, delivery, security, roadmap, decisions, ideas | `.agent-os/product/` |
| Architecture styles, API conventions | `.agent-os/playbooks/architecture/` |
| Data stores, migrations, backups | `.agent-os/playbooks/data.md` |
| Environments, pipeline, automation | `.agent-os/playbooks/delivery.md` |
| Hosting, IaC, costs | `.agent-os/playbooks/hosting.md` |
| Security checklist | `.agent-os/playbooks/security.md` |
| Tests, observability, AI | `.agent-os/playbooks/testing.md`, `observability.md`, `ai.md` |
| Stack code patterns | `.agent-os/stacks/{component}/patterns.md` |
| Reviewing a diff | `.agent-os/playbooks/review.md` |

## Workflows

`/agent-os:init` · `/agent-os:next` (next roadmap item) · `/agent-os:feature "{feature}"` (spec + execute; `"what's next?"` takes the next roadmap item) · `/agent-os:spec` · `/agent-os:execute` · `/agent-os:advisor` · `/agent-os:security-review` · `/agent-os:sync`

## Common issues

<!-- agent-os:managed:begin common-issues -->
None project-wide yet. Component issues are in each component's `CLAUDE.md`.
<!-- agent-os:managed:end common-issues -->
