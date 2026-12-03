# Tasks: Administration Dashboard (Order 19)

- [ ] 1. Prepare: write `finance-dashboard.json` (edge cases: mixed currencies, partial payments, cancelled and draft documents, month and time-zone boundaries); extend the OpenAPI document `[coder]`
- [ ] 2. Backend: write tests (each metric vs the fixture, `BOTH`, range validation, index use via `explain`, cache invalidation, BOLA, performance with 10,000 records); implement `DashboardQuery`; verify `[opus]`
- [ ] 3. Web: write tests (KPIs, period and currency in the URL, charts with table alternatives, upcoming and budgets lists, empty state; axe es/en light/dark); implement; verify `[coder]`
- [ ] 4. E2E + automation `ui/dashboard.spec.ts`; deploy and verify on n2a; promote; update instructions `[coder]`
