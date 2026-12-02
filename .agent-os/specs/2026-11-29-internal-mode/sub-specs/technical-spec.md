# Technical Spec: Internal Mode (Support Access)

Decision: DEC-025. Security: `security.md` §1 (support access row) and §2. Builds on specs 06-09 (organizations, permissions, gateway session, Business area) and touches every business module through one endpoint convention.

## Platform roles (infra)

- App roles on `angelux-api`: `Platform.Support` and `Platform.Admin` with `allowedMemberTypes: User` (the existing `Inquiries.Write` and `Ingest.Write` stay `Application` only).
- Assignments from the HCP variable `platform_staff` (Entra object id → role) per environment; no emails in the repository.
- A Terraform precondition fails if a platform-role user is in the `automation-identities` group in prod, so staff always have MFA. In n2a, one automation identity gets `Platform.Support` for tests.
- `Platform.Admin` includes everything `Platform.Support` can do.

## Permissions (`packages/contracts/fixtures/permissions.json`)

- New action `support:grant` (`OWNER` only).
- New section `supportScopes`: `READ` = every `{area}:read`; `READ_WRITE` = every `{area}:read` and `{area}:write` (DEC-026 areas).
- **Effective actions in a support session** = actions of `actAsRole` ∩ actions of the grant scope. Support sessions never get any `{area}:delete`, `members:manage`, `organization:manage`, `support:grant`, `agents:use`, or `agents:audit`.

## business-svc

### Support access per endpoint (default deny)

