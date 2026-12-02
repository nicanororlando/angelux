---
paths:
  - "services/ai-engine/tests/**"
  - "services/ai-engine/evals/**"
---

# Testing and evals (ai-engine)

| Change | Required tests |
|---|---|
| Graph / node logic | Fake chat model: each branch, step limit, interrupt before approval-required tools, error paths |
| Tool | Argument validation, another user's identity denied, destination allowlist, idempotency |
| Gateway | Budget exceeded (request and tenant), fallback on 429/5xx, cache hit and key isolation per tenant, token accounting |
| Retrieval | Testcontainers MongoDB Atlas Local (vector search): cross-tenant and ACL queries return nothing, ranking sanity, deletion propagation |
| Endpoint | `httpx.AsyncClient`: success, `400`, `401`, `403`, `429`, `503`, envelope shape, SSE stream format |
| Guards | Redaction, injection heuristics, output-schema rejection |
| Prompt / model / retrieval change | Eval suite meets `evals/thresholds.yaml` |

- `GenericFakeChatModel` from `langchain_core` replaces `chat_model` through the gateway; check the installed version for structured-output support
- `tests/unit` never touches the network (a fixture fails any real HTTP call); `tests/retrieval` and `tests/api` use containers (run `CREATE EXTENSION IF NOT EXISTS vector` in the fixture)
- Factories for users, tenants, and documents; no shared mutable state
- `evals/datasets/{capability}.jsonl`: `{ "id", "input", "expected", "expected_sources", "tags": ["golden"|"adversarial"|"cross-tenant"] }`; at least 30 cases per capability, growing from real failures
- Metrics: recall@k, faithfulness, answer correctness/relevance, refusal correctness, format validity, p95 latency, tokens and cost per case
- `thresholds.yaml` sets minimums per metric and suite; the runner exits non-zero below them and writes a PR summary. Security cases (injection inside data, cross-tenant, confirmation bypass, forbidden tools, budget exhaustion) must pass at 100%
- Suites: `smoke` (10-30 cases, CI on AI changes) and `full` (nightly on n2a). Pinned judge model, `temperature=0` on evaluated paths, result cache disabled
- Every production incident or bad answer becomes an eval case
- Examples: `.agent-os/stacks/ai-engine/patterns.md` › Tests
