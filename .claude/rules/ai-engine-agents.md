---
paths:
  - "services/ai-engine/src/ai_engine/graphs/**"
  - "services/ai-engine/src/ai_engine/tools/**"
  - "services/ai-engine/src/ai_engine/guards/**"
---

# Graphs, agents, and tools (ai-engine)

- **Workflows:** a `StateGraph` with deterministic edges for fixed processes; typed state schemas; the compiled graph uses the MongoDB checkpointer (DEC-022), keyed by tenant, user, and thread, built from the token (`thread_config` in the patterns)
- **Agents:** `create_agent(model=..., tools=[...], system_prompt=...)` with a closed tool list per agent, a recursion/step limit, and a maximum tool-call count; a supervisor only hands off and has no business tools
- **Tools:** typed Pydantic arguments, authorization with the caller's identity (the framework injects tenant and token, not the model), allowlisted destinations, idempotent where possible
- **Tool classes** (`READ`, `WRITE_INTERNAL`, `DRAFT`, `DESTRUCTIVE`/`FINANCIAL`, `EXTERNAL`) are declared per tool in code; the last two require a LangGraph interrupt for human approval every time (the resume endpoint checks the approver's entitlement and tenant, and passes the approver in the tool context), and `EXTERNAL` also has per-channel rate limits
- **Grounded numbers:** every amount or count in an answer must appear in a tool result of the same run; an output guard replaces the answer otherwise. Relative dates are resolved by code in the tenant's time zone, never by the model
- **UI context is a hint:** tools re-read the entity with permission checks; context never grants access
- **Guards** (`guards/`): PII redaction, injection heuristics, output schema validation; they reject, never silently repair
- Log every tool call (agent, tool, class, ids, outcome, tokens, cost, user, tenant); kill switches per environment, tenant, and agent
- Every model call goes through `llm/gateway.py` (cost controls apply); never call a provider SDK from a graph or tool
- Examples: `.agent-os/stacks/ai-engine/patterns.md` › Graph, Agent
