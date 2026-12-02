# Technical Spec: AI Engine Skeleton

Follow `<agent-os plugin>/stacks/ai-python-langgraph/profile.md` › Skeleton and `services/ai-engine/CLAUDE.md` and `.claude/rules/ai-engine-*.md` (project specifics: MongoDB instead of Postgres). **Rules, limits, tool classes: `.agent-os/product/security.md` §5 (normative).**

## Service

- **Auth:** Entra access tokens (same authority and audience as business-svc, scope `Business.Access`); `UserContext { userId, organizationId, role, locale }` with `organizationId` from the `X-Organization-Id` header **verified** against business-svc `/me` (cached for 60 s per user). Requires `can(role, 'agents:use')`.
- **Model gateway (`llm/gateway.py`):** tiers → `provider:model` ids from settings (Azure AI Foundry via managed identity in n2a/prod; Ollama locally); timeouts, 2 retries on transient errors, fallback model per tier, token and cost accounting (price table from settings, including cached-input prices).
  - tiers: `leader` (routing; a mid-price model by default), `leader_strong` (used only when a request needs 2 or more hand-offs or routing confidence is low; DEC-026), `subagent_cheap`, `subagent_mid`, `embeddings`
  - **prompt caching:** system prompts and tool schemas go first and stay stable so provider prompt caching applies; the cache-hit ratio is a metric
- **Graphs:**
  - **leader** = a LangGraph supervisor; it has only hand-off tools (filtered per request to subagents whose module is enabled for the organization and whose area the user can read; DEC-026) plus `answer`, and in this spec a `help` knowledge prompt about Angelux (no tools)
  - **declarative agent registry (DEC-028):**
    - each subagent is an `AgentDefinition` (Pydantic, versioned): `{ key, version, name { es, en }, description { es, en }, tier, promptRef, tools[], limits?, requiredModules[], requiredArea, enabled }`
    - `description` is what the leader routes on; `tools[]` are ids from the tool catalog; `limits` can only be lower than the global limits
    - built-in definitions live in `agents/definitions/{key}.yaml`, loaded at startup through an `AgentDefinitionStore` interface (a file store now; a MongoDB store later for custom agents)
    - validation fails on unknown tools, a missing prompt, or limits above the global ones
    - **one generic subagent runner** builds the LangGraph agent from a definition, so a new built-in agent is a definition + prompt + evals, not new graph code
  - the leader's hand-off tools are generated from the enabled definitions
- **Tool gateway (`tools/`):**
  - a **tool catalog**: `{ id, class, argsModel, adapter, description }`; tool descriptions are code-reviewed, never taken from a remote server at runtime
  - **adapters:**
    - `BusinessApiAdapter`: business-svc with the user's token (used now)
    - `McpAdapter`: an MCP client for catalog-approved servers, with per-organization connection credentials resolved from Key Vault. Only the interface and contract tests against a fake MCP server exist in this spec; real servers arrive with Stage 8 channels
  - each tool declares a `ToolClass` (`READ WRITE_INTERNAL DRAFT DESTRUCTIVE FINANCIAL EXTERNAL`) and a Pydantic args model
  - the gateway injects `organizationId` and the user token (never from model args), calls the adapter (business-svc through `BusinessClient`: httpx, timeouts, the user's bearer), treats every adapter result as untrusted data, logs the action, and attaches an `undo` descriptor for `WRITE_INTERNAL`
  - `DESTRUCTIVE`/`FINANCIAL`/`EXTERNAL` → LangGraph `interrupt` with a confirmation payload
- **Limits** (`AI_LIMITS__*`, defaults in `security.md`): recursion and step limits, tool-call counter, per-request timeout, input/output tokens, per-request cost cap, per-user and per-organization rate limits (MongoDB counters with TTL).
- **Budget:**
  - `usage` documents per call `{ organizationId, userId, agent, model, inputTokens, outputTokens, costUsd, at }`
  - monthly per-organization sum vs `AI_BUDGET_USD_MONTHLY` (overridable per organization entitlement)
  - alerts as metrics at 50/80/100% (Grafana alert rules in infra)
  - at 100% new runs → `429 ai_budget_exhausted` with a localized message
  - **global cap:** `AI_BUDGET_USD_MONTHLY_GLOBAL` (sum of all organizations), alerts at 50/80/100%; at 100% every new run → `429 ai_budget_exhausted`
- **Storage (MongoDB `ai`):**
  - `threads` (per user + organization; title, createdAt, retention 180 days by TTL)
  - LangGraph checkpoints (`langgraph-checkpoint-mongodb`)
  - `actions` (the action log: agent, tool, class, target ids, outcome, tokens, cost, user, organization, correlationId; retention 1 year)
  - `usage`
  - vector collection `chunks` with an Atlas Vector Search index filtered by `organizationId`, scalar quantization, and embeddings of at most 1,024 dimensions (used from spec 14)
- **Kill switches:** env `features.agents`, organization `entitlements.features.agents`, per-subagent `enabled`; a circuit breaker per provider.

## API (through the gateway at `/api/ai`)

| Route | Result |
|---|---|
| `POST /threads` | Creates a thread |
| `GET /threads`, `DELETE /threads/{id}` | The user's threads |
| `POST /threads/{id}/messages` `{ text }` | **SSE**: `token`, `handoff`, `tool` (sanitized summary), `confirm_required { actionId, summary }`, `done { usage }`, `error { code }` |
| `POST /threads/{id}/confirm` `{ actionId, approved }` | Resumes the interrupt |
| `POST /actions/{id}/undo` | Undoes a `WRITE_INTERNAL` action (owner of the action, within 24 h) |
| `GET /actions?offset&limit` | Action log (`agents:audit` for others' actions) |
| `GET /usage/current` | Month's spend vs budget |
| `GET /api/health` | `{ status, version }` (internal) |

## Web (`src/business/agent`)

- **`AgentPanel`** (`design-system.md` › Agent panel):
  - threads list, composer, SSE client (`fetch` + `ReadableStream`, reconnect on drop)
  - Markdown rendering sanitized (`react-markdown` without raw HTML + a link renderer showing the domain)
  - "Generado por IA" label, a confirm card, a "Deshacer" chip after internal changes, a budget banner
- **Settings → Registro de acciones:** table of the action log and usage vs budget.
- Copy in es/en; the agent answers in `locale`.

## Infra, CI, evals

- **Infra:** the `container-app` module (internal ingress, identity with the Foundry role and the `ai` database secret; hardening per `security.md` › Never allowed: non-root, read-only root filesystem, no shell tools in the image, no GitHub, registry push, or Azure management roles, Atlas user limited to the `ai` database); a Foundry module (resource + deployments per tier; quota sized for about 250k tokens per minute at 500 organizations, requested before launch); Grafana alert rules for budget and error rate; compose adds `ai-engine` and an optional `ollama` profile. Pipeline image job. Gateway `AiForwarder` enabled.
- **Evals** (`evals/`):
  - `smoke` ≥ 30 cases: help answers in es/en
  - security cases: injection in user text; requests for another organization; asking to exceed limits; system-prompt extraction
  - thresholds in `thresholds.yaml`, security = 100%
  - runs on PRs touching prompts, graphs, or models; full suite nightly on n2a
- **Model choice (task 1):** compare the current Foundry prices and capabilities for the 4 tiers (the brief suggests a powerful leader such as Grok; confirm availability and terms) and record ids, prices, and data terms in DEC-022.

## Instruction impact (after)

`services/ai-engine/CLAUDE.md` (commands, durations, tiers), `CLAUDE.md` (component, commands), `delivery.md` (variables), the roadmap.
