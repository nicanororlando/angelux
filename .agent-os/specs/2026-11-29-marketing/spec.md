# Spec: Marketing

> Created: 2026-11-29 · Status: Planning · Order: 21 · Roadmap: Stage 6 - Marketing

## Overview

Marketing planning without publishing to networks (channels arrive in Stage 8):
- **campaigns** with objective, channels, dates, budget, and target
- a **content calendar** of posts, stories, emails, and ads per campaign
- **real spend** from expenses linked to a campaign, and **leads** from contacts linked to it
- charts, and the **Marketing subagent**, which prepares campaign and content drafts

## User Stories

- As the owner, I plan a campaign with a budget and see its real spend as I load expenses.
- As the owner, I organize the month's content in a calendar and move items between days.
- As the owner, I ask the agent "armame un calendario de 2 semanas para Instagram de esta campaña" and review the drafts.

## Expected Deliverable

1. n2a: create a campaign (ARS 300,000); link two expenses → spend and remaining budget update; link a prospect contact → leads and cost per lead update.
2. Calendar: month and week views; drag (and "Mover a…") to reschedule; items show channel, format, and status.
3. The Marketing subagent creates `DRAFT` campaigns and content items only; evals pass (security 100%); gates pass; automation `ui/marketing.spec.ts`.
