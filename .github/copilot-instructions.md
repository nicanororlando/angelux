# Copilot Instructions

<!-- agent-os:managed:begin status -->
> **Status: INITIALIZED** (2026-11-27; plan revised 2026-11-29 with the owner's business plan) · static public site + private SPA area, gateway (BFF) + modular business service + AI engine on Azure · single repo. Use `/agent sync-instructions` to add components or evolve the architecture.
<!-- agent-os:managed:end status -->

<!-- agent-os:managed:begin bootstrap -->
<!-- agent-os:managed:end bootstrap -->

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

Built end to end from the start (no mock phase, DEC-016). Agents follow the identity, tool-class, and limit rules in `.agent-os/product/security.md` §5. Source of truth: `.agent-os/product/architecture.md`. Execution order of specs: `.agent-os/product/roadmap.md`.

**Repository:** https://github.com/nicanororlando/angelux.git

**Reference implementation:** `.github/replicate/project-snapshot.md` holds the original public app (at the repository root, branded NOVAIR, with MUI). The `web` skeleton spec rebuilds it in `apps/web` as Angelux with shadcn/ui; read the snapshot only when a spec task cites it.
<!-- agent-os:managed:end overview -->

## Components

<!-- agent-os:managed:begin components -->
| Component | Path | Kind | Stack profile |
|---|---|---|---|
| web | `apps/web` | frontend | `web-react` |
| automation | `automation` | automation | `automation-playwright` |
| infra | `infra` | infra | `infra-terraform` |
| gateway | `apps/gateway` | bff | `java-remote` |
| business-svc | `services/business-svc` | service | `net-services` |
| ai-engine | `services/ai-engine` | ai | `ai-python-langgraph` |
<!-- agent-os:managed:end components -->

Each component lives in its own folder, and its rules are in `.github/instructions/<component>.*.instructions.md`, auto-applied under its path. Before planning or reviewing work on a component, read its `<component>.overview.instructions.md`.

## Environments

<!-- agent-os:managed:begin environments -->
| Env | Web | API | Deployed |
|---|---|---|---|
| local | http://localhost:5173 | `/api` via the Vite dev proxy → gateway on http://localhost:8080 (compose: business-svc, ai-engine, MongoDB; `npm run dev:mock` uses MSW) | By the developer |
| n2a (pruebas) | https://n2a.angelux.io | https://n2a.angelux.io/api → Vercel middleware → gateway (Azure Container Apps) | `deploy.yml`, automatically on `main` |
| prod | https://angelux.io | https://angelux.io/api, from the prod backend go-live (until then the public site only; DEC-027) | `promote.yml`, after approval |

Three environments (DEC-021); infrastructure starts at the lowest tiers and scales by the triggers in `delivery.md` (DEC-027). Domains are provisional until bought (DEC-008). Details: `.agent-os/product/delivery.md`.
<!-- agent-os:managed:end environments -->

## Build & Validation

<!-- agent-os:managed:begin commands -->
### web (web-react), from `apps/web`:

After the skeleton spec (`2026-11-27-web-skeleton`):

```bash
npm run lint && npm run typecheck && npm run format:check && npm test && npm run build && npm run test:e2e
```

### automation (automation-playwright), from `automation`:

After the skeleton spec (`2026-11-27-automation-skeleton`):

```bash
npm run lint && npm run typecheck && npm run format:check && npx playwright test --list
```

### infra (infra-terraform), from `infra`:

After the skeleton spec (`2026-11-27-infra-skeleton`):

```bash
terraform fmt -check -recursive && tflint --recursive && terraform -chdir=envs/n2a init -backend=false && terraform -chdir=envs/n2a validate && trivy config --severity HIGH,CRITICAL --exit-code 1 .
```

### gateway (java-remote), from `apps/gateway`:

After the skeleton spec (`2026-11-27-gateway-skeleton`):

```bash
./gradlew build && ./gradlew checkstyleMain pmdMain spotbugsMain
```

### business-svc (net-services), from `services/business-svc`:

After the skeleton spec (`2026-11-27-business-svc-skeleton`):

```bash
dotnet build -warnaserror && dotnet test && dotnet format --verify-no-changes
```

### ai-engine (ai-python-langgraph), from `services/ai-engine`:

After the skeleton spec (`2026-11-29-ai-engine-skeleton`):

```bash
uv sync --locked && uv run ruff check . && uv run ruff format --check . && uv run pyright && uv run pytest --cov=ai_engine --cov-fail-under=80
```
<!-- agent-os:managed:end commands -->

## Project Rules

<!-- agent-os:managed:begin critical-rules -->
- Two areas, one app: the public site is for everyone; Angelux Business (`/business/*`) requires an Entra session (through the gateway) and organization membership. Public code never imports `src/business` (DEC-010, DEC-020)
- Sign-up is invite-only until Stage 9; no payments, subscriptions, plans, or self-service sign-up before their ADR (DEC-009, DEC-020)
- Every business record carries `organizationId`; authorization uses permissions per area (`{area}:read|write|delete`, DEC-026) through `can()` (web), `IOrganizationAccess` and policies (business-svc), and the verified `UserContext` (ai-engine). Metrics are computed on the server from records, never hard-coded (DEC-013, DEC-019)
- AI agents act only with the signed-in user's identity and organization; each subagent has a closed tool list; destructive, financial, and external actions need human confirmation; limits and budgets per `security.md` §5. AI output is untrusted content (DEC-022)
- Angelux staff never have standing access to client data: they enter an organization only through a support session backed by the `OWNER`'s active grant, with sensitive endpoints denied by default (every organization endpoint declares its support access; DEC-025)
- Money is `ARS`/`USD` with the day's blue-dollar rate stored on each record; dates are UTC on the wire and shown in the organization's time zone (DEC-017)
- UI copy in Spanish (default, voseo) and English, light and dark themes; code, identifiers, enums, and data models always in English (DEC-018)
- Every business module follows the module contract in `architecture.md` (permission area, export/purge lifecycle, support access per endpoint, outbox events, lazy web chunk, optional subagent; DEC-026)
- Don't introduce a service, database, or infrastructure the current spec doesn't need; when one is introduced, the spec states the problem it solves
- Never fabricate testimonials, client logos, metrics, or completed projects; use cases are labeled as illustrative (DEC-007)
- The brand is **Angelux** everywhere, including code rebuilt from the NOVAIR-branded snapshot (DEC-008)
- The domain `angelux.io` (n2a at `n2a.angelux.io`) is provisional until bought; keep them in configuration, never scattered in code
- Environment changes (Vercel, Azure, Atlas, Entra, variables) happen only through `infra` and the pipeline, never in a portal or dashboard
<!-- agent-os:managed:end critical-rules -->

Always: LF line endings · no secrets anywhere · no AI attribution · Conventional Commits, pushed after each parent task.

## Structure

<!-- agent-os:managed:begin structure -->
```
apps/web/               web: React + Vite SPA: public site and the private Angelux Business area (src/business), e2e/, vercel.json + middleware
apps/gateway/           gateway: Java WebFlux BFF (Entra OIDC, sessions, forwarding)
services/business-svc/  business-svc: .NET modular monolith + MongoDB
services/ai-engine/     ai-engine: Python LangGraph agents (leader + subagents), evals/
packages/contracts/     OpenAPI documents and shared fixtures (permissions, metrics)
automation/             automation: Playwright suite for every environment (ui/, api/, security/, perf/)
infra/                  infra: Terraform for Vercel, Azure, Atlas, Grafana Cloud (modules/, envs/n2a|prod/)
.github/                Agent OS: instructions (auto), playbooks + stacks + templates (on demand), agents, prompts, replicate/ (reference snapshot)
.agent-os/              product/ docs (incl. security.md) and specs/
```
<!-- agent-os:managed:end structure -->

## Read On Demand

| Need | File |
|---|---|
| Architecture styles and the decision guide | `.github/playbooks/architecture/` |
| HTTP contract (envelope, errors, pagination) | `.github/playbooks/architecture/api-conventions.md` |
| Environments, promotion, automation per environment | `.github/playbooks/delivery.md` |
| Security checklist (OWASP, LLM/agentic), CI security gates | `.github/playbooks/security.md` |
| Test layers, coverage, contracts, performance, test data | `.github/playbooks/testing.md` |
| Logs, traces, metrics, SLOs, alerts | `.github/playbooks/observability.md` |
| Hosting options, infrastructure as code | `.github/playbooks/hosting.md` |
| LLM, RAG, agents (patterns, evals, cost) | `.github/playbooks/ai.md` |
| Updating these instructions | `.github/playbooks/self-maintenance.md` |
| Stack profiles and activation | `.github/stacks/README.md` |
| Product: mission, tech stack, architecture, delivery, roadmap, decisions, ideas | `.agent-os/product/` |

## Workflows

| CLI `/agent …` | VS Code | Purpose |
|---|---|---|
| `project-init` | `/init-project` | Discovery, architecture decision, stacks, environments, product docs, instruction setup |
| `spec-and-execute` | `/create-spec` + `/execute-tasks` | Plan a feature, then build it with TDD, committing and pushing each parent task |
| `spec-create` / `tasks-execute` | `/create-spec` / `/execute-tasks` | The same flow in two steps |
| `product-advisor` | `/product-advisor` | Research and propose business and system ideas; approved ones go into the roadmap |
| `security-review` | `/security-review` | OWASP-based review of a component, spec, branch, or environment |
| `sync-instructions` | `/sync-instructions` | Fix instruction drift, add components, evolve the architecture |
| `upgrade-framework` | `/upgrade-framework` | Move this project to a newer framework version (`.github/agent-os.yml`) |

## Common Issues

<!-- agent-os:managed:begin common-issues -->
None project-wide yet. Component issues are in each `{component}.overview.instructions.md`.
<!-- agent-os:managed:end common-issues -->

Trust these instructions. Search further only if something is missing or wrong, and then propose a fix through `sync-instructions`.
