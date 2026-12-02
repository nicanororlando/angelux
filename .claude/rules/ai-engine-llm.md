---
paths:
  - "services/ai-engine/src/ai_engine/llm/**"
  - "services/ai-engine/src/ai_engine/settings.py"
---

# LLM gateway and cost controls (ai-engine)

`llm/gateway.py` is the only place that builds chat and embedding models. Per-task config in `settings.py`: model id, `max_tokens`, timeout, temperature, fallback model. Examples: `.agent-os/stacks/ai-engine/patterns.md` › Gateway.

## Cost controls

| Control | How |
|---|---|
| Prompt caching | Order every prompt from stable to volatile: system prompt, tool schemas, instructions, retrieved context in deterministic order (sorted by `doc_id` and position, never by changing scores), then the user turn. Set the provider's cache breakpoints after the stable prefix; never put timestamps, ids, or per-request text before it. Export the cache-hit ratio |
| Model routing | Cheap/fast model for classification, extraction, routing, and query rewriting; a stronger model only for tasks where evals show the cheaper one fails. One model entry per task in `settings.py`; changing a tier needs a routing eval comparison |
| Budgets | Per-request limits (input tokens, output tokens, steps) and per-tenant budgets (daily and monthly), enforced in the gateway before the call (reserve) and after (record actual usage). Over budget raises a typed error mapped to `429` with a clear message; a global cap sits above all tenants; alerts at 50/80/100% |
| Batch | Non-interactive work (bulk ingestion enrichment, re-embedding, backlog classification, eval runs) uses the provider's batch API through the gateway, never a loop of synchronous calls |
| Result caching | Cache deterministic results (`temperature=0`): key = tenant + model id + prompt version + hash of normalized inputs; any key part changing invalidates it; never share entries across tenants; give entries with personal data a TTL |
| Token accounting | The gateway records input, output, and cached tokens and cost per call and exports OpenTelemetry metrics by task, model, and tenant tier (bounded labels); per-tenant detail goes to logs and traces, not metric labels |

## Gateway behavior

- Retry only on 429/5xx with backoff, then fall back to the task's fallback model; return a `503` envelope error when both fail
- Redact secrets and sensitive personal data before building the request; only data classes approved in DEC reach the provider
- Every call is a span with model id, token counts, latency, and cost; no prompt or completion text unless the tracing store is approved, and then redacted
- Changing a model id, temperature, or limit is a configuration change that follows promotion and the eval gate

Tests: `.claude/rules/` testing file of this component (fake models replace the gateway's `chat_model`).
