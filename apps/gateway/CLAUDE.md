# gateway (`java-remote`)

`gateway` is a reactive Spring Boot WebFlux remote (Backend-for-Frontend) between `web` and `business-svc, ai-engine` (see `.agent-os/product/architecture.md`). It authenticates every request (Entra External ID sign-in and cookie session; DEC-020), orchestrates and aggregates downstream calls, maps downstream models to the frontend contract, and exposes a documented REST API. It owns no business data: its only persistence is the Spring Session store in MongoDB (database `gateway`, technical data only; DEC-020), and a change that needs a business table, collection, or stored field belongs in a downstream service.


Trust this file; fix it through `/agent-os:sync` when wrong. Code patterns: `.agent-os/stacks/gateway/patterns.md`.

## Stack

| Area | Choice |
|---|---|
| Language / runtime | Java 21 (Gradle toolchain) |
| Framework | Spring Boot 3.x WebFlux on Netty, Project Reactor (`Mono` / `Flux`) end to end |
| Routing | Functional `RouterFunction` beans, documented inline with `SpringdocRouteBuilder` (springdoc-openapi WebFlux) |
| Auth | Spring Security OAuth2 Client (OIDC code + PKCE, confidential client), tokens server-side in Spring Session stored in MongoDB, HttpOnly `__Host-` session cookie, one `SecurityWebFilterChain` (DEC-020) |
| Downstream | One `WebClient` bean per downstream, built from the injected `WebClient.Builder`; Resilience4j (`resilience4j-reactor`) |
| Validation | Jakarta Bean Validation, invoked explicitly in handlers |
| Code generation | Lombok, MapStruct |
| Tests | JUnit 5, Mockito, Reactor Test (`StepVerifier`), `WebTestClient`, spring-security-test, OkHttp `MockWebServer` |
| Quality | Checkstyle, PMD, SpotBugs, JaCoCo |

Exact versions: `build.gradle` and `gradle/libs.versions.toml`.

## Commands

Run from `apps/gateway`.

```bash
./gradlew build                                # compile + tests + coverage verification
./gradlew checkstyleMain pmdMain spotbugsMain  # static analysis, clean for touched code
./gradlew bootRun                              # run locally on 8080
./gradlew test --tests "*OrdersHandlerTest"    # single test class
```

Local: `/api/health`, `/swagger-ui.html` on `8080`; actuator only on the management port. Config: `application.yml` plus git-ignored `application-local.yml`.

## Layout

```
src/main/java/com/angelux/gateway/
├── Application.java
├── config/      WebClient beans (one per downstream), security, OpenAPI, @ConfigurationProperties
├── security/    JWT to identity conversion, IdentityService, authorization helpers
├── routes/      RouterFunction beans, one *Router per feature (and HealthRouter)
├── common/      ApiResponse, ApiErrors, paging, shared constants
└── {feature}/   One package per feature: handler/ service/ client/ model/ mapper/
src/test/java/...  Mirrors main, one test class per production class
```

Only shared infrastructure goes in `config/`, `security/`, or `common/`.

## Flow

```
Router (routes/*Router: path, accept, OpenAPI metadata)
  -> Handler ({feature}/handler: identity, validation, maps result and errors to ServerResponse)
    -> Service ({feature}/service: resource authorization, orchestration, Mono.zip, mapping)
      -> Client ({feature}/client: WebClient + timeout + circuit breaker, maps downstream errors)
        -> Downstream service
```

Status mapping: invalid input `400`; no or invalid token `401` (Spring Security); not allowed `403`; empty result `404`; meaningful downstream `4xx` (`404`, `409`) propagated; downstream unavailable, timed out, or circuit open `503`; anything else `500`. Envelope and details: `.claude/rules/gateway-api.md`.

## Rules

