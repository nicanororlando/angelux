# Spec: Gateway Skeleton

> Created: 2026-11-27 · Revised: 2026-11-29 (DEC-020) · Status: Planning · Order: 07 · Roadmap: Stage 1 - Gateway

## Overview

Create `apps/gateway` (Java 21 WebFlux BFF, owns `/api`): Entra External ID sign-in (OIDC code flow + PKCE, Angelux-branded hosted pages), server-side sessions in MongoDB, HttpOnly session cookie, CSRF and origin checks, origin-verify, rate limits, and allowlisted forwarding to business-svc (and ai-engine from spec 12) with the user's access token. A root `compose.yaml` runs the local stack.

## User Stories

- As a user, "Acceso" sends me to the Angelux-branded Entra pages (sign up with email + password + code, or sign in) and back to where I was.
- As a user, my session survives reloads, scripts can't read it, and "Cerrar sesión" ends it here and in Entra.

## Scope

1. Profile skeleton (package `com.angelux.gateway`, port 8080), `Dockerfile`, CI, Dependabot `gradle`, CodeQL `java-kotlin`
2. Auth: `/api/auth/{login,callback,logout,session}`, sessions, cookie
3. Filters: origin-verify, CSRF/origin, headers, correlation id, rate limits
4. Forwarders: `/api/v1/**` → business-svc (OpenAPI allowlist), `/api/ai/**` → ai-engine (SSE; enabled in 12)
5. `compose.yaml` (mongo replica set, business-svc, gateway)

## Expected Deliverable

1. The gate passes (JaCoCo ≥ 80%); the workflow is green.
2. With `docker compose up --wait` and the `angelux-dev` Entra tenant: `/api/auth/login?returnTo=/business` → Entra → back with a session; `/api/auth/session` returns the user and memberships (bootstrap triggered); `/api/v1/me` forwards with the token; logout clears the session; `document.cookie` shows nothing.
3. A `POST` without the CSRF header → `403`; outside the `local` profile, a request without `X-Origin-Verify` → `403`; `/api/health` → `{ status, version }`.
