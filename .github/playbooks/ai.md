# Playbook: AI Features (LLM, RAG, Agents)

Read when a product needs LLM features, when planning or reviewing an AI spec, and at `project-init` if AI is in scope. The implementation profile is `ai-python-langgraph`; security items come from the OWASP Top 10 for LLM Applications 2026 (`LLMxx`) and for Agentic Applications 2026 (`ASIxx`) in `security.md`.

## Choose the simplest pattern that works

| Need | Pattern | Avoid |
|---|---|---|
| Classify, extract, summarize, rewrite | **Single LLM call** with a structured output schema | Agents |
| Answer from our documents/data | **RAG**: retrieve → (rerank) → generate with citations | Fine-tuning for knowledge |
| Fixed multi-step process with some LLM steps | **Workflow** (LangGraph `StateGraph` with deterministic edges) | Free-form agent loops |
| Open-ended task needing tools and decisions | **Tool-calling agent** (`langchain.agents.create_agent`, or a LangGraph graph when you need explicit control) with a step limit | Unbounded autonomy |
| Several specialized agents | **Supervisor graph** with explicit hand-offs | Agents talking peer-to-peer without contracts |
| Style/format the model can't follow from prompts | Fine-tuning (ADR required) | — |

Start with one model call; add retrieval, tools, or agents only when evals show the simpler pattern fails.

## Architecture rules

- The AI capability is its own component (`services/ai-<name>` or a module of the backend), reached through the same `/api` contract (`api-conventions.md`); the web app never calls an LLM provider directly and never holds provider keys
- **Model access goes through one gateway module** (provider-agnostic `provider:model` ids from configuration, timeouts, retries on transient errors, fallbacks, token accounting); no model ids or keys in code
- **Prompts are versioned files** (`prompts/<name>.v<N>.md`/`.yaml`) with typed inputs; a prompt change is a code change with evals
- **Structured outputs** (Pydantic models) for anything code consumes; validate and reject, never `eval`/execute model output
- **State and memory:** LangGraph checkpointer backed by the project's database for threads; long-term memory only with an explicit retention policy and per-user isolation
- **Human-in-the-loop** (LangGraph interrupts) before any irreversible or high-impact tool action (payments, emails to customers, deletions, external writes)
- Streaming responses use server-sent events through the API; the UI shows sources and an "AI-generated" label

## RAG pipeline

1. **Ingest** (async job, idempotent): load → clean → chunk (structure-aware; start ~500-1,000 tokens with ~10-15% overlap) → embed → upsert with metadata (`source`, `doc_id`, `version`, `tenant_id`, `acl`, `updated_at`)
2. **Store:** the project's existing database when it supports vectors (PostgreSQL → pgvector, MongoDB Atlas → Atlas Vector Search, Cosmos DB → its vector search); otherwise pgvector in the AI component's own PostgreSQL. Azure AI Search, Qdrant, or OpenSearch only with an ADR. Record the choice in DEC. Hybrid search (vector + keyword) when content has codes/ids
3. **Retrieve:** filter by **tenant and ACL in the query** (never after generation), top-k ~5-8, optional rerank
4. **Generate:** answer only from retrieved context, cite sources, say "I don't know" when context is insufficient
5. **Freshness:** re-ingest on source change; deletions propagate to the index (right to be forgotten)

## Evals (the test suite for AI behavior)

- `evals/datasets/*.jsonl`: golden questions with expected answers/sources, plus adversarial cases (prompt injection, off-topic, PII requests, cross-tenant probes); ≥ 30 cases per capability to start, grown from real failures
- Metrics: retrieval **recall@k / MRR**, answer **faithfulness** (grounded in context), **answer relevance/correctness**, refusal correctness, format validity, latency, tokens, and cost per request
- Thresholds live in `evals/thresholds.yaml`; the eval job fails below them
- Deterministic unit tests use a **fake model** (no network) for graph logic, tools, parsing, and guards; evals use the real model
- Eval runs: on PRs that touch `prompts/`, `graph/`, `retrieval/`, or model config (small set); nightly on n1 (full set); results traced and stored for comparison
- LLM-as-judge is allowed for faithfulness/relevance with a pinned judge model and spot-checked by humans

## Cost, latency, and token budgets (runtime)

- Per-request limits: max input context tokens, max output tokens, max agent steps/tool calls, timeout; per-user and per-tenant rate limits and daily quotas (`LLM06`)
- Cheapest model that passes evals per task; route hard cases to a larger model
- Prompt/semantic caching for repeated context; trim conversation history (summarize old turns)
- Track tokens and cost per request, user, tenant, and feature as metrics; alert on daily budget (`observability.md`)

## Delivery

- Model ids, temperature, and limits are environment configuration; changing them follows the same promotion (n2a → n1 → prod) with evals passing on n1
- Provider keys live in the secret store per environment; prefer providers with zero data retention / no training on inputs (record in DEC)
- Tracing of prompts/completions: LangSmith or Langfuse (self-hosted when data must stay in-house), with PII redaction before export
- Automation: `@smoke @readonly` question with a known answer in every environment (bounded tokens)

## Data governance

Classify what may be sent to the provider; redact or block secrets and sensitive personal data before prompts; log only ids and metrics, not raw prompts, unless the tracing store is approved for it; document retention per store.
