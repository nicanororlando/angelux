# Technical Spec: Business Service Skeleton

Follow `<agent-os plugin>/stacks/net-services/profile.md` › Skeleton and `services/business-svc/CLAUDE.md` and `.claude/rules/business-svc-*.md` (no Redis, no outbound HTTP yet). Security: `.agent-os/product/security.md` §1-2.

## Structure

- **Modules:** `src/Business.Api/Modules/{Module}/` with `Public/` (the only cross-module surface) + `{Module}Module.cs`; `Common/` (envelope, `ApiError`, offset/limit pagination, exception handler, `Money`, soft delete) and `Infrastructure/{Mongo,Auth,Audit}`; `tests/Business.ArchitectureTests`.
- **Module contract (DEC-026):**
  - each module's `{Module}Module.cs` implements `IBusinessModule { Name, PermissionArea, MapEndpoints, Lifecycle }`
  - `IModuleLifecycle`: `ExportAsync(organizationId)`, `PurgeAsync(organizationId)`, and its retention policies (used by organization offboarding)
  - an architecture test fails if a module misses any part
- **Domain events (`Infrastructure/Outbox`):**
  - cross-module reactions use events written to the `outbox` collection in the same transaction as the change
  - a dispatcher (lease lock, retries with backoff, at-least-once) runs in-process `IDomainEventHandler<T>` handlers, which must be idempotent
  - spec 14 adds the ai-engine ingestion handler
- **Audit copy:** `Infrastructure/Audit` also emits every audit event as a structured log record (category `audit`, ids only) for the immutable copy (spec 08).
- **MongoDB:** replica set (`docker-compose.yml`: `mongo:7 --replSet rs0` + init health check; Testcontainers replica set), database `business`; a transaction smoke test.
- **Common document fields:** public UUID `id`, `organizationId` (except `users`), `createdAt`, `updatedAt`, `createdBy`, `version`, `deletedAt?` (30-day purge job later); `[BsonIgnoreExtraElements]`. A query helper fails tests when a filter on an organization-owned collection lacks `organizationId`.

## Auth

- **JwtBearer** for Entra External ID:
  - authority `Auth__Authority` (`https://{tenant}.ciamlogin.com/{tenantId}/v2.0`); audience `Auth__Audience` (the API app registration)
  - `RS256`; 1 min skew
  - user tokens need scope `Business.Access` (`scp`); app-only tokens need an app role in `roles` (`Inquiries.Write` in spec 11, `Ingest.Write` in spec 14)
  - `UserPolicy` (the default) rejects app-only tokens; `AppRolePolicy(role)` for internal routes; `Auth__AllowedClientIds` checks `azp`
- **Email:** from the access token's `email` optional claim (configured on the API app registration in spec 08; External ID local accounts verify the email at sign-up). Lower-cased; never logged.
- **`IOrganizationAccess.RequireAsync(organizationId, action)`:** non-member → `404`; missing action → `403`. Roles: `OWNER ADMIN MEMBER VIEWER`.
- **Area-scoped actions (DEC-026):**
  - `{area}:read|write|delete` per permission area: `notes` (notes, boards), `tasks`, `contacts`, `finance` (invoices, expenses, payments, budgets, rates, dashboard, and their files), `marketing`, `sales`, `inbox`
  - plus `members:manage`, `organization:manage`, `agents:use`, `agents:audit`
  - a module's endpoints require its own area's actions; a new module adds its area to the fixture (module contract)
- **Role defaults** in `packages/contracts/fixtures/permissions.json` (created here; the web tests read it too):
  - `OWNER` and `ADMIN`: everything
  - `MEMBER`: read and write on every area except `finance` (none by default); delete only on `notes` and `tasks`; `agents:use`
  - `VIEWER`: read on every area except `finance`
