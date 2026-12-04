# ai-engine (`ai-python-langgraph`)

Python AI service for agents or heavy RAG: it owns prompts, graphs, tools, retrieval, and evals, and exposes `/api/...` like any backend (`api-conventions.md`). Use it only when agents or heavy RAG justify a separate service; a few LLM calls live inside the main backend (`.agent-os/playbooks/ai.md`). Model ids and limits come from configuration (`.agent-os/product/delivery.md`).

Trust this file; fix it through `/agent-os:sync` when wrong. Patterns: `.agent-os/stacks/ai-engine/patterns.md`; OWASP controls: `.agent-os/stacks/ai-engine/owasp-controls.md`.

## Stack

| Area | Choice |
|---|---|
| Runtime / packages | Python (`.python-version`), `uv` with `uv.lock` |
| API | FastAPI + Uvicorn, Pydantic v2 models, SSE for streaming |
| LLM | LangChain models/tools (`provider:model` ids), `create_agent` for tool-calling agents |
| Orchestration | LangGraph `StateGraph`, MongoDB checkpointer (`langgraph-checkpoint-mongodb`, database `ai`; DEC-022), interrupts for human approval |
| Retrieval | MongoDB Atlas Vector Search (database `ai`, `organizationId` filter inside the query; DEC-022) |
| Tests | `pytest`, `pytest-asyncio`, `GenericFakeChatModel`, Testcontainers MongoDB (Atlas Local image for vector search), evals in `evals/` |
| Quality | `ruff` (lint + format), `pyright` strict in `src/ai_engine/` |
| Observability | OpenTelemetry (FastAPI, httpx) + `OpenTelemetry GenAI conventions -> Grafana Cloud (prompts redacted)` |

LangChain and LangGraph APIs change between majors: read the installed version's docs before using an API.

## Commands

Run from `services/ai-engine`.

```bash
uv sync                                        # install (uv sync --locked in CI)
uv run uvicorn ai_engine.main:app --reload --port 8090
uv run ruff check . && uv run ruff format --check . && uv run pyright
uv run pytest --cov=ai_engine --cov-fail-under=80
uv run python -m evals.run --suite smoke       # real model; keys in .env.local
uv run python -m ai_engine.ingest --source {source}   # idempotent ingestion job
```

## Layout

```
src/ai_engine/
  main.py            FastAPI app, routers, health, middleware
  settings.py        Typed settings (models, limits, budgets, URLs); no defaults for secrets
  api/               Routers + request/response models
  llm/gateway.py     The ONLY place that creates chat/embedding models: timeouts, retries, fallbacks, budgets, token accounting
  prompts/           Versioned prompt files ({name}.v{N}.md) + typed loaders
  graphs/            One LangGraph module per capability: state schema, nodes
  tools/             Tool functions: typed args, validation, caller-identity authorization
  retrieval/         Ingestion (load, chunk, embed, upsert) and retrievers (tenant/ACL filtered)
  guards/            PII redaction, injection heuristics, output schema validation
evals/               datasets/*.jsonl, thresholds.yaml, run.py (suites: smoke, full)
tests/               unit/ (fake model), api/, retrieval/ (Testcontainers)
```

## Flow

```
Request → auth + rate limit → router → graph/agent → llm/gateway.py (budget, cache, model) → provider
                                          ├→ tools (caller identity; interrupt before approval-required ones)
                                          └→ retrieval (tenant/ACL filter in the query) → Atlas Vector Search
```

## Rules

