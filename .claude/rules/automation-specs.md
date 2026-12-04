---
paths:
  - "automation/ui/**"
  - "automation/security/**"
  - "automation/setup/**"
  - "automation/data/**"
---

# Specs (automation)

| Change | Required in the spec |
|---|---|
| New page or state | axe scan (`@axe-core/playwright`, WCAG 2.2 AA) |
| Any endpoint | At least one `api` spec per operation (`@smoke` or `@regression`); when there is an OpenAPI document, a spec fails on an operation no test covers |
| New protected endpoint | `401` without a token and `403`/`404` for another user's resource |
| Write flow | `dataFactory` data with cleanup; tagged `@regression`, never `@readonly` |
| Critical path | Also `@smoke` |
| Anything safe in prod | Also `@readonly`: GET only, no writes of business data |

- **UI:** role-based locators and web-first assertions; no `waitForTimeout`, CSS or XPath selectors, or copy that varies per environment
- **API:** assert the status, the envelope (`content` / `errors[].code`), and the shape from `.agent-os/playbooks/architecture/api-conventions.md`
- **Version:** the smoke check asserts `GET /api/health` returns `{ "status": "UP", "version": "{expected}" }` when `EXPECTED_VERSION` is set
- **Static site (no API yet):** the smoke check asserts `GET /version.json` returns `{ "version": "{expected}" }` instead of `/api/health`
- **Security specs** (`security/`, tagged `@smoke @security @readonly`): every header in `.agent-os/playbooks/security.md` (HSTS except local, `noindex` on n2a), plus `Secure; HttpOnly; SameSite` on auth cookies
- **Abuse specs** (`security/abuse/`, tagged `@security @abuse`, never `@readonly`): user B tries to read, change, or delete user A's resource and gets `404` (or `403`), a lower role calls an admin route, a tampered id, amount, or tenant in the body is rejected, a logged-out or expired token is refused; each asserts the resource is unchanged afterwards. Name the abuse case from the spec in the test title
- **Data:** builders in `data/` create synthetic records with ids prefixed `auto-`; each test registers its cleanup in the fixture, not in `afterEach` code that a failure can skip
- **Setup:** `setup/auth.setup.ts` logs in once and writes `.auth/state.json` (git-ignored); in prod it is tagged `@readonly` and uses the synthetic account
- Specs run against any environment: don't hard-code hosts, accounts, or ids; read them from `fixtures/test.ts`
- Examples: `.agent-os/stacks/automation/patterns.md` › Specs
