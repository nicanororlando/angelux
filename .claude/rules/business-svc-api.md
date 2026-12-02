---
paths:
  - "services/business-svc/src/**/Endpoints/**"
  - "services/business-svc/src/**/*Endpoints.cs"
---

# API (business-svc)

Contract: `.agent-os/playbooks/architecture/api-conventions.md` (routes, verbs, status codes, envelope, pagination, headers). If this file and the contract disagree, the contract wins. This is how the stack implements it.

- Route groups: one `MapGroup("/api/v1/{plural-resource}")` per feature with `.WithTags(...)` and `.RequireAuthorization({policy})`. Route constraints only for format (`{orderId:guid}`); business validation belongs in validators
- JSON: `System.Text.Json`, camelCase properties, enums as strings (`JsonStringEnumConverter`, `UPPER_SNAKE_CASE` values per the contract). Expose public ids only. Response models are separate types from entities and documents
- Results: handlers return `Results<...>` unions of `TypedResults` (`Created` with `Location` for creates). Creates that may be retried accept `Idempotency-Key` and return the original result for a repeated key
- Envelope: `ApiResponse.Of(...)` and `ApiErrors.*` from `Common/`, error codes as constants. The validation endpoint filter turns FluentValidation failures into one error per field (camelCase path). No `ProblemDetails`
- Status: not owned → `404`; version conflict or unique violation → `409`; dependency unavailable → `503`. Map a concurrency exception (`DbUpdateConcurrencyException`, or zero modified documents on MongoDB) to `409`
- Pagination: validate `offset`, `limit` and `sort` against an allowlist mapped to indexed columns or fields; always append a unique field to the sort. Compute `total` with the same filter, or document that it is omitted for huge collections
- Headers: `Cache-Control: no-store` on authenticated responses; read `X-Correlation-Id` (or generate one), put it in the logging scope, forward it on outbound calls, return it
- OpenAPI: every endpoint has a unique camelCase `.WithName(...)` and `.WithSummary(...)`; statuses outside the `Results<...>` union (`400`, `401`, `403`, `409`, `503`) get `.Produces<ApiErrorResponse>(...)`. Check `/openapi/v1.json`
- Health: `/api/health` is anonymous and returns `{ status, version }` (version = the commit SHA injected at build)
- Examples: `.agent-os/stacks/business-svc/patterns.md` › Endpoints