- Models are created only in `llm/gateway.py`; prompts only in `prompts/`; tools only in `tools/`; one graph per capability in `graphs/`
- Use `ainvoke`/`astream`; wrap blocking calls in `asyncio.to_thread`
- The gateway retries only 429/5xx with backoff and falls back to a per-task fallback model
- Graphs have a recursion limit, agents a maximum tool-call count, requests a total deadline
- User input, retrieved chunks, and tool results are untrusted data: delimited, never in the system prompt, never able to change permissions or tools
- Tools run with the caller's identity (tenant and token injected by the framework, never by model arguments), validate arguments with Pydantic, allowlist destinations; irreversible or external-write tools require a LangGraph interrupt
- Checkpoints and memory are keyed by tenant, user, and thread (built from the token, never from client input alone); resuming an interrupt requires an approver entitled in the same tenant; retrieval filters by tenant and ACL inside the query
- Model output is schema-validated and never executed; prompts hold no secrets or authorization rules
- Cost controls (prompt caching, routing, budgets, batch, result caching, token metrics) live in `llm/gateway.py`
- Logs carry ids, token counts, latency, model id, and cost, never raw prompts or completions; `OpenTelemetry GenAI conventions -> Grafana Cloud (prompts redacted)` gets them only per the approved data policy, redacted
- Changing the embedding model needs a re-index plan (ADR)
- **Team:** one supervisor graph, the **leader** (routes, reviews, answers; only hand-off tools, never business tools), plus **subagents** declared as validated definitions in `agents/definitions/{key}.yaml` (prompt, model tier, closed tool list, limits; DEC-028) and run by one generic subagent runner. Tools come from the tool catalog through adapters (business-svc now, MCP from Stage 8). First subagent: `ideas` (spec 15)
- **Providers:** `llm/gateway.py` with `provider:model` ids from configuration; Azure AI Foundry in n2a/prod, Ollama locally. Model per agent and tier from configuration (`models.leader`, `models.leader_strong`, `models.subagent.cheap|mid`); the leader routes on a mid-price model and escalates to `leader_strong` only when needed (DEC-026)
- **Identity:** every run carries `UserContext { userId, organizationId, role, locale }` from the gateway's forwarded user token. Tools call business-svc with that token (same permissions as the user); no service account reads business data on a user's behalf
- Agent rules, limits, and confirmations: `.agent-os/product/security.md` § 5 (configuration plus code checks, never only prompt text)
- Never read or write MongoDB collections owned by business-svc; business data comes only through its API

## Don't use

| Don't use | Use instead |
|---|---|
| Model ids, keys, or `temperature` literals in graphs/routers | `llm/gateway.py` + `settings.py` |
| Prompt strings inline in code | Versioned files in `prompts/` |
| Parsing free text the code depends on | `with_structured_output(PydanticModel)` |
| Filtering retrieved docs by tenant after generation | Tenant/ACL filters inside the vector query |
| `eval`, `exec`, shell, or SQL built from model output | Typed tools with validated arguments |
| A separate vector database by default | Atlas Vector Search (DEC-022) |
| A real model in unit tests | `GenericFakeChatModel`; real models only in `evals/` |

## Done

Gate passes (changed-lines coverage >= 90% on PRs); fake-model tests cover every new branch, tool, and guard; retrieval tests prove tenant isolation; eval thresholds met, with adversarial cases for new tools or data sources; limits and budgets configured. PR call-outs: prompt or model changes (with eval deltas), new tools and permissions, new data sources, cost impact.

## Known deviations

- MongoDB Atlas Vector Search instead of pgvector, and a MongoDB checkpointer instead of the Postgres one — the project uses MongoDB Atlas (DEC-022). Ingestion, retrieval, and test-fixture rules in the profile translate to Atlas equivalents
- Eval gates and `full` suite target n2a, not n1 — n2a is this project's pre-production environment for AI evals

## Spec & task requirements

- Every AI spec states: the pattern (from `ai.md`), model per task, limits and budgets, data sent to the provider, tools and permissions, and the eval cases (including adversarial ones) with thresholds
- The Security section maps risks to `LLMxx`/`ASIxx` controls
- New prompts or graph changes ship with eval results in the PR (smoke suite at least) and fake-model unit tests
- New endpoints get `automation` API specs; a `@smoke @readonly` question with a bounded answer runs in every environment
- Expected deliverables name the eval metrics and thresholds that must pass on the pre-production environment (n2a in this project)

## Common issues

| Symptom | Cause | Fix |
|---|---|---|
| Evals flaky between runs | Non-zero temperature or unpinned judge | `temperature=0` for evaluated paths, pinned model versions, compare against thresholds with tolerance |
| Prompt cache never hits | A timestamp, id, or unordered retrieved chunks sit before the stable prefix | Order the prompt stable to volatile and sort retrieved context deterministically; check the cache-hit ratio |
| Evals report a cached answer | Result cache enabled during the run | Disable the result cache in eval runs |