- **Reactive:** return `Mono`/`Flux` through every layer; `Mono.zip` for independent calls, `flatMap` for dependent ones. Never `.block()`, `.blockFirst()`, `.toFuture().get()`, `Thread.sleep`, or `.subscribe()` in request code. An unavoidable blocking library goes in `Mono.fromCallable(...).subscribeOn(Schedulers.boundedElastic())` with a comment. No `ThreadLocal` for request state (Reactor `Context`)
- **Security chain:** one `SecurityWebFilterChain` with `anyExchange().authenticated()` and an allowlist of the health route and probes only. No disabled CSRF or CORS wider than an exact origin allowlist without a decision record
- **Identity:** resolve the caller at the start of every handler chain through `IdentityService` (backed by `ReactiveSecurityContextHolder`), never from headers, query, or body. Check scopes/roles and the resource-level rule before calling downstream; a failed check returns `403` without any downstream call
- **Pass-through exception (Business routes):** for `/api/v1/organizations/{organizationId}/**`, `/api/v1/me`, and `/api/ai/**` the gateway authenticates (Entra External ID cookie session) and allowlists the route; organization membership and resource authorization are enforced downstream (business-svc `IOrganizationAccess`, non-member `404`; ai-engine through business-svc tools). Never forward an unauthenticated request. Sessions, CSRF, and support sessions: `.agent-os/product/security.md`
- **Outbound identity:** set tenant and identity headers sent downstream from the validated token and strip client-supplied copies. Forward the caller's token only to a trusted internal downstream; client-credentials tokens otherwise
- **Downstream calls:** per-downstream Resilience4j circuit breaker plus Reactor Netty `responseTimeout` and `.timeout(...)`; map failures to domain exceptions in the client (`DownstreamUnavailableException`, not-found as `Mono.empty()`, meaningful `4xx` as `DownstreamClientException`) so handlers never see `WebClientResponseException`. Retry only idempotent verbs with a small `Retry.backoff(...)` and never on `4xx`. Optional data in aggregates degrades instead of failing the response
- **Dates:** `Instant` / `OffsetDateTime` (UTC), `LocalDate` for calendar dates; inject a `Clock`. Never `java.util.Date` or `LocalDateTime` for new timestamps, except DTOs that mirror a downstream's timezone-less values (don't change those without an explicit request)
- **Logging:** SLF4J positional placeholders labelled `key={}` (`LOG.warn("Downstream rejected request, service={} status={}", "orders", status)`); exception as the last argument; correlation id in the MDC via context propagation

## Don't use

| Don't use | Use instead |
|---|---|
| `@RestController`, `@GetMapping`, Spring MVC | `RouterFunction` beans with `SpringdocRouteBuilder` |
| `RestTemplate`, `new WebClient` per call | The injected `WebClient` bean of that downstream |
| `@Operation` / `@ApiResponse` on handlers | Inline OpenAPI metadata in the router |
| A business database, ORM, or message broker (the Spring Session store is the only exception) | A downstream service that owns the data |
| Maven, a global Gradle install | The `./gradlew` wrapper |

## Done

Gate passes (build plus static analysis); required tests exist (`.claude/rules/gateway-testing.md`); Swagger UI renders the new or changed route; security configuration covers any new route needing a specific rule. PR call-outs: security configuration, routes and access rules, new downstream dependencies, config or secret changes, breaking contract changes.

## Known deviations

- Spring Session in MongoDB (database `gateway`, technical data only; DEC-020)
- No caching layer and a single consumer (`web`, no internal/external profiles) — not needed in this project
- Resource-level authorization is not done in the gateway for the Business pass-through routes — business-svc owns organization membership (`IOrganizationAccess`); see the pass-through exception in Rules

## Spec & task requirements

- New or changed routes: `sub-specs/api-spec.md` per `.agent-os/playbooks/architecture/api-conventions.md`: route, verb, authorization rule (scopes and resource-level check), parameters with limits, every status code, and the downstream call(s) behind it
- A few routes: a route table in `technical-spec.md` may replace `sub-specs/api-spec.md`
- New downstream: `WebClient` bean, timeouts, circuit breaker, error mapping, configuration properties, and its contract recorded in `.agent-os/product/architecture.md`
- Persistence requests beyond the session store: push back; business data belongs to a downstream service (`.agent-os/playbooks/architecture/microservices.md`)
- New or changed routes get `automation` API specs with tags (`@regression`, `@smoke` for the critical path, `401`/`403` checks)

## Common issues

| Symptom | Cause | Fix |
|---|---|---|
| Dependencies look stale | Gradle cache | `./gradlew --refresh-dependencies clean build` |
| `./gradlew` permission denied (Linux/macOS/CI) | The wrapper lost its executable bit | `git update-index --chmod=+x gradlew` and commit |
