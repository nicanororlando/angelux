# Architecture

> Style: SPA (public + private areas) + **BFF gateway** in front of a **modular business service** and an **AI engine** (microservices + BFF, minimal set)
> Repo layout: single repo · Automation owner: this repo
> Decided: 2026-11-29 (DEC-010 revised, DEC-016, DEC-021, DEC-022, DEC-024)

## Why this style

- One app, one domain, two areas (DEC-009): public site and Angelux Business share identity and components in `apps/web`
- Real backend from the start, each module built end to end (DEC-016): no mock phase to rebuild later; the voice ideas agent needs a backend and realtime early
- The brief mandates a Java gateway, a C# business service, and a Python AI engine with MongoDB; one team keeps the C# side as one modular service
- The gateway keeps tokens out of the browser (OIDC + server-side session) and is the single same-origin `/api`

## Components

| Component | Path | Kind | Stack profile | Owns data | Talks to |
|---|---|---|---|---|---|
| web | `apps/web` | frontend | `web-react` | none | `/api` → gateway |
| gateway | `apps/gateway` | bff | `java-remote` | sessions only (MongoDB `gateway`, technical data; DEC-020) | Entra External ID, business-svc, ai-engine |
| business-svc | `services/business-svc` | service | `net-services` | MongoDB `business`: organizations, memberships, templates, inquiries, notes, canvases, tasks, contacts, invoices, expenses, payments, categories, budgets, exchange rates, campaigns, sales; Blob Storage (receipts) | Blob Storage, exchange-rate API |
| ai-engine | `services/ai-engine` | ai-service | `ai-python-langgraph` | MongoDB `ai`: conversations, agent state (checkpoints), action log, usage/costs, vectors | Azure AI Foundry (Ollama locally), business-svc (tools, with the user's token) |
| automation | `automation` | automation | `automation-playwright` | none | all, per environment |
| infra | `infra` | infra | `infra-terraform` | Terraform state | Vercel, Azure, Atlas, Grafana |

## Areas inside `web`

| Area | Routes | Access |
|---|---|---|
| Public site | `/` (es), `/en/` (en) | Everyone |
| Angelux Business | `/business/*` | Signed in + organization member (lazy chunk; enabled by `/config.json` `features.business`) |

Public code never imports `src/business` (lint rule).

## Boundaries & communication

- **Edge:** Vercel serves web; Routing Middleware rewrites `/api/*` to the gateway on Azure Container Apps and adds `X-Origin-Verify`; the gateway rejects requests without it
- **gateway:**
  - OIDC authorization-code flow with Entra External ID (hosted, Angelux-branded pages); server-side session (Spring Session, MongoDB), HttpOnly cookie, CSRF header + Origin check
  - forwards the user's access token to business-svc and ai-engine; streams agent responses (SSE) and realtime map updates
- **business-svc:** validates tokens itself, enforces membership + role on every request (`organizationId` filter on every query); modules communicate only through `Public/` interfaces
- **ai-engine:**
  - leader + subagents (LangGraph supervisor); tools call business-svc **with the user's token**, so agents never exceed the user's permissions
  - never touches business-svc's database
- **Contracts:** `api-conventions.md`; OpenAPI in `packages/contracts/`; shared fixtures (permissions, metrics, validation cases)

## Data ownership & tenancy

- Every business record carries `organizationId`; users belong to organizations through memberships with roles `OWNER ADMIN MEMBER VIEWER` (DEC-013) and permissions per area (`{area}:read|write|delete`, role defaults plus per-organization overrides; DEC-026). An organization has a profile and a template (modules, contact kinds, stages, custom fields; DEC-019) and entitlements (future plans; nothing assumed)
- **Internal mode (DEC-025):** Angelux staff have platform roles (Entra app roles), not memberships; they enter an organization only through a support session backed by the `OWNER`'s grant; the gateway adds `X-Support-Session-Id` and business-svc resolves effective permissions (role × grant scope, sensitive endpoints denied); agents are off in support sessions
- Identity (email, password, verification, MFA) is owned by Entra External ID; business-svc stores the subject id and the profile fields it needs
- Agents' memory and vectors are per organization (and per user for conversations), filtered inside every query
- Structured business data is reached through APIs and tools, never copied into RAG

## Module contract (DEC-026)

Every business module, now or later (for example people and hiring), provides:

| Part | Where |
|---|---|
| A permission area (`{area}:read`, `{area}:write`, `{area}:delete`) and its role defaults | `permissions.json` |
| `Public/` interface; no access to other modules' internals | business-svc |
| Lifecycle: export, purge, retention | `IModuleLifecycle` |
| Support access per endpoint (default deny) | `.SupportAccess(...)` (DEC-025) |
| Reactions to other modules through domain events in the outbox | `Infrastructure/Outbox` |
| Navigation entry, lazy route chunk within the bundle budget | web |
| Optional subagent with a closed tool list, offered only when the module is enabled and the user can read its area; evals | ai-engine |

Architecture tests fail when a module misses a part.

## Capacity assumptions (DEC-026)

- **Sized for:** 100-500 organizations (about 1,500 users, 150 concurrent at peak): 10-30 API requests per second, a few GB of data per year, 100-300 open SSE connections. That fits in 1-3 replicas per app with Atlas M20/M30. Prod starts smaller (Atlas M10 with autoscaling, 1-3 replicas) and steps up by the triggers in `delivery.md` (DEC-027).
- **Watch:** AI cost and provider quota (the main cost), the SSE scale rules, and latency (the app region).
- **Verified by:** the capacity test on n2a (spec 22), on demand before each scale decision and monthly.
- **Next step up** (thousands of organizations): Atlas search nodes for vectors, a dedicated realtime service, and a split of business-svc modules with evidence.

## Evolution path

- **Channels:** WhatsApp is a `Conversations` module in business-svc (Cloud API with webhooks, channel adapter; DEC-032); Gmail goes through a reviewed MCP server (DEC-028); credentials per organization in Key Vault; sends are confirmed per message, except owner-approved templates triggered by deterministic rules (DEC-033) (Stage 8)
- **Commercial stage:** self-service sign-up, plans and billing updating entitlements, roles UI (Stage 9, ADR)
- **Split business-svc** modules into services only with evidence (scaling or ownership)
