---
paths:
  - "apps/gateway/src/test/**"
---

# Testing (gateway)

| Change | Required tests |
|---|---|
| New or changed route | Router/handler test over HTTP with `WebTestClient`: success, `400`, `401`, `403`, `404`, `503`, `500` |
| Service logic | `StepVerifier`: each branch, empty results, each error mapping, parallel-call combinations |
| Downstream client | `MockWebServer`: `200`, `404`, `4xx`, `5xx`, timeout, malformed body, circuit breaker open |
| Authorization rule | The forbidden case returns `403` and never calls downstream (`verifyNoInteractions`) |
| Mapper | Every non-trivial mapping, including nulls and missing optional fields |
| Security configuration | Real `SecurityWebFilterChain` (`@WebFluxTest` with the config imported) and `mockJwt()`: `401` without token, `403` without scope |
| Health route | Contract test that `/api/health` returns `{ status, version }` without authentication |

- Test classes mirror the production package, one per production class; names `method_condition_expectedResult`; test data from small factories (`TestUsers`, `TestOrders`)
- Handler tests bind `WebTestClient.bindToRouterFunction(...)` to the router with a mocked service and `IdentityService`; assert that `5xx` bodies are generic (no exception message)
- Use `StepVerifier.withVirtualTime(...)` for timeouts, retries, and delays; use a fixed `Clock` for time-dependent logic
- Client tests use a real `WebClient` pointed at `MockWebServer`, so status handling, timeouts, and deserialization run for real; also assert the outbound request (method, path, query, correlation id, token type)
- Examples: `.agent-os/stacks/gateway/patterns.md` › Tests
