# Spec: Automation Skeleton

> Created: 2026-11-27 · Status: Implemented · Order: 02 · Roadmap: Stage 0 - Skeleton: automation

## Overview

Create `automation/`: one Playwright suite selected by `TARGET_ENV` (local, n2a, prod) with production-safe read-only guards, a home smoke + axe test, header and version checks, k6, **Playwright Test Agents** (planner, generator, healer) to write and maintain tests, and its workflows, including the nightly exploratory AI run (DEC-023).

## User Stories

- As the developer, I want the same suite to run locally and after every deploy.
- As the owner, I want prod runs limited to read-only tests by code, not convention.

## Scope

1. Scaffold, environments, config, fixtures with guards, import lint rule, `.env.example`
2. `ui/home` (`@smoke @readonly`, axe), `ui/version` (`@smoke @readonly`), `security/headers` (`@smoke @security @readonly`)
3. `perf/home.js` (k6); Playwright Test Agents (`npx playwright init-agents --loop=vscode`) with `seed.spec.ts` and a PRD pointer (`.agent-os/product/mission-lite.md`)
4. `automation-ci.yml`, `automation.yml`, and `ai-explore.yml` (schedules commented out until spec 05)

## Out of Scope

`setup`/`api` projects (07-09), automation GitHub environments and secrets (05), contact flows (11), Business flows (09+).

## Expected Deliverable

1. The gate passes (`lint`, `typecheck`, `format:check`, `playwright test --list`) and the workflow is green.
2. With `apps/web` on `npm run dev`, `ui/home` passes on desktop and mobile; `security/headers` and `ui/version` are skipped locally with a reason.
3. `TARGET_ENV=prod` lists only `@readonly` tests; an untagged test fails with "write blocked in read-only environment" (checked once, then removed).
