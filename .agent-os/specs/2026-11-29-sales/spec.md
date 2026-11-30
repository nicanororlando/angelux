# Spec: Sales

> Created: 2026-11-29 · Status: Planning · Order: 22 · Roadmap: Stage 7 - Sales

## Overview

The configurable sales pipeline:
- **stages** from the organization's template (DEC-019), editable in settings
- **opportunities** linked to a client or prospect contact, with value, priority, source, campaign, owner, and follow-up date
- **activities** (calls, meetings, emails, notes) and follow-ups
- a **Kanban** board, a **funnel**, and server-computed **metrics** (leads, active deals, conversion, pipeline value)
- conversions: public inquiry → opportunity, won opportunity → draft invoice
- the **Sales subagent**, limited to reading and drafts

## User Stories

- As the owner, I move my deals across my own stages and see the pipeline value in ARS and USD.
- As the owner, I turn a website inquiry into an opportunity in one click and, when I win it, create the draft invoice.
- As the owner, I ask the agent "¿qué seguimientos tengo esta semana?" and "prepará un resumen del deal con Acme".

## Expected Deliverable

1. n2a: the template's stages appear; rename and reorder them; deleting a stage with deals asks where to move them. Drag a deal across stages (keyboard too); a concurrent move gets `409` and rolls back.
2. Inquiry → opportunity (prospect contact created if needed); won → draft invoice prefilled; metrics and funnel equal the shared fixture.
3. The Sales subagent only reads and drafts; evals pass (security 100%, including injection in public inquiries); gates pass; automation `ui/sales.spec.ts` and `api/sales-agent.spec.ts`.
