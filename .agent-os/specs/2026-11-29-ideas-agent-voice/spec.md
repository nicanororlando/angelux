# Spec: Ideas Agent with Voice

> Created: 2026-11-29 · Status: Planning · Order: 14 · Roadmap: Stage 2 - Ideas agent

## Overview

The first subagent: **Ideas**. You talk (browser speech recognition, text as fallback) on an open board; the agent decides which nodes to create, how to connect and group them, and writes notes with tags, while the board draws itself live through the spec 13 realtime stream. You can also ask it to reorder, summarize, or find related ideas (semantic search over your notes), and it can configure the onboarding by conversation. Every change is logged and undoable.

## User Stories

- As the owner, I press the mic on a mind map and speak; nodes and connections appear as I talk, grouped by topic.
- As a user, I ask "resumí estas ideas en una nota" or "¿qué notas tengo sobre marketing?" and get it done, with sources.
- As a user, I undo what the agent just did with one click.

## Scope

1. The `ideas` subagent: prompt, tools (READ + WRITE_INTERNAL), leader routing
2. Live sessions: utterance endpoint, board ops via business-svc, the voice UI
3. Semantic search: note ingestion (business-svc outbox → ai-engine `ingest`, app role `Ingest.Write`) into Atlas Vector Search
4. Onboarding by conversation (fills the spec 09 preview; the user confirms)
5. Evals for the Ideas agent

## Expected Deliverable

1. n2a, Chrome/Edge/Safari (es and en): speaking 5 short ideas on an empty mind map produces grouped nodes and edges within the per-utterance limit; Firefox shows text input. "Deshacer" removes the agent's last batch.
2. "Resumí la rama X en una nota" creates a tagged note linked from the board; "¿qué tengo sobre X?" answers with links to the matching notes; no other organization's notes ever appear (tested).
3. Evals pass (map-building quality thresholds; security 100%); gates and automation pass.
