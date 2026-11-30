# Spec: Internal Mode (Support Access)

> Created: 2026-11-29 · Status: Planning · Order: 23 · Roadmap: Stage 7b - Internal mode

## Overview

A mode for the Angelux team to support client organizations without breaking their data separation (DEC-025):
- **platform roles** for Angelux staff (`Platform.Support`, `Platform.Admin`), assigned only through infra, never from the app
- **support grants:** the client's `OWNER` opens temporary access (read, or read and write) from Settings and can revoke it at any time; staff can ask for it from the console
- **support sessions ("act as"):** staff enter the client's Business area as a chosen role (`ADMIN`, `MEMBER`, `VIEWER`), limited by the grant's scope, with a visible banner, step-up sign-in, a 60-minute limit, and **sensitive actions blocked** (members, roles, configuration, deletions, financial postings, exports; passwords and MFA are never reachable because Entra owns them)
- **no AI agents** inside a support session
- an **internal console** (`/interno`): organizations list, per-organization switches (agents, modules) and suspension, system health, and the internal support access log (not shown to clients)

## User Stories

- As the client's owner, I give Angelux support 24 hours of read access to look at a problem, and I revoke it when it's solved.
- As Angelux support, I enter a client's area as a `MEMBER` with the client's permission and see exactly what that user sees, without being able to delete anything or touch money.
- As the Angelux admin, I suspend an organization, turn off its agents, check that the daily jobs are healthy, and review every support session.

## Expected Deliverable

1. n2a: without a grant, starting a support session returns `403 support_grant_required`; with a READ grant, reads work and writes return `403`; with READ_WRITE, editing a contact works and is attributed to "Soporte Angelux"; deleting, sending an invoice, managing members, changing the template, and calling `/api/ai/**` are always refused; revoking the grant ends the session on the next request.
2. Console: the organizations list, switches, suspension (members get `403 organization_suspended`), the health summary, and the support log show the expected data to the expected platform role only.
3. Gates pass (unit, integration, architecture test that every endpoint declares its support access, axe es/en light/dark, e2e); automation `security/support.spec.ts` and `ui/internal.spec.ts`; every prod support session start notifies the Angelux owner.
