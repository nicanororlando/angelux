# Technical Spec: Business Foundation

Patterns: `design-system.md` › Angelux Business patterns. API: specs 06-07.

## Routing & session (`src/app`, `src/auth`)

- `/business/*` lazy with a local `ErrorBoundary` + `Suspense`, mounted when `features.business` is on.
- `AuthProvider`: `GET /api/auth/session` once (TanStack Query, refetch on focus); `useAuth()` → `{ status, user, memberships, activeOrganizationId, preferences }`.
- **`RequireAuth`:**
  - not authenticated → `window.location.assign('/api/auth/login?returnTo=' + path)` (path validated as `/business...`)
  - `PENDING_APPROVAL` → `/business/pendiente` (explains invite-only, link to the public contact)
  - no template yet and the role is `OWNER` → `/business/onboarding`
- **Logout:** `POST /api/auth/logout` → navigate to the returned end-session URL.
- **Header and MobileNav:** "Acceso" → `/business` when `features.business` is on; otherwise non-interactive "Acceso · Próximamente".
- **Preferences:** theme and locale from `preferences` override the local choice after sign-in; changes `PATCH /me/preferences`.
- **Boundary:** an oxlint `no-restricted-imports` rule for `@/business/*` outside `src/business/**` and `src/app/router.tsx` (or `boundaries.test.ts`).

## Layout & navigation (`src/business/layout`)

- **`BusinessLayout`** (`design-system.md` › App shell):
  - skip link; sidebar from `lg` or a `Sheet`
  - top bar: organization name (+ switcher via `POST /api/auth/active-organization`), `ThemeToggle`, `LanguageSwitcher`, agent button (disabled "Próximamente" until spec 12), user menu (Ajustes, Cerrar sesión)
  - focus moves to the `h1` on navigation; title "{Página} · Angelux Business"
- **`navigation.ts`:** `{ id, module, labelKey, path, icon, status }` for `overview`, `inbox`, `notes`, `tasks`, `contacts`, `invoices`, `expenses`, `budgets`, `admin-dashboard`, `marketing`, `sales`, `settings`. `overview` and `settings` are global (`module: null`, always visible); the rest are visible only when `module` ∈ `configuration.modules` (`admin-dashboard` when `INVOICES` or `EXPENSES` is enabled); `status: 'upcoming'` until its spec ships (`aria-disabled`, "Próximamente"). Entries also need the user's `{area}:read` (DEC-026).
- **Code splitting:** each module's routes are a separate lazy chunk (`lazy()` per module in `router.tsx`). CI fails when the initial JS exceeds 200 KB gzip or a module chunk exceeds 150 KB gzip (`scripts/check-bundle.mjs` reading the Vite manifest).
- **Overview:** a welcome with the next steps (no numbers yet).

## Onboarding (`src/business/features/onboarding`)

1. **Profile form:** industry (list + other), B2B/B2C/both, products/services/both, has suppliers, team size.
2. `POST /templates/recommend` → preview: modules (toggles), contact kinds, pipeline stages (rename, reorder, add, remove; kinds `OPEN`/`WON`/`LOST`; at least one `WON` and one `LOST`), custom fields (add/edit/remove per entity).
3. **Confirm:** `PUT /organizations/{id}/configuration`; redirect to `/business`.

The same editor powers Settings → Plantilla. Spec 14 adds "Configurar hablando con el agente", which fills the same preview for confirmation.

## Settings (`/business/ajustes/*`)

| Page | Contents |
|---|---|
| Perfil | Name, email (read-only), language, theme |
| Organización | Name, default currency ARS/USD, time zone (`organization:manage`) |
| Miembros | List, role change, remove, invitations (`members:manage`; rules from spec 06); "Permisos por rol": a matrix of areas × read/write/delete for `MEMBER` and `VIEWER` with the defaults marked (`OWNER` only; `configuration.rolePermissions`) |
| Plantilla | The template editor |
| Registro de acciones | Placeholder until spec 12 |

## Data layer (`src/business/data`)

- **`HttpRepository<T>`:**
  - base `/api/v1/organizations/{organizationId}/{collection}`; `ListQuery` → `offset/limit/sort/search/filters`
  - `ETag`/`If-Match`; errors mapped to typed results (`409 version_conflict` → "Otro usuario cambió este registro", `403`, `404`, `401` → re-login)
  - always sends `X-Requested-With`
- **Queries:** TanStack Query with keys `[organizationId, collection, query]`.
- **`CustomFieldsForm` / `CustomFieldsView`:** render and validate fields from `configuration.customFields` (zod built from the definitions); shared by contacts, tasks, and opportunities.
- **Mocks:** MSW handlers generated from the OpenAPI examples (`npm run gen:mocks`) for `dev:mock` and tests; e2e uses `page.route`.
- **Permissions:** `can()`/`useCan()` from `packages/contracts/fixtures/permissions.json`.
- **Copy:** `src/data/{es,en}/business/*`.

## Notes

- Dependencies: `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`, `react-error-boundary`; shadcn `form`, `dropdown-menu`, `alert-dialog`, `select`, `table`, `tabs`, `switch`, `skeleton`, `tooltip`, `sonner`.
- Automation: `ui/business.spec.ts` (`@smoke @readonly`: sign-in via `storageState`, layout renders, axe) and `ui/onboarding.spec.ts` (`@regression`, n2a writer, against a fresh organization created by `grant-membership --create-organization` and cleaned with `--reset`).
- Instruction impact (after): `apps/web/CLAUDE.md` › Key Conventions gets the new-module checklist (module key, navigation entry, repository, copy es/en, `can()`, MSW handlers, axe in both themes, e2e); `design-system.md` patterns as built; the roadmap.
