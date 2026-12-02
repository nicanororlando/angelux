# Technical Spec: Gateway Skeleton

Follow `<agent-os plugin>/stacks/java-remote/profile.md` › Skeleton and `apps/gateway/CLAUDE.md` and `.claude/rules/gateway-*.md` (no cache, single consumer). Security: `security.md` §1. **Project deviation (DEC-020):** the gateway stores sessions (MongoDB `gateway`, technical data only) and acts as an OAuth2 **client**, not only a resource server.

## Authentication

- **Spring Security OAuth2 Client** (WebFlux):
  - registration `entra`: issuer `ENTRA_AUTHORITY`, client `ENTRA_CLIENT_ID` + `ENTRA_CLIENT_SECRET`, PKCE
  - scopes `openid profile email offline_access {ENTRA_API_SCOPE}`; redirect `/api/auth/callback`
- **Routes:**

| Route | Behavior |
|---|---|
| `GET /api/auth/login?returnTo=` | `returnTo` must be a relative path starting with `/business` (else `/business`); starts the code flow |
| `GET /api/auth/callback` | Completes the flow, **rotates the session id**, calls business-svc `POST /me/bootstrap` with the access token, redirects to `returnTo` (or `/business/pendiente` if `PENDING_APPROVAL`) |
| `GET /api/auth/session` | `200 { authenticated: true, user { id, email, name }, status, memberships, activeOrganizationId, preferences }` or `200 { authenticated: false }`; never `401` (so the web can decide) |
| `POST /api/auth/active-organization` `{ organizationId }` | Must be one of the memberships; stored in the session |
| `POST /api/auth/logout` | CSRF-checked; invalidates the session, clears the cookie, returns the Entra end-session URL for the web to navigate to |

- **Session:**
  - Spring Session reactive MongoDB (`MONGODB_SESSIONS_URI`, database `gateway`) holds the authorized client (access + refresh tokens), user, and active organization
  - cookie `__Host-angelux_sid` (`Path=/`, `HttpOnly`, `Secure`, `SameSite=Lax`); `local` profile: `angelux_sid` without `Secure` (tested so it can't activate elsewhere)
  - idle 30 min, absolute 12 h (an attribute checked by a filter)
- **Token relay:** `ServerOAuth2AuthorizedClientExchangeFilterFunction` attaches the access token to downstream `WebClient` calls and refreshes it with the refresh token; a refresh failure → session invalidated → `401 session_expired`.

## Filters (order: origin-verify → correlation → rate limit → CSRF → security)

- **Origin-verify:** outside `local`, every request on the public port needs `X-Origin-Verify` equal to `ORIGIN_VERIFY_TOKEN` or, during a rotation, `ORIGIN_VERIFY_TOKEN_PREVIOUS` (constant-time compare), else `403`.
- **Probes:** Actuator liveness and readiness on a separate management port (`MANAGEMENT_SERVER_PORT=8081`, not exposed by the ingress), so Container Apps probes don't need the origin header; `/api/health` stays on the public port behind origin-verify (used by automation through Vercel).
- **CSRF:** unsafe methods need `X-Requested-With: angelux-web` and `Origin`/`Referer` ∈ `GATEWAY_ALLOWED_ORIGINS`, else `403 csrf_rejected`.
- **Headers:** `Cache-Control: no-store` on `/api/**` except health; `X-Correlation-Id` read or generated, forwarded, and returned.
- **Rate limits:**
  - shared across replicas: MongoDB fixed-window counters (database `gateway`, TTL), not in-memory
  - keys: client IP (first trusted hop, `GATEWAY_TRUSTED_PROXY_HOPS`), session, and active organization
  - `/api/auth/**` 20/min per IP; `/api/**` 300/min per session and 1,200/min per organization (noisy-neighbor guard)
  - if the counter store is slower than 50 ms, the request passes and a metric and log record it (fail open)

## Forwarders

- **`BusinessForwarder`:** `/api/v1/**` → `BUSINESS_SVC_BASE_URL`, filtered by an allowlist generated at build time from `packages/contracts/business-svc.openapi.json` (stale-check test; unlisted → `404`).
  - forwards the token, `If-Match`, correlation id, and body (≤ 1 MB)
  - 5 s timeout; breaker; `GET`-only retries; envelopes and statuses pass through; timeouts and `5xx` → `503 upstream_unavailable`
  - **SSE routes** (marked in the allowlist, e.g. spec 13 `boards/{bid}/events`): streamed without buffering, no response timeout, an idle timeout of 45 s (heartbeats every 20 s), and a maximum of 30 min before the client reconnects
- **`AiForwarder`:** `/api/ai/**` → `AI_ENGINE_BASE_URL` (disabled until spec 12 via config); SSE streamed through without buffering; 60 s timeout; body ≤ 256 KB. It sets `X-Organization-Id` from the session's active organization (any client-supplied value is stripped); ai-engine still verifies the membership.
- **Authorization boundary:** the gateway authenticates and allowlists; organization and resource authorization happen downstream (`apps/gateway/CLAUDE.md` exception).

## Local stack

Root `compose.yaml` + `.env.example`:
- `mongo:7 --replSet rs0` (init), `business-svc` (5080), `gateway` (8080, `local` profile)
- local sign-in uses the `angelux-dev` External ID tenant (spec 08 creates it), with secrets in `.env.local`

## CI & variables

- `gateway-ci.yml` (`PATHS` include `compose.yaml`, `packages/contracts/`); Dependabot `gradle`; CodeQL `java-kotlin`.
- Variables: `ENTRA_AUTHORITY`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET`, `ENTRA_API_SCOPE`, `MONGODB_SESSIONS_URI`, `GATEWAY_ALLOWED_ORIGINS`, `GATEWAY_TRUSTED_PROXY_HOPS`, `ORIGIN_VERIFY_TOKEN`, `ORIGIN_VERIFY_TOKEN_PREVIOUS`, `BUSINESS_SVC_BASE_URL`, `AI_ENGINE_BASE_URL`, `MANAGEMENT_SERVER_PORT`, `OTEL_EXPORTER_OTLP_ENDPOINT`.

## Security tests

- open-redirect `returnTo`
- session rotation at login; idle and absolute expiry
- cookie attributes per profile
- CSRF and origin rejections; origin-verify
- no token or cookie value in logs
- refresh failure → `401`
- unlisted route `404`; downstream error mapping

## Instruction impact (after)

`apps/gateway/CLAUDE.md` project specifics (OAuth2 client + session store deviation, filters, compose); the `CLAUDE.md` commands; the roadmap.
