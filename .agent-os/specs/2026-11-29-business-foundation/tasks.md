# Tasks: Business Foundation (Order 09)

- [ ] 1. Session & routing: write tests (session states → `RequireAuth` decisions, `returnTo` validation, pending page, onboarding redirect, logout, header access states, boundary rule; axe); implement `AuthProvider`, `RequireAuth`, the routes, the boundary; verify `[opus]`
- [ ] 2. Data layer: write tests (`HttpRepository` query mapping, `ETag`/`If-Match`, error mapping, `CustomFieldsForm` validation from definitions, `can()` from the fixture plus per-organization overrides); add `gen:mocks`; implement; verify `[coder]`
- [ ] 3. Layout & navigation: write tests (configuration- and permission-filtered nav, lazy chunk per module and the bundle check, upcoming items, organization switcher, theme/language in the top bar, focus and title; axe in both themes with the sheet open); implement; verify at 1440 and 390px with the keyboard `[coder]`
- [ ] 4. Onboarding & settings: write tests (profile form, preview editor rules for stages and fields, confirm; settings pages per role; members and invitations; the role permissions matrix); implement; verify `[coder]`
- [ ] 5. E2E & automation: `e2e/business-*.spec.ts` (sign-in mocked, onboarding, settings, `VIEWER` limits, es/en, dark); automation `ui/business` + `ui/onboarding`; verify the gates on n2a `[coder]`
- [ ] 6. Update instructions with measured facts (technical spec) `[coder]`
