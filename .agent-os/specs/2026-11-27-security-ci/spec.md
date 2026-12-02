# Spec: Security CI

> Created: 2026-11-27 · Status: Planning · Order: 03 · Roadmap: Stage 0 - Security CI

## Overview

Add `security.yml`, `dependabot.yml`, and `.zap/rules.tsv` from `<agent-os plugin>/templates/`, and turn on GitHub Code Security for the private repository, so high or critical findings block merges and deploys.

## User Stories

- As the developer, I want secrets, vulnerable or non-allowlisted dependencies, IaC issues, and code alerts reported on every push and PR.
- As the owner, I want grouped weekly dependency updates.

## Scope

1. `security.yml` (CodeQL `javascript-typescript`, plus `actions` if supported)
2. `dependabot.yml`: `github-actions` `/`, `npm` `/apps/web` and `/automation`. Spec 04 adds `terraform`, spec 06 `nuget`, spec 07 `gradle`, spec 12 `pip`/`uv`
3. `.zap/rules.tsv` (template unchanged)
4. Code Security, secret scanning with push protection, Dependabot alerts; variables `CODEQL_ENABLED=true`, `GHAS_ENABLED=true`

## Out of Scope

ZAP job, SBOM, and provenance (05); branch protection (05); medium and low findings (backlog or ADR).

## Expected Deliverable

1. Every `security / ...` job is green on the branch; dependency review runs on the PR.
2. GitHub shows code scanning, secret scanning (push protection), and Dependabot enabled with no config errors.
