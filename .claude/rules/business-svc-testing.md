---
paths:
  - "services/business-svc/tests/**"
---

# Testing (business-svc)

| Change | Required tests |
|---|---|
| New or changed endpoint | Integration test over HTTP (`WebApplicationFactory<Program>`): success, `400`, `401`, `403`, not-owned `404`, `409` if it writes, `503` if it calls another service |
| Business logic | Unit tests for every rule and branch, NSubstitute fakes, `FakeTimeProvider` |
| Validator | Unit tests per rule, valid and invalid |
| Repository or query | Against the real data store in a Testcontainers container, never a mocked driver or the EF in-memory provider: filters, ownership, sorting, paging, concurrency |
| Migration | Applied to a real container from scratch; a test fails when the model has pending changes (`HasPendingModelChanges()`) |
| New index | A test or startup check that the index exists |
| Typed HTTP client | Stub `HttpMessageHandler` or WireMock.Net: `200`, `404`, `5xx`, timeout, non-JSON body; assert the outbound request (method, path, correlation id, token type) and that a failed `POST` is not replayed |
| Module boundary | NetArchTest architecture test per module |

- Projects: `tests/Business.UnitTests` and `tests/Business.IntegrationTests`, folders mirror `src/`; names `Method_Scenario_ExpectedResult`; data from small builders
- Containers: `Testcontainers.PostgreSql` or `Testcontainers.MongoDb`, pinned to the production major version, shared per test class through `IAsyncLifetime`
- `TestAuthHandler` builds the principal from test headers (user id, scopes) so each test picks its caller; no header proves the `401` path
- Each test seeds its own data with unique ids, or the fixture resets state between tests (Respawn for PostgreSQL)
- Assert the status and the envelope (`code`, `field`), and that `5xx` descriptions are generic
- Replace other services' typed clients with stubs in `ConfigureTestServices`; replace `TimeProvider` with `FakeTimeProvider`
- Assertions: xUnit `Assert` or Shouldly; FluentAssertions 8+ needs a commercial license
- Examples: `.agent-os/stacks/business-svc/patterns.md` › Tests
