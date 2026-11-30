# Spec: Infra Skeleton

> Created: 2026-11-27 · Status: Planning · Order: 04 · Roadmap: Phase 0 - Infrastructure

## Overview

Terraform for two identical Vercel projects (`angelux-n2a`, `angelux-prod`; DEC-021), each with a domain, Vercel Authentication plus an automation bypass on n2a, state in HCP Terraform, plans on PRs, and n2a applied.

## User Stories

- As the developer, I want every Vercel setting as code with a plan per environment on each PR.
- As the owner, I want n2a private and `noindex`, while automation and ZAP still get through.

## Scope

1. `modules/web-project` + `envs/{n2a,prod}` (HCP Terraform backends)
2. Protection and bypass (n2a); prod public
3. Bootstrap of the HCP workspaces and tokens
4. `infra-ci.yml`, Dependabot `terraform` entry, first n2a apply

## Out of Scope

Deploy workflows (05), Grafana resources (05), Azure and Atlas (08), headers (`vercel.json`, 05), buying domains.

## Expected Deliverable

1. The infra gate passes for both envs; the PR shows two plan summaries.
2. After the n2a apply: anonymous requests hit Vercel Authentication; requests with `x-vercel-protection-bypass` don't.
3. `delivery.md` records workspaces, project ids, and the bootstrap; no secret appears in the repository.