- **Per-organization overrides:** `configuration.rolePermissions { MEMBER|VIEWER: { grant[], revoke[] } }` (only `{area}:*` actions; `OWNER` and `ADMIN` can't be changed), validated against the fixture, audited `ROLE_PERMISSIONS_CHANGED`. Effective actions = defaults + grant − revoke.

## Organizations module

### Collections

| Collection | Fields | Indexes |
|---|---|---|
| `users` | `subject`, `email`, `name?`, `preferences { locale: es\|en, theme: SYSTEM\|LIGHT\|DARK }`, `status` (`ACTIVE`, or `PENDING_APPROVAL` when invite-only blocks it) | `subject` unique, `email` |
| `organizations` | `name`, `defaultCurrency` (`ARS` default; `ARS\|USD`), `timezone` (`America/Argentina/Buenos_Aires`), `locale` (`es`), `profile`, `configuration`, `entitlements` (all on) | |
| `memberships` | `organizationId`, `userId`, `role` | `organizationId+userId` unique, `userId` |
| `invitations` | `organizationId`, `email`, `role`, `invitedBy`, `expiresAt` (14 days), `acceptedAt?` | `organizationId+email` unique (open) |
| `auditEvents` | `organizationId`, `actorId`, `type` (`MEMBER_ADDED`, `ROLE_CHANGED`, `MEMBER_REMOVED`, `TEMPLATE_APPLIED`, `INVITATION_CREATED`...), `targetId`, `at` | `organizationId+at` |

- `profile`: `industry`, `businessModel` (`B2B\|B2C\|BOTH`), `offers` (`PRODUCTS\|SERVICES\|BOTH`), `hasSuppliers`, `teamSize`
- `configuration`: `templateId`, `modules[]` (`NOTES TASKS CONTACTS INVOICES EXPENSES BUDGETS MARKETING SALES INBOX`), `contactKinds[]` (`CLIENT SUPPLIER PROSPECT`), `pipelineStages[] { key, label { es, en }, kind: OPEN|WON|LOST, order }`, `customFields[] { key, label { es, en }, type: TEXT|NUMBER|DATE|SELECT|BOOLEAN, options?, required, appliesTo: CONTACT|OPPORTUNITY|TASK }` (≤ 30 per entity, keys `^[a-z][a-zA-Z0-9]{1,30}$`)

### Templates

A code catalog `Templates/*.json`: `GENERIC`, `SERVICES_B2B`, `AGENCY`, `RETAIL_PRODUCTS`, each with default modules, kinds, stages, custom fields, and expense/income categories (used in spec 16). `recommend(profile)` is a pure, tested function.

### Endpoints (`/api/v1`)

| Route | Auth | Result |
|---|---|---|
| `GET /me` | user | `{ user, status, memberships: [{ organizationId, name, role }], preferences }`; `404 user_not_found` before bootstrap |
| `POST /me/bootstrap` | user (empty body) | Idempotent per `subject`. Email ∈ `Bootstrap__OwnerEmails` → ensure the organization `Bootstrap__AngeluxOrganizationId` ("Angelux") and add `OWNER`. Else open invitations for the email → accept them. Else email ∈ `Signup__AllowedEmails` → new organization (`OWNER`, no template yet). Else status `PENDING_APPROVAL`, no organization. `201` the first time, `200` after; `409` on a lost race |
| `PATCH /me/preferences` | user | locale, theme |
| `GET/PATCH /organizations/{id}` | member / `organization:manage` | name, currency, timezone, locale |
| `GET /templates` | user | catalog with labels in es/en |
| `POST /templates/recommend` | user | `{ profile }` → `templateId` + preview configuration |
| `PUT /organizations/{id}/configuration` | `organization:manage` | `{ profile, templateId, overrides }` → validated configuration; audit `TEMPLATE_APPLIED` |
| `GET /organizations/{id}/members`, `PATCH .../members/{userId}` (role), `DELETE .../members/{userId}` | member / `members:manage` (only an `OWNER` grants `OWNER`; the last `OWNER` can't be removed) | |
| `POST/GET/DELETE /organizations/{id}/invitations` | `members:manage` | |

**Maintenance:** `dotnet Business.Api.dll grant-membership --organization --email --role [--create-organization {name}] [--reset]`; `--create-organization` creates an organization without a template (for onboarding tests); `--reset` deletes that organization's business records (only organizations flagged `isTestFixture`). Refuses to run when `ASPNETCORE_ENVIRONMENT=Production` (automation identities in non-prod).

## CI & contracts

- `business-svc-ci.yml` `PATHS`: `^(services/business-svc/|packages/contracts/|compose\.yaml$)`; `web-ci.yml` `PATHS` adds `packages/contracts/`.
- Dependabot `nuget`; CodeQL `csharp`.
- OpenAPI `packages/contracts/business-svc.openapi.json` (stale test).

## Variables

`Auth__Authority`, `Auth__Audience`, `Auth__AllowedClientIds`, `Mongo__ConnectionString`, `Bootstrap__OwnerEmails`, `Bootstrap__AngeluxOrganizationId`, `Signup__AllowedEmails`, `OTEL_EXPORTER_OTLP_ENDPOINT`.

## Security tests

- Tokens: wrong key or audience, app-only token on a user route, user token without scope, expired, `HS256`/`none`
- BOLA (non-member `404`), role escalation (`ADMIN` granting `OWNER`), last-`OWNER` removal
- Invite-only: a non-invited user creates nothing
- Custom-field definition limits; mass assignment on `configuration`

## Instruction impact (after)

`services/business-svc/CLAUDE.md` (durations, modules, auth rules); the `CLAUDE.md` commands; the roadmap.
