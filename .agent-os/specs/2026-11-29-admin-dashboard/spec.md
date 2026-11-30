# Spec: Administration Dashboard

> Created: 2026-11-29 · Status: Planning · Order: 19 · Roadmap: Stage 4 - Administration

## Overview

The Administration home: KPIs, charts, and upcoming due dates computed **on the server from the records** (DEC-013), in ARS, USD, or both, with a shared metric contract that the web, the tests, and the Administration agent (spec 20) all use.

## User Stories

- As the owner, I open Administration and see this month's income, expenses, balance, and overdue amounts in ARS and USD.
- As the owner, I compare months in a chart and see where the money goes by category.
- As the owner, I see what I have to collect and pay in the next two weeks.

## Expected Deliverable

1. n2a with a seeded organization: every KPI and chart value equals the shared fixture for ARS, USD, and both; `DRAFT` and `CANCELLED` documents never count.
2. Period selector (month, quarter, year, custom) and currency toggle update the KPIs, the charts, and their table alternatives; p95 < 500 ms with 10,000 records.
3. Gates pass (unit, integration, axe es/en light/dark, e2e); automation `ui/dashboard.spec.ts`.
