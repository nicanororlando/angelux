# Spec: Administration Agent

> Created: 2026-11-29 · Status: Planning · Order: 20 · Roadmap: Stage 5 - Leader + Administration agent

## Overview

The second subagent: **Administration**. It answers questions about invoices, expenses, payments, budgets, and rates with numbers that always come from the backend (never computed or invented by the model), and prepares **drafts** of invoices and expenses that a human reviews and records. The leader routes between Ideas and Administration, and the agent panel opens on every Administration screen with the page as context.

## User Stories

- As the owner, I ask "¿cuánto facturé este mes en dólares?" and get the same number as the dashboard, with the period stated.
- As the owner, I say "cargá un gasto de 25.000 pesos de nafta de hoy" and get a draft to check and record.
- As the owner, from an invoice's screen I ask "¿cuánto me debe este cliente?" without repeating who.

## Expected Deliverable

1. n2a: numeric answers match the spec 19 fixture organization; drafts appear as `DRAFT` with "Revisar y registrar"; the agent can't send, cancel, pay, delete, or change recorded amounts (no such tools).
2. Mixed requests ("anotá esta idea y decime los gastos pendientes") hand off to both subagents within the limits.
3. Evals pass the thresholds (security 100%); automation `api/admin-agent.spec.ts`.
