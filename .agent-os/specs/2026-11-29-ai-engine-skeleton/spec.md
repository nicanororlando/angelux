# Spec: AI Engine Skeleton

> Created: 2026-11-29 · Status: Planning · Order: 12 · Roadmap: Stage 2 - AI engine

## Overview

Create `services/ai-engine` (Python, FastAPI, LangGraph) with the **leader** agent and a declarative subagent registry (agents as validated definitions, DEC-028). Everything else follows from `security.md` §5:

- identity and organization isolation, closed tool lists and tool classes
- limits and the monthly budget, confirmations (interrupts), undo, the action log, kill switches
- model gateway (Azure AI Foundry; Ollama locally), MongoDB checkpointer and Atlas Vector Search
- evals as a gate

On the web: the agent panel (streaming, confirm cards, undo, AI label) and the action log page. No business subagent yet: the leader answers help questions about Angelux until spec 14 adds Ideas.

## User Stories

- As a user, I open the agent panel, ask something, and get a streamed answer in my language, labeled as AI.
- As the owner, I see every agent action and its cost, and the agents pause when the monthly budget is used up.

## Scope

1. Profile skeleton (port 8090, package `ai_engine`), CI, Dependabot `pip`, CodeQL `python`; container app (internal) + Foundry deployments
2. Auth, `UserContext`, model gateway, leader graph, declarative subagent registry, tool gateway with business and MCP adapters (classes, injection of `organizationId`, the user's token)
3. Limits, budget, usage metrics, action log, confirm and undo endpoints, kill switches
4. Threads API with SSE through the gateway
5. Web agent panel + Settings → Registro de acciones
6. Evals (smoke, with security cases) and a model-choice decision (DEC-022 update)

## Expected Deliverable

1. n2a: the agent panel streams an answer through `/api/ai`; the action log shows usage and cost; with a test budget of USD 0.01 the next request is refused with the pause message; `features.agents` off hides the panel.
2. Evals: the smoke suite passes, with security cases at 100% (injection, cross-organization probes, limit and budget enforcement).
3. Gates pass; automation `api/ai.spec.ts` passes: `@smoke @readonly` (`GET /api/ai/usage/current` and `GET /api/ai/threads`) on n2a (and on prod after the go-live, DEC-027); `@regression` (a bounded help question) on n2a only.
