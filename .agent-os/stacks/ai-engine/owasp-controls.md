# ai-engine OWASP LLM and Agentic controls (`ai-python-langgraph`)

Read when writing the Security section of an AI spec or reviewing a change that adds a tool, data source, or prompt. Baselines: OWASP Top 10 for LLM Applications 2026 (`LLMxx`) and for Agentic Applications 2026 (`ASIxx`); the generic controls are in `.agent-os/playbooks/security.md`. This table names where this stack implements each one and how it is tested.

| Ids | Risk | Where implemented | Proof |
|---|---|---|---|
| LLM01, ASI01 | Prompt injection / goal hijack | User input, chunks, and tool results delimited as untrusted data in `prompts/`; they never change permissions or tool availability; `guards/` injection heuristics | Adversarial eval cases (injection inside data) at 100% |
| LLM02, LLM08 | Sensitive information / hidden context disclosure | Redaction in the gateway before the request; no secrets or authorization rules in prompts; memory and checkpoints keyed by user and thread | Redaction unit tests; cross-tenant eval cases |
| LLM03, ASI02, ASI03 | Excessive agency / tool misuse / privilege abuse | Closed tool list per agent; Pydantic-validated arguments; caller identity injected by the framework; destination allowlist; interrupt for irreversible tools; step and call limits | Tool tests: other user's identity denied, allowlist, interrupt before approval-required tools |
| LLM04, ASI04 | Supply chain | Providers, models, embeddings, MCP servers, and tools are pinned dependencies recorded in an ADR; `uv.lock` reviewed on update | Dependency audit in CI |
| LLM05, ASI06 | Data, model, and memory poisoning | Ingest only from trusted, versioned sources; provenance metadata on chunks; memory writes reviewed; purge by `doc_id` | Ingestion tests: deletion propagates |
| LLM06 | Unbounded consumption | Per-request token, step, time, and cost limits; per-user and per-tenant rate limits, quotas, and budgets enforced in `llm/gateway.py` | Gateway budget tests; `429` endpoint tests |
| LLM07, ASI09 | Misinformation / over-trust | Grounding with citations, "I don't know" when context is insufficient, grounded numbers guard, AI label in the UI | Faithfulness and refusal evals |
| LLM09 | Vector and embedding weaknesses | Tenant and ACL filters inside the vector query; deletion propagates to the index | Retrieval tests with cross-tenant probes |
| LLM10, ASI05 | Improper output handling / code execution | Output validated against a Pydantic schema, encoded before rendering, never executed; code-execution tools sandboxed | Output-schema rejection tests |
| ASI07, ASI08, ASI10 | Inter-agent communication, cascading failures, rogue agents | Schema-checked hand-offs between agents; timeouts and circuit breakers per agent, tool, and provider; kill switches per environment, tenant, and agent; every tool call logged | Graph tests for timeouts and step limits |

Every abuse case in the spec gets a test: a unit test with a fake model, a retrieval test, or an eval case tagged `adversarial` or `cross-tenant`.