- Every organization-scoped endpoint declares `.SupportAccess(Read | Write | Denied)` (endpoint metadata). An architecture test enumerates all endpoints and fails if any lacks it.
- **Always `Denied`** (the same lines as the agents' `DESTRUCTIVE`/`FINANCIAL`/`EXTERNAL` classes in `security.md` §5, plus account security):
  - every `DELETE` endpoint
  - members, roles, invitations, configuration and templates, organization settings, support grants
  - financial postings: invoice send and cancel, payments create and delete, expense record, exchange-rate overrides
  - exports and organization offboarding
- Allowed `Write` examples: editing contacts, notes, boards, tasks, campaigns, opportunities, and drafts.
- Passwords, MFA, and sign-in methods live only in Entra and have no Angelux endpoint, so a support session can never reach them.

### `Modules/Platform`

- **`supportGrants`:**
  - fields: `{ organizationId, scope (READ READ_WRITE), grantedBy, createdAt, expiresAt, revokedAt?, revokedBy?, requestId? }`
  - at most one active grant per organization; duration 1-72 h (default 24 h)
  - writes audit `SUPPORT_GRANT_CREATED` / `SUPPORT_GRANT_REVOKED` in the organization's `auditEvents`
- **`supportAccessRequests`:**
  - fields: `{ organizationId, requestedBy, scope, reason (10-500), status (PENDING ACCEPTED REJECTED EXPIRED), createdAt, expiresAt (7 days) }`
  - the owner sees the reason and "Equipo Angelux", never the staff member's name or email
- **`supportSessions`:**
  - fields: `{ staffUserId, organizationId, grantId, actAsRole (ADMIN MEMBER VIEWER), scope, reason (10-500), ticketRef?, startedAt, expiresAt, endedAt?, endReason (EXIT EXPIRED GRANT_REVOKED SUSPENDED) }`
  - `expiresAt` = min(grant `expiresAt`, start + 60 min); one active session per staff member
  - starting a session in an organization the staff member already belongs to → `409 already_member`
- **`supportAccessLog`** (internal only):
  - one entry per request in a support session: `{ supportSessionId, staffUserId, organizationId, method, routeTemplate, resourceIds, status, at, correlationId }`
  - no bodies or field values
  - append-only: no update or delete endpoint; a 2-year TTL
- **`platformAuditEvents`:** session start and end, access requests, suspension, and entitlement changes, with reasons.

### Access resolution (`IOrganizationAccess`)

1. The caller is a member: the normal role path (the support header is ignored).
2. Otherwise, `X-Support-Session-Id` is present: the session must belong to the caller (`sub`) and the target organization, not be ended or expired, and its grant must be active and the organization not suspended. The check is cached ≤ 10 s, so a revoke takes effect within 10 s.
3. The effective actions apply, then the endpoint's `SupportAccess` declaration is checked.
4. Failures:
   - no grant → `403 support_grant_required`
   - session ended → `403 support_session_ended`
   - denied endpoint → `403 support_action_denied`
   - anything else → `404` (as today)

### Attribution

- Writes in a support session store `updatedBy { userId, actorType: SUPPORT }`; `auditEvents` gain `actorType` (`USER AGENT SUPPORT PLATFORM`) and `supportSessionId?`.
- The client UI shows "Soporte Angelux", never the staff member's name.

### Organizations module changes (through `Public/IOrganizationAdmin`)

- `organizations.status`: `ACTIVE SUSPENDED` (`suspendedReason`, `suspendedAt`, `suspendedBy`)
  - suspended → every member request gets `403 organization_suspended`
  - `/me` reports the status per membership, so ai-engine refuses too
  - active support sessions end with `endReason: SUSPENDED`
- `entitlements.disabledModules[]` (additive): a disabled module behaves like a module outside the configuration (navigation hidden, API `404`). `entitlements.features.agents` already exists (spec 12).
- `/me` adds `platformRoles[]` from the token's `roles` claim.

### Endpoints

**Client side** (`/api/v1/organizations/{id}`):

| Route | Auth |
|---|---|
| `GET support-grant` | `OWNER`, `ADMIN` |
| `POST support-grant` `{ scope, durationHours, requestId? }` | `support:grant` |
| `DELETE support-grant` | `support:grant` |
| `GET support-access-requests`, `POST .../{rid}/reject` | `support:grant` |

**Platform side** (`/api/v1/platform`, `PlatformPolicy(role)`: a user token with `scp` `Business.Access` and a `roles` claim; app-only tokens are rejected):

| Route | Role |
|---|---|
| `GET organizations?search&status&offset&limit` → name, id, createdAt, templateId, members count, status, active grant and expiry, pending request, entitlements (no business records) | Support |
| `GET organizations/{id}` | Support |
| `POST organizations/{id}/access-requests` `{ scope, reason }` | Support |
| `POST support-sessions` `{ organizationId, actAsRole, reason, ticketRef? }` → `{ id, organizationId, organizationName, scope, actAsRole, expiresAt }` (10 per hour per staff member) | Support |
| `DELETE support-sessions/current` | Support |
| `PATCH organizations/{id}/entitlements` `{ features.agents?, disabledModules? }` + `reason` | Admin |
| `POST organizations/{id}/suspend` `{ reason }`, `POST organizations/{id}/reactivate` | Admin |
| `GET health/summary` | Support |
| `GET support-log?organizationId&staffUserId&from&to&offset&limit` and `GET support-sessions?...` | Admin |

`health/summary` returns:
- `ExchangeRateJob` (last run, status, last rate date, flagged)
- outbox (backlog, oldest age)
- files (`PENDING_SCAN` count and oldest; cleanup job last run)
- ai-engine `/api/health` (through the existing ingest client, 2 s timeout)
- Grafana dashboard links from configuration

## gateway

- **Step-up:** `GET /api/auth/step-up?returnTo=` restarts the code flow with `prompt=login` and stores `authTime` (from the ID token's `auth_time`) in the session. `POST /api/v1/platform/support-sessions` requires `authTime` ≤ 10 min, else `401 step_up_required`.
- **Session state:**
  - on a successful start, the gateway stores `supportSession` in the user's session and sets the active organization to the target
  - `DELETE support-sessions/current`, expiry, or any `support_session_ended` / `organization_suspended` response clears it and restores the previous active organization
- **Headers:** the gateway adds `X-Support-Session-Id` to business-svc calls while a support session is active, and strips any client-supplied value.
- **Agents blocked:** `/api/ai/**` → `403 support_agents_disabled` while a support session is active.
- **`GET /api/auth/session`** adds `platformRoles` and `supportSession { organizationId, organizationName, scope, actAsRole, expiresAt }`.
- Allowlist: `/api/v1/platform/**` comes from the OpenAPI document like every route. Platform authorization happens downstream (the `apps/gateway/CLAUDE.md` exception is extended).

## Web

- **`/interno/*`** (lazy area `src/internal`):
  - guarded by `RequirePlatformRole` and mounted only when `/config.json` has `features.internal`, on in n2a and prod
  - `src/internal` imports only shared UI and `src/app`; public code and `src/business` never import it (boundary rule)
  - pages:
    - **Organizaciones:** list with search and status; detail with "Solicitar acceso", "Entrar como soporte" (role picker, reason, optional ticket, step-up redirect when needed), and, for Admin only, the switches and suspension, each requiring a reason
    - **Salud:** the summary with states and Grafana links
    - **Registro de soporte** (Admin): sessions and log with filters
  - the user menu shows "Modo interno" when `platformRoles` isn't empty
- **Support session inside `/business/*`:**
  - `RequireAuth` accepts an active `supportSession` without a membership
  - `can()` uses the effective actions from `permissions.json`; hidden or disabled actions show "No disponible en modo soporte"
  - a persistent `SupportBanner` (warning tokens, `role="status"`) shows: organization, "Lectura" or "Lectura y escritura", "como {rol}", minutes left, and "Salir del modo soporte"
  - the agent button is hidden
  - on `support_session_ended`, a dialog explains the reason and returns to `/interno`
- **Client Settings → "Acceso de soporte"** (`OWNER`; `ADMIN` read-only):
  - pending requests (reason, scope; Aceptar opens the grant form, Rechazar)
  - the grant form (scope; duration 1, 4, 24, or 72 h)
  - the active grant with its expiry and "Revocar ahora"
  - copy explains what support can and can't do
  - the support access log is not shown (owner's decision, DEC-025)
- **Suspended organization page** for members: a message with the public contact link.
- Copy in es/en, axe light/dark.

## Infra & observability

- App roles, `platform_staff` assignments, and the precondition (see Platform roles).
- Grafana alert rules:
  - every **prod** support session start and every suspension notifies the Angelux owner (email contact point)
  - more than 5 support sessions per staff member per day → warning
- `config.json` gains `features.internal`.

## Notes

- **Automation:** `security/support.spec.ts` (n2a; identities `AUTOMATION_SUPPORT_*` and the existing writer as `OWNER`):
  - no grant → `403`
  - READ grant: write → `403`
  - READ_WRITE grant: edit works; delete, invoice send, members, template, and `/api/ai` → `403`
  - revoke → `support_session_ended` (polled with `expect.poll`, no sleeps)
  - spoofed `X-Support-Session-Id` from the client is stripped
  - a non-platform user calling `/api/v1/platform/*` → `403`

  `ui/internal.spec.ts`: console pages, banner, exit. prod: `@smoke @readonly` `GET /api/v1/platform/health/summary` with a platform identity only if one is approved for automation (else n2a only).
- **Instruction impact:**
  - **before:** `apps/gateway/CLAUDE.md` exception adds `/api/v1/platform/**`; `apps/web/CLAUDE.md` adds the `src/internal` area and the boundary rule
  - **after:** `services/business-svc/CLAUDE.md` (the `SupportAccess` convention and the Platform module), `security.md`, `delivery.md` (variables and identities), `CLAUDE.md`, the roadmap
