# Spec: Business Service Skeleton

> Created: 2026-11-27 · Revised: 2026-11-29 (DEC-016, DEC-019, DEC-020) · Status: Planning · Order: 06 · Roadmap: Stage 1 - business-svc

## Overview

Create `services/business-svc` (.NET modular monolith, MongoDB) per the `net-services` skeleton:

- module boundaries enforced by tests and Entra External ID token validation
- organization authorization (`IOrganizationAccess`)
- the **Organizations** module: users, organizations, memberships, invite-only bootstrap, invitations, preferences, and business templates (profile → modules, contact kinds, stages, custom fields)

## User Stories

- As the owner, I sign in for the first time and get the Angelux organization as `OWNER`.
- As an invited person, I join the organization that invited me; a non-invited person gets no organization ("pendiente de aprobación").
- As an owner, I apply a business template and adjust its modules, contact kinds, stages, and custom fields.

## Scope

1. Skeleton (profile steps 1-7), replica-set MongoDB, `Dockerfile`, CI, Dependabot `nuget`, CodeQL `csharp`
2. `Modules/{Organizations,Inbox,Notes,Tasks,Contacts,Finance,Marketing,Sales}` + NetArchTest (only Organizations has code)
3. Auth (Entra tokens), `IOrganizationAccess`, `permissions.json`
4. Organizations API, templates catalog, `grant-membership` command

## Expected Deliverable

1. The gate passes (Testcontainers replica set, coverage ≥ 80%); the workflow is green.
2. Local: `/api/health` → `{ status: "UP", version: "local" }`; `/api/v1/me` `401` without a token, then `PENDING_APPROVAL` for a non-invited token and `ACTIVE` with memberships for an owner or invitee; a non-member on `/organizations/{id}` gets `404`.
3. Applying a template stores the configuration; invalid custom-field definitions are rejected.
