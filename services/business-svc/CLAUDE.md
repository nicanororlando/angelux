# business-svc (`net-services`)

`business-svc` is an ASP.NET Core minimal API that owns its data (database `business`) and enforces the business rules and integrity on it (see `.agent-os/product/architecture.md`). Called by `gateway, ai-engine` (ai-engine with the user's forwarded token, as an agent tool). It is never called directly by browsers; browser traffic arrives through a remote/BFF. It exposes the versioned REST API described by OpenAPI, validates the caller's JWT, authorizes every endpoint, and calls other services resiliently. It must not reach into another module's or service's data.

Trust this file; search the code only when something here is missing or wrong, then fix it through `/agent-os:sync`. Code patterns: `.agent-os/stacks/business-svc/patterns.md` (read when you add a new kind of building block).

## Stack

| Area | Choice |
|---|---|
| Runtime | Current .NET LTS (see `TargetFramework` and `global.json`) |
| Web | Minimal APIs with `MapGroup` and `TypedResults`; no MVC controllers |
| Data | MongoDB with the official `MongoDB.Driver`; a repository per aggregate |
| Auth | `JwtBearer`, named policies, fallback policy requiring an authenticated user |
| Outbound HTTP | Typed clients from `IHttpClientFactory` + `AddStandardResilienceHandler` |
| Validation | FluentValidation through an endpoint filter |
| Config | Options pattern with `ValidateOnStart()` |
| Tests | xUnit, NSubstitute, `WebApplicationFactory<Program>`, Testcontainers, `FakeTimeProvider` |
| Quality | Nullable, `TreatWarningsAsErrors`, .NET analyzers (`latest-recommended`), `.editorconfig`, `dotnet format`, central package management (`Directory.Packages.props`) |

## Commands

Run from `services/business-svc`. Local: `http://localhost:5080/api/health`, `/openapi/v1.json`. The local database comes from `docker compose up`.

```bash
dotnet restore
dotnet run --project src/Business.Api
dotnet build -warnaserror && dotnet test && dotnet format --verify-no-changes   # gate; tests need Docker (Testcontainers)
dotnet test --filter "FullyQualifiedName~{TestName}"
```

## Layout

```
src/Business.Api/
├── Program.cs                  Composition root only: services, middleware, MapXxxEndpoints()
├── Features/{Feature}/         Vertical slice: Endpoints, Service, Repository, Validator, Registration, Models/
├── Infrastructure/             Persistence (DbContext/Mongo, migrations), Http, Auth (policies, HasScope, ICurrentUser)
└── Common/                     ApiResponse, ApiErrors, paging, GlobalExceptionHandler
tests/Business.UnitTests, tests/Business.IntegrationTests
```

Modular monolith: group features under `Modules/{Module}/`, with `Public/` as the only surface other modules may use, and one NetArchTest architecture test per module that fails on cross-module internal references. New feature code goes in its feature folder.

## Flow

```
Endpoint (route group, policy, validation filter, status mapping)
  → Service (business rules, owner/tenant authorization, orchestration)
    → Repository (typed queries, projections, limits)
    → Typed HTTP client (other services)
```

Status mapping and envelope: `.agent-os/playbooks/architecture/api-conventions.md`; endpoint rules in `.claude/rules/business-svc-api.md`.

## Rules

- Async: `CancellationToken` in every async method, passed to the data store and `HttpClient`; no `Task.Run` over sync I/O, no fire-and-forget (use a hosted service or a queue)
- Auth: keep the fallback policy; only health endpoints call `AllowAnonymous()`; a named policy via `RequireAuthorization(...)` on every route group; caller identity from `ICurrentUser`, never headers or body
- Scopes arrive as `scope` (most IdPs) or `scp` (Entra ID), so policies use the shared `HasScope` helper, not `RequireClaim`
- Never bind request bodies to persistence entities or documents; never relax token validation parameters
- Time: inject `TimeProvider` and call `GetUtcNow()`; API models use `DateTimeOffset` (UTC) and `DateOnly`
- DI: keep `ValidateScopes` and `ValidateOnBuild` on; one `AddXxxFeature()` per feature; no service locator
- Logging: `[LoggerMessage]` on hot paths, exception as the first argument; one `IExceptionHandler` returns the generic `500` envelope; no `UseDeveloperExceptionPage` outside Development
- Configuration: user secrets locally; environment variables or a secret store when deployed
- Outbound HTTP: `AddHttpClient<TClient>()` + `AddStandardResilienceHandler(o => o.Retry.DisableForUnsafeHttpMethods())`; a test proves a failed `POST` is not replayed. Map failures inside the client (`DependencyUnavailableException` → `503`); propagate `X-Correlation-Id`; client-credentials tokens for service-to-service calls
- Outbound dependencies (DEC-016 onward): ai-engine ingestion (outbox, app-only token), the exchange-rate provider (host allowlist), Azure Blob Storage (SDK with managed identity). Turnstile is verified by the gateway, not here. Third-party responses are untrusted: validate schema and bounds before storing
- Data: MongoDB rules are in `.claude/rules/business-svc-data.md`; never expose `ObjectId` or `_id`

## Don't use

| Don't use | Use instead |
|---|---|
| MVC controllers, `[ApiController]` | Minimal APIs with `MapGroup` and `TypedResults` |
| `.Result`, `.Wait()`, `GetAwaiter().GetResult()`, `async void` | `async`/`await` all the way |
| `new HttpClient()` | Typed clients from `IHttpClientFactory` |
| `DateTime.Now`, `DateTime.UtcNow` in logic | Injected `TimeProvider` |
| `Newtonsoft.Json` in new code | `System.Text.Json` |
| Mocking `IMongoCollection<T>` | Repository tests against a Testcontainers MongoDB |

## Done

Gate passes; changed endpoints have integration tests for success and each error status; services and validators have unit tests for every rule; every new filter and sort has an index and every read is bounded; racing updates use a concurrency check; OpenAPI metadata is complete. PR call-outs: new endpoints and policies, schema, index or migration changes (and whether they run before deploy), new configuration or secrets, new dependencies on other services, package upgrades, contract changes.

## Known deviations

- No Redis or `IDistributedCache` caching layer and a single consumer profile — not needed in this project
- Outbound HTTP is limited to the dependencies listed in Rules, not a generic "other services" client set

## Spec & task requirements

- Endpoint changes: `sub-specs/api-spec.md` (or, for a few routes, a **Contract** section in `technical-spec.md`) with route group, policy (scope), ownership or tenant rule, parameters with limits, the response envelope, and every status code
- Data changes: `sub-specs/database-schema.md` (or a **Collections** section in `technical-spec.md`) with tables or collections, public id, every index (one per filter and sort), the concurrency token, and a migration plan (expand → migrate → contract when breaking)
- New outbound dependency: typed client with the resilience handler, recorded in `.agent-os/product/architecture.md`
- New or changed flows and endpoints get `automation` specs with tags (`@smoke`, `@regression`, `@readonly`) including `401`, `403` and not-owned `404` checks

## Common issues

| Symptom | Cause | Fix |
|---|---|---|
| Integration tests fail to start | Docker isn't running (Testcontainers) | Start Docker Desktop or the Docker daemon |
| `GuidSerializer` errors with driver 3.x | No Guid representation registered | Register `GuidSerializer(GuidRepresentation.Standard)` once at startup |
