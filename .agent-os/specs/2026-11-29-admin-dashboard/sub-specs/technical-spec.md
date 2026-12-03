# Technical Spec: Administration Dashboard

Builds on specs 16-18. Metrics are derived from records, never hard-coded (DEC-013).

## Metric contract

- **Definitions** (period `[from, to]` as dates in the organization's time zone):

| Metric | Definition |
|---|---|
| `income` | Invoices `SENT`/`PAID` by `issueDate` (accrual), `totals.total` |
| `collected` | `IN` payments by `date` (caption "Cobrado") |
| `expenses` | `RECORDED` expenses by `date` |
| `paid` | `OUT` payments by `date` |
| `balance` | `income − expenses` |
| `overdue` | Count and balance of invoices with `effectiveStatus: OVERDUE` (as of today, not the period) |
| `monthlySeries` | Per month: `income`, `expenses`, `balance` |
| `byCategory` | `expenses` and `income` per category (no category → "Sin categoría") |
| `upcoming` | Invoices to collect and expenses to pay with `dueDate` in the next 14 days and `balance > 0` |
| `budgets` | The spec 18 summary for the current month |

- **Currency:** `currency=ARS|USD|BOTH`. Each document converts with **its own stored rate** (payments with their stored `exchangeRate` snapshot); `BOTH` returns both values. Rounding half-even at the end of each sum.
- **Fixture:** `packages/contracts/fixtures/finance-dashboard.json` (records + period + currency → expected response), read by the business-svc tests, the web MSW handlers, and the spec 20 evals.

## business-svc

- `GET /api/v1/organizations/{id}/finance/dashboard?from&to&currency` (`finance:read`) → the contract above; `from`/`to` ≤ 3 years apart (`422`).
- `Modules/Finance/Reports/DashboardQuery`: MongoDB aggregation pipelines (indexes from specs 17-18, verified with `explain` in a test), parallel sub-queries, response cached 60 s per organization + query and invalidated on finance writes.
- Performance test: seed 10,000 mixed records; p95 < 500 ms (Testcontainers, local).

## Web

- **`/business/administracion`** (the default Administration route):
  - KPI cards: Ingresos, Cobrado, Gastos, Balance, Vencido (with the count), each with the period and currency stated
  - a period selector (Este mes, Trimestre, Año, Personalizado) and an `ARS` / `USD` / `Ambas` toggle (default from `financeSettings.displayCurrency`), kept in the URL query
  - charts (Recharts, `chart-*` tokens, light and dark): monthly income vs expenses (bars) + balance (line); expenses by category (donut, max 6 + "Otros")
  - every chart has an accessible name and a "Ver tabla" alternative
  - lists: upcoming (collect / pay) and the current month's budgets (links to the detail screens)
- Navigation: Administración groups Tablero, Facturas, Gastos, Pagos, Presupuestos, Contactos (DEC-019 modules).

## Notes

- **Automation:** `ui/dashboard.spec.ts` (a seeded test organization; displayed values equal the fixture).
- **Instruction impact (after):** `apps/web/CLAUDE.md` (charts row now covers Administration), the roadmap.
