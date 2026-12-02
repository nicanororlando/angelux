# Spec: Delivery Pipeline

> Created: 2026-11-27 · Status: Planning · Order: 05 · Roadmap: Stage 0 - Delivery pipeline

## Overview

Build once, promote everywhere on Vercel. `deploy.yml` (main) runs the security gates, builds the web prebuilt artifact (`web-{sha}`), deploys n2a, and runs automation + ZAP. `promote.yml` deploys the same artifact to prod with approval and rollback (no n1; DEC-021). Also: the web deploy contract (headers, `/version.json`, `/config.json` with per-mode defaults), Grafana Cloud observability, alerts, runbooks, and repository settings.

## User Stories

- As the developer, I want each merge on n2a only after the gates, verified by automation and ZAP.
- As the owner, I want approved promotions of the same artifact and one-run rollback.
- As the owner, I want an email when prod is down, hourly checks fail, or JS errors spike.

## Scope

1. Web deploy contract: `vercel.json`, `/version.json`, `runtimeConfig` + `configDefaults`, Faro transport, Speed Insights
2. `infra/modules/observability` (Grafana) + `docs/runbooks/`
3. `deploy.yml`, `promote.yml`; `automation.yml` and `ai-explore.yml` schedules on
4. Environments, variables and secrets, protected `main`

## Out of Scope

Content (12-17), `/api` routing and backend (20), domain purchase.

## Expected Deliverable

1. Merge → `deploy.yml` green; https://n2a.angelux.io serves the commit (protected, `noindex`), `/version.json` = SHA.
2. `promote.yml` deploys prod (approved); `@readonly` passes; rollback to a previous SHA passes `@smoke`. Nightly on n2a: full regression, k6, and `ai-explore.yml` run.
3. Grafana shows Faro data and synthetic checks; a test alert reaches nicanororlando@gmail.com; alerts link runbooks.
