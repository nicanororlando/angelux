# Spec: Azure Platform

> Created: 2026-11-29 · Status: Planning · Order: 08 · Roadmap: Stage 1 - Azure platform

## Overview

Provision the backend platform per environment as Terraform (n2a applied now; prod written and plan-only until the go-live, DEC-027) and deploy gateway and business-svc through the pipeline:

- Azure Container Apps (gateway external, business-svc and later ai-engine internal), ACR, Key Vault, Blob Storage, Log Analytics, managed identities, budgets
- Entra External ID tenants and app registrations (`angelux-dev` and n2a now; prod at the go-live) with Angelux branding and MFA
- MongoDB Atlas on Azure
- Vercel routing of `/api` with origin-verify

## Scope

1. Terraform modules + `envs/{n2a,prod}`, with `deploy_apps = false` on the first apply
2. Entra External ID setup (Terraform where supported, documented manual steps otherwise)
3. Vercel middleware for `/api`
4. Pipeline: images → Trivy → SBOM and provenance → ACR → infra → Container Apps revision → web → automation
5. Automation `api` project, `setup` sign-in with test identities, external-reachability probe

## Expected Deliverable

1. `deploy.yml` green; `https://n2a.angelux.io/api/health` → `{ status: "UP", version: "{sha}" }`; the gateway FQDN without `X-Origin-Verify` → `403`; business-svc has no public endpoint.
2. Signing in on n2a through the branded Entra pages works (sign-up with code, MFA by email for people; test identities exempt); invite-only holds.
3. `promote.yml` promotes the web only while `PROD_BACKEND_ENABLED` is unset; the prod plan runs on PRs; the go-live checklist is in `infra/docs/prod-go-live.md`; a web rollback passes `@smoke`; the infra gate and `terraform test` pass.
